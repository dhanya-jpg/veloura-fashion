import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate } from 'react-router-dom';
import { Package, Heart, MapPin, User, Award, Trash2, Check, Plus, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiFetch, formatINR } from '../utils/api.js';
import { ProductCard } from '../components/product/ProductCard.jsx';

function AccountShell({ title, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="py-24 text-center text-sm opacity-60">Loading member workspace...</div>;
  if (!user) return <Navigate to="/signin" replace />;

  const tabs = [
    { label: 'Overview', to: '/account', icon: User, end: true },
    { label: 'Orders', to: '/account/orders', icon: Package },
    { label: 'Wishlist', to: '/account/wishlist', icon: Heart },
    { label: 'Addresses & Profile', to: '/account/addresses', icon: MapPin }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/10 dark:border-white/10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">{user.tier}</p>
          <h1 className="editorial-title text-4xl font-semibold mt-0.5">{title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  isActive
                    ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10]'
                    : 'surface-card hover:border-[#C8A96A]'
                }`
              }
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </NavLink>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}

export function AccountDashboardPage() {
  const { user } = useAuth();
  const { wishlist, cart } = useStore();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) {
      apiFetch('/api/orders').then((d) => setOrders(d.orders || [])).catch(() => {});
    }
  }, [user]);

  return (
    <AccountShell title={`Welcome, ${user?.full_name || ''}`}>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <Award className="w-5 h-5 text-[#C8A96A] mb-2" />
          <p className="text-xs opacity-65">Insider Points</p>
          <p className="text-3xl font-bold tabular-nums">{user?.loyalty_points}</p>
          <Link to="/rewards" className="text-xs text-[#C8A96A] font-semibold hover:underline block pt-1">View Tier Perks →</Link>
        </div>
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <Package className="w-5 h-5 text-[#C8A96A] mb-2" />
          <p className="text-xs opacity-65">Placed Orders</p>
          <p className="text-3xl font-bold tabular-nums">{orders.length}</p>
          <Link to="/account/orders" className="text-xs text-[#C8A96A] font-semibold hover:underline block pt-1">Track Orders →</Link>
        </div>
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <Heart className="w-5 h-5 text-[#E24E3B] mb-2" />
          <p className="text-xs opacity-65">Saved Wishlist</p>
          <p className="text-3xl font-bold tabular-nums">{wishlist.length}</p>
          <Link to="/account/wishlist" className="text-xs text-[#C8A96A] font-semibold hover:underline block pt-1">Open Wishlist →</Link>
        </div>
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <User className="w-5 h-5 text-[#C8A96A] mb-2" />
          <p className="text-xs opacity-65">Bag Items</p>
          <p className="text-3xl font-bold tabular-nums">{cart.itemCount}</p>
          <Link to="/bag" className="text-xs text-[#C8A96A] font-semibold hover:underline block pt-1">Go to Bag →</Link>
        </div>
      </div>

      {orders.length > 0 && (
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="editorial-title text-2xl font-semibold">Recent Order Activity</h2>
            <Link to="/account/orders" className="text-xs font-bold text-[#C8A96A] hover:underline">See All</Link>
          </div>
          {orders.slice(0, 2).map((o) => (
            <div key={o.id} className="surface-muted rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold">{o.order_number}</p>
                <p className="text-xs opacity-70">{o.items?.length} item(s) • {o.payment_method}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#C8A96A]/20 text-[#C8A96A]">{o.status}</span>
                <span className="text-sm font-bold tabular-nums">{formatINR(o.total_amount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AccountShell>
  );
}

const TRACK_STEPS = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export function OrdersPage() {
  const { user } = useAuth();
  const { notify } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    apiFetch('/api/orders')
      .then((d) => setOrders(d.orders || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) loadOrders();
  }, [user]);

  const cancelOrder = async (orderNumber) => {
    try {
      await apiFetch(`/api/orders/${orderNumber}/cancel`, { method: 'PATCH' });
      notify(`Order ${orderNumber} cancelled`, 'info');
      loadOrders();
    } catch (err) {
      notify(err.message, 'info');
    }
  };

  return (
    <AccountShell title="My Orders & Fulfillment">
      {loading ? (
        <p className="text-sm opacity-60">Loading order ledger...</p>
      ) : orders.length === 0 ? (
        <div className="surface-card rounded-3xl p-12 text-center space-y-4">
          <Package className="w-10 h-10 mx-auto opacity-30" />
          <h2 className="editorial-title text-2xl font-semibold">No Orders Placed Yet</h2>
          <Link to="/shop" className="inline-block px-6 py-3 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const stepIndex = TRACK_STEPS.indexOf(order.status);
            return (
              <div key={order.id} className="surface-card rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
                  <div>
                    <p className="font-mono text-sm font-bold">{order.order_number}</p>
                    <p className="text-xs opacity-65">
                      Placed on {new Date(order.created_at).toLocaleDateString()} • {order.payment_method}
                      {order.payment_status ? ` (${order.payment_status})` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        order.status === 'Cancelled'
                          ? 'bg-[#E24E3B]/15 text-[#E24E3B]'
                          : 'bg-[#C8A96A]/20 text-[#C8A96A]'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-lg font-bold tabular-nums">{formatINR(order.total_amount)}</span>
                    {!['Delivered', 'Cancelled'].includes(order.status) && (
                      <button
                        type="button"
                        onClick={() => cancelOrder(order.order_number)}
                        className="px-3 py-1.5 rounded-xl border border-[#E24E3B]/40 text-[#E24E3B] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#E24E3B]/10"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>

                {order.status !== 'Cancelled' && (
                  <div className="grid grid-cols-5 gap-2 text-center">
                    {TRACK_STEPS.map((st, idx) => (
                      <div key={st} className="space-y-1.5">
                        <div className={`h-1.5 rounded-full ${idx <= stepIndex ? 'bg-[#C8A96A]' : 'bg-black/10 dark:bg-white/10'}`} />
                        <p className={`text-[10px] font-semibold ${idx <= stepIndex ? 'opacity-100' : 'opacity-45'}`}>{st}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {order.items?.map((item) => (
                    <div key={item.id} className="surface-muted rounded-2xl p-3 flex items-center gap-3">
                      <img src={item.product_image} alt={item.product_name} className="w-14 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 text-xs">
                        <p className="font-bold text-[#C8A96A] text-[10px] uppercase">{item.brand_name}</p>
                        <p className="font-semibold truncate">{item.product_name}</p>
                        <p className="opacity-65">Size: {item.selected_size} • Qty: {item.quantity} • {formatINR(item.unit_price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AccountShell>
  );
}

export function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Curated Collection</p>
          <h1 className="editorial-title text-4xl font-semibold mt-0.5">Saved Wishlist ({wishlist.length})</h1>
        </div>
        <Link to="/shop" className="text-xs font-bold uppercase tracking-widest hover:text-[#C8A96A]">
          Explore Catalog →
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="surface-card rounded-3xl p-12 text-center space-y-4">
          <Heart className="w-10 h-10 mx-auto opacity-30" />
          <h2 className="editorial-title text-3xl font-semibold">No Saved Pieces Yet</h2>
          <Link to="/shop" className="inline-block px-6 py-3 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase">
            Discover Silhouettes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AddressesPage() {
  const { user, updateProfile } = useAuth();
  const { notify } = useStore();
  const [addresses, setAddresses] = useState([]);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [stylePreference, setStylePreference] = useState(user?.style_preference || 'Architectural Luxury');

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    recipientName: user?.full_name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: true
  });

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setPhone(user.phone || '');
      setStylePreference(user.style_preference || 'Architectural Luxury');
      apiFetch('/api/addresses').then((d) => setAddresses(d.addresses || [])).catch(() => {});
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile({ fullName, phone, stylePreference });
    notify('Profile preferences updated');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const data = await apiFetch('/api/addresses', { method: 'POST', body: JSON.stringify(newAddr) });
    setAddresses((prev) => [data.address, ...prev]);
    setNewAddr({
      label: 'Home',
      recipientName: fullName,
      phone,
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false
    });
    notify('Shipping address saved');
  };

  const setDefault = async (id) => {
    const data = await apiFetch(`/api/addresses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isDefault: true })
    });
    setAddresses(data.addresses || []);
    notify('Default address updated');
  };

  const deleteAddress = async (id) => {
    const data = await apiFetch(`/api/addresses/${id}`, { method: 'DELETE' });
    setAddresses(data.addresses || []);
    notify('Address removed', 'info');
  };

  return (
    <AccountShell title="Addresses & Profile Settings">
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleSaveProfile} className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="editorial-title text-2xl font-semibold">Member Profile</h2>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="w-full px-4 py-2.5 rounded-xl surface-muted text-xs"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full px-4 py-2.5 rounded-xl surface-muted text-xs"
            />
            <select
              value={stylePreference}
              onChange={(e) => setStylePreference(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl surface-muted text-xs"
            >
              <option>Architectural Luxury</option>
              <option>Kinetic Streetwear</option>
              <option>Artisan &amp; Handloom</option>
              <option>Modern Minimalist</option>
            </select>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-wider"
            >
              Save Profile
            </button>
          </form>

          <form onSubmit={handleAddAddress} className="surface-card rounded-3xl p-6 space-y-3">
            <h2 className="editorial-title text-2xl font-semibold flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#C8A96A]" /> Add New Address
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                placeholder="Label (Home/Work)"
                className="px-3.5 py-2.5 rounded-xl surface-muted text-xs"
              />
              <input
                type="text"
                required
                value={newAddr.recipientName}
                onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })}
                placeholder="Recipient Name"
                className="px-3.5 py-2.5 rounded-xl surface-muted text-xs"
              />
            </div>
            <input
              type="tel"
              required
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              placeholder="Mobile Number"
              className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs"
            />
            <input
              type="text"
              required
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              placeholder="Address Line 1"
              className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs"
            />
            <input
              type="text"
              value={newAddr.line2}
              onChange={(e) => setNewAddr({ ...newAddr, line2: e.target.value })}
              placeholder="Landmark / Apartment (Optional)"
              className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                placeholder="City"
                className="px-3 py-2.5 rounded-xl surface-muted text-xs"
              />
              <input
                type="text"
                required
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                placeholder="State"
                className="px-3 py-2.5 rounded-xl surface-muted text-xs"
              />
              <input
                type="text"
                required
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                placeholder="Pincode"
                className="px-3 py-2.5 rounded-xl surface-muted text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#C8A96A] text-[#0D0D10] text-xs font-bold uppercase tracking-wider"
            >
              Save Address
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="editorial-title text-2xl font-semibold">Saved Addresses ({addresses.length})</h2>
          {addresses.map((addr) => (
            <div key={addr.id} className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase tracking-wider text-[#C8A96A]">{addr.label}</span>
                  {addr.is_default ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                      Default
                    </span>
                  ) : null}
                </div>
                <p className="text-sm font-bold">{addr.recipient_name}</p>
                <p className="opacity-75">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="opacity-65">Phone: {addr.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                {!addr.is_default && (
                  <button
                    type="button"
                    onClick={() => setDefault(addr.id)}
                    className="p-2 rounded-lg surface-muted hover:text-[#C8A96A]"
                    title="Set as Default"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteAddress(addr.id)}
                  className="p-2 rounded-lg surface-muted hover:text-[#E24E3B]"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AccountShell>
  );
}
