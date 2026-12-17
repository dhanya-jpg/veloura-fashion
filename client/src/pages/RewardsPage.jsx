import { Link } from 'react-router-dom';
import { Award, Sparkles, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const TIERS = [
  {
    name: 'Atelier Bronze',
    threshold: '0 – 999 Points',
    perks: ['250 Welcome Points on Sign Up', 'Birthday Gift Voucher', 'Standard Promo Access']
  },
  {
    name: 'Champagne Gold',
    threshold: '1,000 – 2,499 Points',
    perks: ['Early 24h Access to Flash Drops', 'Complimentary Express Shipping', '2x Points on Handloom INDIE']
  },
  {
    name: 'Obsidian Noir',
    threshold: '2,500+ Points',
    perks: ['Private Couture Previews', 'Dedicated Personal Stylist', 'Priority Alterations & Concierge']
  }
];

export function RewardsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="rounded-[2rem] bg-[#0D0D10] text-white p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
            <Award className="w-4 h-4" /> VÉLOURA Insider Program
          </span>
          <h1 className="editorial-title text-4xl sm:text-5xl font-semibold">Earn Points on Every Silhouette</h1>
          <p className="text-sm text-white/75 max-w-xl">
            Every ₹40 spent at VÉLOURA earns 1 Insider Point. Unlock complimentary express shipping, early flash drop entry, and private couture concierge services.
          </p>
        </div>
        <div className="lg:col-span-4 rounded-2xl bg-white/10 border border-[#C8A96A]/40 p-6 space-y-2">
          {user ? (
            <>
              <p className="text-xs uppercase tracking-widest text-[#C8A96A] font-bold">{user.tier}</p>
              <p className="text-4xl font-bold tabular-nums">{user.loyalty_points} pts</p>
              <p className="text-xs text-white/70">Signed in as {user.full_name}</p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold">Join Today for 250 Bonus Points</p>
              <Link to="/signup" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A96A] text-[#0D0D10] text-xs font-bold uppercase tracking-wider mt-2">
                <Sparkles className="w-3.5 h-3.5" /> Create Free Account
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {TIERS.map((tier) => {
          const isCurrent = user?.tier === tier.name;
          return (
            <div
              key={tier.name}
              className={`surface-card rounded-3xl p-7 space-y-5 ${isCurrent ? 'ring-2 ring-[#C8A96A]' : ''}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="editorial-title text-2xl font-semibold">{tier.name}</h2>
                  {isCurrent && (
                    <span className="px-2.5 py-1 rounded-full bg-[#C8A96A]/20 text-[#C8A96A] text-[10px] font-bold uppercase">
                      Your Tier
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-[#C8A96A] mt-1">{tier.threshold}</p>
              </div>
              <ul className="space-y-2.5 text-xs opacity-85">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#C8A96A] shrink-0" /> {perk}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
