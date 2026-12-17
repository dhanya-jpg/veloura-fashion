import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { apiFetch, formatINR } from '../utils/api.js';

const SUGGESTED_COUPONS = [
  { code: 'VELOURA20', desc: '20% off orders above ₹2,999' },
  { code: 'LUXE500', desc: 'Flat ₹500 off above ₹2,499' },
  { code: 'FIRST15', desc: '15% off above ₹1,999' }
];

export function BagPage() {
  const { cart, updateBagItem, removeBagItem } = useStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const applyCoupon = async (codeOverride) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponError('');
    try {
      const data = await apiFetch('/api/cart/validate-coupon', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal: cart.subtotal })
      });
      setAppliedCoupon({ code: data.coupon.code, description: data.coupon.description, discount: data.discount });
      setCouponInput(data.coupon.code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message);
    }
  };

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const discountedSubtotal = Math.max(0, cart.subtotal - discount);
  const shippingFee = discountedSubtotal === 0 || discountedSubtotal >= 2499 ? 0 : 149;
  const tax = Math.round(discountedSubtotal * 0.05);
  const finalTotal = discountedSubtotal + shippingFee + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex items-end justify-between border-b border-black/10 dark:border-white/10 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Atelier Bag</p>
          <h1 className="editorial-title text-4xl font-semibold mt-0.5">Shopping Bag ({cart.itemCount})</h1>
        </div>
        <Link to="/shop" className="text-xs font-bold uppercase tracking-widest hover:text-[#C8A96A]">
          Continue Shopping →
        </Link>
      </div>

      {cart.items.length === 0 ? (
        <div className="surface-card rounded-3xl p-14 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 mx-auto opacity-30" />
          <h2 className="editorial-title text-3xl font-semibold">Your Shopping Bag is Empty</h2>
          <p className="text-xs opacity-70 max-w-md mx-auto">
            Browse our latest runway coats, sculpted sneakers, and artisan handloom edits to curate your order.
          </p>
          <Link
            to="/shop"
            className="inline-block px-7 py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Bag Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="surface-card rounded-3xl p-4 sm:p-5 flex gap-4 sm:gap-5">
                <Link to={`/product/${item.slug}`} className="w-24 sm:w-28 aspect-[3/4] rounded-2xl overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-[#C8A96A]">{item.brand_name}</p>
                      <Link to={`/product/${item.slug}`} className="text-base font-semibold hover:text-[#C8A96A]">
                        {item.name}
                      </Link>
                      <p className="text-xs opacity-65 mt-1">
                        Size: <strong>{item.selected_size}</strong> • Color: <strong>{item.selected_color}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBagItem(item.id)}
                      className="p-2 rounded-xl hover:text-[#E24E3B] opacity-60 hover:opacity-100"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                    <div className="inline-flex items-center rounded-xl border border-black/15 dark:border-white/15">
                      <button
                        type="button"
                        onClick={() => updateBagItem(item.id, { quantity: item.quantity - 1 })}
                        className="p-2 hover:text-[#C8A96A]"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateBagItem(item.id, { quantity: item.quantity + 1 })}
                        className="p-2 hover:text-[#C8A96A]"
                        aria-label="Increase"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right tabular-nums">
                      <span className="text-lg font-bold">{formatINR(item.lineTotal)}</span>
                      {item.original_price > item.price && (
                        <span className="block text-xs line-through opacity-45">
                          {formatINR(item.original_price * item.quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary & Promo Panel */}
          <div className="lg:col-span-4 space-y-5 sticky top-24">
            <div className="surface-card rounded-3xl p-6 space-y-5">
              <h2 className="editorial-title text-2xl font-semibold">Order Summary</h2>

              {/* Coupon Box */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#C8A96A]" /> Apply Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="VELOURA20"
                    className="flex-1 px-3.5 py-2.5 rounded-xl surface-muted text-xs font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => applyCoupon()}
                    className="px-4 py-2.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase"
                  >
                    Apply
                  </button>
                </div>

                {appliedCoupon && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discount)})
                  </p>
                )}
                {couponError && <p className="text-xs text-[#E24E3B]">{couponError}</p>}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTED_COUPONS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => applyCoupon(c.code)}
                      title={c.desc}
                      className="px-2.5 py-1 rounded-lg surface-muted text-[10px] font-mono font-bold hover:border-[#C8A96A] border border-transparent"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 pt-3 border-t border-black/10 dark:border-white/10 text-xs">
                <div className="flex justify-between opacity-75">
                  <span>Bag Subtotal</span>
                  <span className="tabular-nums font-semibold">{formatINR(cart.subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Promo Discount ({appliedCoupon.code})</span>
                    <span className="tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between opacity-75">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}</span>
                </div>
                <div className="flex justify-between opacity-75">
                  <span>Estimated GST (5%)</span>
                  <span className="tabular-nums">{formatINR(tax)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-black/10 dark:border-white/10 text-base font-bold">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatINR(finalTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout', { state: { couponCode: appliedCoupon?.code || '' } })}
                className="w-full py-4 rounded-2xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
