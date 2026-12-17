import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Truck } from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api.js';

const STEPS = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export function TrackOrderPage() {
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || 'VLR-2026-10482');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLookup = async (num, mail) => {
    if (!num.trim()) return;
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ orderNumber: num.trim() });
      if (mail.trim()) qs.set('email', mail.trim());
      const data = await apiFetch(`/api/orders/track?${qs.toString()}`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get('order')) {
      performLookup(params.get('order'), '');
    }
  }, [params]);

  const activeIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <PackageSearch className="w-4 h-4" /> Real-Time Logistics
        </span>
        <h1 className="editorial-title text-4xl sm:text-5xl font-semibold">Track Your Shipment</h1>
        <p className="text-sm opacity-75">Enter your VÉLOURA Order ID (try sample <code className="font-mono text-[#C8A96A]">VLR-2026-10482</code>) to inspect live fulfillment milestones.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          performLookup(orderNumber, email);
        }}
        className="surface-card rounded-3xl p-6 grid sm:grid-cols-12 gap-3"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="Order ID (e.g. VLR-2026-10482)"
          className="sm:col-span-5 px-4 py-3 rounded-xl surface-muted text-xs font-mono uppercase"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email (Optional)"
          className="sm:col-span-4 px-4 py-3 rounded-xl surface-muted text-xs"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-wider"
        >
          {loading ? 'Checking...' : 'Track Order'}
        </button>
      </form>

      {error && <p className="text-xs text-[#E24E3B]">{error}</p>}

      {order && (
        <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
            <div>
              <p className="font-mono text-base font-bold">{order.order_number}</p>
              <p className="text-xs opacity-65">
                Destination: {order.shippingAddress?.city}, {order.shippingAddress?.state}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C8A96A]/20 text-[#C8A96A] text-xs font-bold">
              <Truck className="w-4 h-4" /> {order.status}
            </span>
          </div>

          {order.status !== 'Cancelled' && (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STEPS.map((st, idx) => (
                <div key={st} className="space-y-1.5">
                  <div className={`h-2 rounded-full ${idx <= activeIdx ? 'bg-[#C8A96A]' : 'bg-black/10 dark:bg-white/10'}`} />
                  <p className={`text-[10px] font-bold ${idx <= activeIdx ? 'opacity-100' : 'opacity-45'}`}>{st}</p>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            {order.items?.map((item) => (
              <div key={item.id} className="surface-muted rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <img src={item.product_image} alt={item.product_name} className="w-12 h-14 rounded-xl object-cover" />
                  <div>
                    <p className="font-bold">{item.product_name}</p>
                    <p className="opacity-65">Size {item.selected_size} • Qty {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold tabular-nums">{formatINR(item.unit_price)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
