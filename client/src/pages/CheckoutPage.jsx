import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiFetch, formatINR } from '../utils/api.js';

export function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { cart, refreshCart, notify } = useStore();
  const location = useLocation();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [couponCode, setCouponCode] = useState(location.state?.couponCode || '');
  const [deliverySpeed, setDeliverySpeed] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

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

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const data = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ shippingAddress, paymentMethod, couponCode, deliverySpeed })
      });
      setConfirmedOrder(data.order);
      await refreshCart();
      if (user) await refreshUser();
      notify(`Order ${data.order.order_number} confirmed!`);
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Order Confirmed</p>
            <h1 className="editorial-title text-4xl font-semibold">Thank You for Choosing VÉLOURA</h1>
            <p className="text-sm opacity-75">
              Your order <strong className="font-mono text-[#C8A96A]">{confirmedOrder.order_number}</strong> is confirmed and being prepared at our atelier.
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

  const expressFee = deliverySpeed === 'express' ? 249 : 0;
  const estTotal = cart.total + expressFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-black/10 dark:border-white/10 pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Encrypted Checkout</p>
        <h1 className="editorial-title text-4xl font-semibold mt-0.5">Complete Your Order</h1>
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
            {/* Saved Addresses */}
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
              <div className="grid grid-cols-3 gap-3">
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
                  { id: 'express', label: 'Priority Air Dispatch', eta: '24–48 Hours', price: '+₹249' }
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

            {/* Payment Method */}
            <div className="surface-card rounded-3xl p-6 space-y-4">
              <h2 className="editorial-title text-2xl font-semibold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#C8A96A]" /> 3. Payment Method
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['UPI', 'Credit Card', 'NetBanking', 'Cash on Delivery'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-3 px-3 rounded-xl text-xs font-bold border transition ${
                      paymentMethod === method
                        ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                        : 'border-black/15 dark:border-white/15'
                    }`}
                  >
                    {method}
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
                    <p className="opacity-65">{item.selected_size} × {item.quantity}</p>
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
              {placing ? 'Processing Order...' : 'Place Secure Order'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
