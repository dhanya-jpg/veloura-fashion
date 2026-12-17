import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { apiFetch } from '../../utils/api.js';

const SITEMAP_COLUMNS = [
  {
    title: 'Storefronts',
    links: [
      { label: 'Editorial Home', to: '/' },
      { label: 'All Catalog', to: '/shop' },
      { label: 'Men’s Atelier', to: '/men' },
      { label: 'Women’s Couture', to: '/women' },
      { label: 'Kids & Junior', to: '/kids' },
      { label: 'VÉLOURA LUXE', to: '/luxe' },
      { label: 'INDIE Handloom', to: '/indie' },
      { label: 'Home & Living', to: '/home-living' }
    ]
  },
  {
    title: 'Specialties & Edits',
    links: [
      { label: 'Footwear Vault', to: '/footwear' },
      { label: 'Beauty & Apothecary', to: '/beauty' },
      { label: 'Watches & Bags', to: '/accessories' },
      { label: 'Activewear Tech', to: '/activewear' },
      { label: 'Just Dropped / New', to: '/new-arrivals' },
      { label: 'Trending Now', to: '/trending' },
      { label: 'Flash Drop Arena', to: '/flash-sale' },
      { label: 'Brand Directory (A–Z)', to: '/brands' }
    ]
  },
  {
    title: 'Editorial & Interactive',
    links: [
      { label: 'Atelier Journal', to: '/editorial' },
      { label: 'Seasonal Lookbook', to: '/lookbook' },
      { label: 'Style & Fit Finder', to: '/style-finder' },
      { label: 'Compare Matrix', to: '/compare' },
      { label: 'Atelier Gift Cards', to: '/gift-cards' },
      { label: 'Conscious Craft', to: '/sustainability' },
      { label: 'Insider Rewards', to: '/rewards' }
    ]
  },
  {
    title: 'Account & Concierge',
    links: [
      { label: 'Sign In', to: '/signin' },
      { label: 'Create Account', to: '/signup' },
      { label: 'Account Dashboard', to: '/account' },
      { label: 'My Orders', to: '/account/orders' },
      { label: 'Saved Wishlist', to: '/account/wishlist' },
      { label: 'Saved Addresses', to: '/account/addresses' },
      { label: 'Shopping Bag', to: '/bag' },
      { label: 'Checkout', to: '/checkout' },
      { label: 'Track Order', to: '/orders/track' },
      { label: 'Help & Size Guide', to: '/help' },
      { label: 'About & Flagships', to: '/about' },
      { label: 'Privacy & Legal', to: '/legal' }
    ]
  }
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/api/extras/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setStatus(data.message);
      setEmail('');
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <footer className="bg-[#0D0D10] text-[#FAF9F6] pt-16 pb-24 md:pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Newsletter Banner */}
        <div className="rounded-3xl bg-[#16161D] border border-white/10 p-6 sm:p-10 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
              <Sparkles className="w-3.5 h-3.5" /> Private Atelier Dispatch
            </span>
            <h2 className="editorial-title text-3xl sm:text-4xl font-semibold">
              Receive early access to private runway drops &amp; 20% off your first order.
            </h2>
          </div>
          <form onSubmit={handleSubscribe} className="lg:col-span-5 space-y-2">
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@atelier.com"
                className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#C8A96A]"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-[#C8A96A] text-[#0D0D10] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-white transition-colors"
              >
                Join <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {status && <p className="text-xs text-[#C8A96A]">{status}</p>}
          </form>
        </div>

        {/* 4-Column Full Sitemap */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {SITEMAP_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A96A] mb-4">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-xs text-white/70 hover:text-[#C8A96A] transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <div className="flex items-center gap-3">
            <span className="editorial-title text-xl font-bold tracking-[0.16em] text-white">VÉLOURA</span>
            <span>•</span>
            <span>Next-Gen Editorial Fashion Platform</span>
          </div>
          <p>© {new Date().getFullYear()} VÉLOURA Atelier Retail Pvt. Ltd. Built with React &amp; SQLite.</p>
        </div>
      </div>
    </footer>
  );
}
