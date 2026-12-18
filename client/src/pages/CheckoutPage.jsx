import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Lock,
  Smartphone,
  Building2,
  Wallet,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiFetch, formatINR } from '../utils/api.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { cart, refreshCart, notify } = useStore();
  const location = useLocation();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [couponCode, setCouponCode] = useState(location.state?.couponCode || '');
  const [deliverySpeed, setDeliverySpeed] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [gatewayConfig, setGatewayConfig] = useState({ mode: 'sandbox_gateway', gateway: 'razorpay' });

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Gateway modal state when running in sandbox test mode
  const [gatewaySession, setGatewaySession] = useState(null);
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const [shippingAddress, setShippingAddress] = useState({
    recipientName: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    apiFetch('/api/payments/config').then(setGatewayConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setShippingAddress((prev) => ({
        ...prev,
        recipientName: prev.recipientName || user.full_name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone || ''
      }));
      apiFetch('/api/addresses')
        .then((d) => {
          const list = d.addresses || [];
          setSavedAddresses(list);
          const def = list.find((a) => a.is_default) || list[0];
          if (def) {
            setShippingAddress({
              recipientName: def.recipient_name,
              email: user.email,
              phone: def.phone,
              line1: def.line1,
              line2: def.line2 || '',
              city: def.city,
              state: def.state,
              pincode: def.pincode
            });
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const selectSavedAddress = (addr) => {
    setShippingAddress({
      recipientName: addr.recipient_name,
      email: user?.email || shippingAddress.email,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode
    });
  };

  const finalizeOrder = async (paymentVerification = null) => {
    const data = await apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        shippingAddress,
        paymentMethod,
        couponCode,
        deliverySpeed,
        paymentVerification
      })
    });
    setConfirmedOrder(data.order);
    await refreshCart();
    if (user) await refreshUser();
    notify(`Order ${data.order.order_number} confirmed!`);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      if (paymentMethod === 'Cash on Delivery') {
        await finalizeOrder(null);
        return;
      }

      const gwOrder = await apiFetch('/api/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ couponCode, deliverySpeed })
      });

      if (gwOrder.mode === 'razorpay_live') {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Unable to load Razorpay Checkout script. Check your network connection.');
        }

        const rzp = new window.Razorpay({
          key: gwOrder.keyId,
          amount: gwOrder.amount,
          currency: gwOrder.currency,
          name: 'VÉLOURA Atelier',
          description: 'Curated Fashion Order',
          order_id: gwOrder.gatewayOrderId,
          prefill: {
            name: shippingAddress.recipientName,
            email: shippingAddress.email,
            contact: shippingAddress.phone
          },
          theme: { color: '#0D0D10' },
          handler: async (resp) => {
            try {
              await finalizeOrder({
                gatewayOrderId: resp.razorpay_order_id,
                paymentId: resp.razorpay_payment_id,
                signature: resp.razorpay_signature,
                mode: 'razorpay_live'
              });
            } catch (err) {
              setError(err.message);
            } finally {
              setPlacing(false);
            }
          },
          modal: {
            ondismiss: () => setPlacing(false)
          }
        });
        rzp.open();
        return;
      }

      // Open interactive signed gateway modal (sandbox mode ready for live Razorpay keys)
      setGatewaySession(gwOrder);
    } catch (err) {
      setError(err.message);
    } finally {
      if (paymentMethod === 'Cash on Delivery' || gatewayConfig.mode !== 'razorpay_live') {
        setPlacing(false);
      }
    }
  };

  const handleAuthorizeSandboxPayment = async (e) => {
    e.preventDefault();
    if (!gatewaySession) return;

    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      setError('Enter a valid UPI ID (for example, name@okhdfcbank).');
      return;
    }
    if (paymentMethod === 'Credit / Debit Card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setError('Enter valid card number, expiry (MM/YY), and CVV.');
        return;
      }
    }

    setError('');
    setPlacing(true);
    try {
      await finalizeOrder({
        gatewayOrderId: gatewaySession.gatewayOrderId,
        paymentId: gatewaySession.sandboxPaymentId,
        signature: gatewaySession.sandboxSignature,
        mode: 'sandbox_gateway'
      });
      setGatewaySession(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="surface-card rounded-[2rem] p-8 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Order &amp; Payment Confirmed</p>
            <h1 className="editorial-title text-4xl font-semibold">Thank You for Choosing VÉLOURA</h1>
            <p className="text-sm opacity-75">
              Order <strong className="font-mono text-[#C8A96A]">{confirmedOrder.order_number}</strong> is confirmed and being prepared at our atelier.
            </p>
          </div>

          <div className="surface-muted rounded-2xl p-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="opacity-65">Order Total</span>
              <span className="font-bold text-sm tabular-nums">{formatINR(confirmedOrder.total_amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-65">Payment Method</span>
              <span className="font-semibold">{confirmedOrder.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-65">Payment Status</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{confirmedOrder.payment_status}</span>
            </div>
            {confirmedOrder.payment_id && (
              <div className="flex justify-between">
                <span className="opacity-65">Transaction Ref</span>
                <span className="font-mono">{confirmedOrder.payment_id}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="opacity-65">Destination</span>
              <span className="font-semibold">
                {confirmedOrder.shippingAddress?.city}, {confirmedOrder.shippingAddress?.pincode}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/orders/track?order=${confirmedOrder.order_number}`}
              className="px-6 py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
            >
              Track Shipment
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 rounded-xl border border-black/15 dark:border-white/15 text-xs font-bold uppercase tracking-widest"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const expressFee = deliverySpeed === 'express' ? 199 : 0;
  const estTotal = cart.total + expressFee;

  const PAYMENT_METHODS = [
    { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
    { id: 'Credit / Debit Card', label: 'Credit / Debit Card', icon: CreditCard },
    { id: 'NetBanking', label: 'NetBanking', icon: Building2 },
    { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Wallet }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Encrypted Checkout</p>
          <h1 className="editorial-title text-4xl font-semibold mt-0.5">Complete Your Order</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface-muted text-[11px] font-semibold">
          <Lock className="w-3.5 h-3.5 text-[#C8A96A]" />
          Razorpay {gatewayConfig.mode === 'razorpay_live' ? 'Live Gateway' : 'Verified Test Gateway'}
        </span>
      </div>

      {cart.items.length === 0 ? (
        <div className="surface-card rounded-3xl p-12 text-center space-y-4">
          <p className="editorial-title text-2xl font-semibold">No items in your bag to check out.</p>
          <Link to="/shop" className="inline-block px-6 py-3 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {savedAddresses.length > 0 && (
              <div className="surface-card rounded-3xl p-6 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#C8A96A]">Saved Addresses</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => selectSavedAddress(addr)}
                      className="surface-muted rounded-2xl p-3.5 text-left text-xs hover:border-[#C8A96A] transition"
                    >
                      <p className="font-bold">{addr.label} — {addr.recipient_name}</p>
                      <p className="opacity-70 line-clamp-1 mt-0.5">{addr.line1}, {addr.city}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping Details */}
            <div className="surface-card rounded-3xl p-6 space-y-4">
              <h2 className="editorial-title text-2xl font-semibold">1. Delivery Destination</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={shippingAddress.recipientName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, recipientName: e.target.value })}
                  placeholder="Recipient Full Name"
                  className="px-4 py-3 rounded-xl surface-muted text-xs"
                />
                <input
                  type="email"
                  required
                  value={shippingAddress.email}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                  placeholder="Confirmation Email"
                  className="px-4 py-3 rounded-xl surface-muted text-xs"
                />
              </div>
              <input
                type="tel"
                required
                value={shippingAddress.phone}
                onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                placeholder="Mobile Number"
                className="w-full px-4 py-3 rounded-xl surface-muted text-xs"
              />
              <input
                type="text"
                required
                value={shippingAddress.line1}
                onChange={(e) => setShippingAddress({ ...shippingAddress, line1: e.target.value })}
                placeholder="Street Address, Building / House No."
                className="w-full px-4 py-3 rounded-xl surface-muted text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  placeholder="City"
                  className="px-4 py-3 rounded-xl surface-muted text-xs"
                />
                <input
                  type="text"
                  required
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                  placeholder="State"
                  className="px-4 py-3 rounded-xl surface-muted text-xs"
                />
                <input
                  type="text"
                  required
                  value={shippingAddress.pincode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                  placeholder="Pincode"
                  className="px-4 py-3 rounded-xl surface-muted text-xs"
                />
              </div>
            </div>

            {/* Delivery Speed */}
            <div className="surface-card rounded-3xl p-6 space-y-4">
              <h2 className="editorial-title text-2xl font-semibold flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C8A96A]" /> 2. Courier Speed
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { id: 'standard', label: 'Standard Atelier Courier', eta: '3–5 Business Days', price: cart.shippingFee === 0 ? 'Free' : '₹149' },
                  { id: 'express', label: 'Priority Air Dispatch', eta: '24–48 Hours', price: '+₹199' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliverySpeed(opt.id)}
                    className={`p-4 rounded-2xl border text-left transition ${
                      deliverySpeed === opt.id ? 'border-[#C8A96A] bg-[#C8A96A]/15' : 'border-black/15 dark:border-white/15'
                    }`}
                  >
                    <div className="flex justify-between text-xs font-bold">
                      <span>{opt.label}</span>
                      <span className="text-[#C8A96A]">{opt.price}</span>
                    </div>
                    <p className="text-[11px] opacity-65 mt-1">{opt.eta}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Gateway Options */}
            <div className="surface-card rounded-3xl p-6 space-y-4">
              <h2 className="editorial-title text-2xl font-semibold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#C8A96A]" /> 3. Payment Gateway
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3.5 rounded-2xl text-xs font-bold border flex items-center gap-2.5 transition ${
                      paymentMethod === m.id
                        ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                        : 'border-black/15 dark:border-white/15 hover:border-[#C8A96A]'
                    }`}
                  >
                    <m.icon className="w-4 h-4 text-[#C8A96A]" />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Order Review */}
          <div className="lg:col-span-5 surface-card rounded-3xl p-6 space-y-5 sticky top-24">
            <h2 className="editorial-title text-2xl font-semibold">Bag Review ({cart.itemCount})</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img src={item.image} alt={item.name} className="w-12 h-14 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{item.name}</p>
                    <p className="opacity-65">
                      {item.selected_size} • {item.selected_color} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Promo Code (e.g. VELOURA20)"
                  className="flex-1 px-3 py-2 rounded-xl surface-muted font-mono uppercase"
                />
              </div>
              <div className="flex justify-between opacity-75 pt-2">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between opacity-75">
                <span>Shipping + Express</span>
                <span className="tabular-nums">{formatINR(cart.shippingFee + expressFee)}</span>
              </div>
              <div className="flex justify-between opacity-75">
                <span>Estimated Tax (5%)</span>
                <span className="tabular-nums">{formatINR(cart.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-black/10 dark:border-white/10 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(estTotal)}</span>
              </div>
            </div>

            {error && <p className="text-xs text-[#E24E3B]">{error}</p>}

            <button
              type="submit"
              disabled={placing}
              className="w-full py-4 rounded-2xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              {placing
                ? 'Connecting Gateway...'
                : paymentMethod === 'Cash on Delivery'
                ? 'Confirm COD Order'
                : `Pay ${formatINR(estTotal)} via Gateway`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* Interactive Payment Gateway Modal (Sandbox Mode when RAZORPAY_KEY_ID is not yet configured) */}
      {gatewaySession && (
        <div className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="surface-card rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setGatewaySession(null)}
              className="absolute top-4 right-4 p-2 rounded-full surface-muted hover:text-[#E24E3B]"
              aria-label="Cancel payment"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C8A96A]">
                <Lock className="w-3.5 h-3.5" /> Razorpay Secure Checkout
              </div>
              <h3 className="editorial-title text-2xl font-semibold">
                Pay {formatINR(gatewaySession.breakdown?.totalAmount || estTotal)}
              </h3>
              <p className="text-[11px] opacity-65 font-mono">Order Ref: {gatewaySession.gatewayOrderId}</p>
            </div>

            <form onSubmit={handleAuthorizeSandboxPayment} autoComplete="off" className="space-y-4">
              {paymentMethod === 'UPI' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider">Enter UPI ID</label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full px-4 py-3 rounded-xl surface-muted text-sm"
                  />
                </div>
              )}

              {paymentMethod === 'Credit / Debit Card' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="Card Number (16 digits)"
                    className="w-full px-4 py-3 rounded-xl surface-muted text-sm font-mono"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="px-4 py-3 rounded-xl surface-muted text-sm font-mono"
                    />
                    <input
                      type="password"
                      required
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="CVV"
                      className="px-4 py-3 rounded-xl surface-muted text-sm font-mono"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'NetBanking' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider">Select Bank</label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl surface-muted text-sm"
                  >
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>State Bank of India</option>
                    <option>Axis Bank</option>
                    <option>Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}

              {error && <p className="text-xs text-[#E24E3B]">{error}</p>}

              <button
                type="submit"
                disabled={placing}
                className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
              >
                {placing
                  ? 'Verifying Signature...'
                  : `Authorize ${formatINR(gatewaySession.breakdown?.totalAmount || estTotal)}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
