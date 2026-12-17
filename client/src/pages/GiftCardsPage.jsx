import { useState } from 'react';
import { Gift, Sparkles, CheckCircle2 } from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api.js';
import { Tilt3DCard } from '../components/3d/Tilt3DCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const AMOUNTS = [1500, 2500, 5000, 10000, 25000];
const OCCASIONS = ['Signature Celebration', 'Festive Couture', 'Birthday Luxe', 'Wedding Atelier'];

export function GiftCardsPage() {
  const { user } = useAuth();
  const [amount, setAmount] = useState(5000);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState(user?.full_name || '');
  const [message, setMessage] = useState('Curate something timeless from the VÉLOURA Atelier.');
  const [issuedCard, setIssuedCard] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleIssue = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/api/extras/gift-cards', {
        method: 'POST',
        body: JSON.stringify({ amount, occasion, recipientEmail, senderName, message })
      });
      setIssuedCard(data.giftCard);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <Gift className="w-4 h-4" /> Concierge Gifting
        </span>
        <h1 className="editorial-title text-4xl sm:text-5xl font-semibold">Atelier Digital Gift Cards</h1>
        <p className="text-sm opacity-75">
          Hover over the metallic card to preview the shimmer finish, personalize the note, and generate an instant digital voucher stored in our database.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-center">
        {/* Live 3D Tilting Metallic Gift Card */}
        <div className="lg:col-span-6">
          <Tilt3DCard maxTilt={14} className="rounded-[2rem] shadow-2xl">
            <div className="aspect-[16/10] rounded-[2rem] p-7 sm:p-9 bg-gradient-to-br from-[#0D0D10] via-[#222026] to-[#3B2E1E] text-[#FAF9F6] border border-[#C8A96A]/45 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-52 h-52 rounded-full bg-[#C8A96A]/20 blur-2xl" />
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <span className="editorial-title text-3xl font-bold tracking-[0.16em]">VÉLOURA</span>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#C8A96A] mt-0.5">{occasion}</p>
                </div>
                <Sparkles className="w-6 h-6 text-[#C8A96A]" />
              </div>

              <div className="relative z-10 space-y-2">
                <p className="text-xs opacity-70 line-clamp-2 italic">&ldquo;{message}&rdquo;</p>
                <div className="flex items-end justify-between pt-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest opacity-55">Gift Value</p>
                    <p className="text-3xl font-bold text-[#C8A96A] tabular-nums">{formatINR(amount)}</p>
                  </div>
                  <p className="text-xs font-medium opacity-80">From: {senderName || 'A Friend'}</p>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>

        {/* Gift Card Form */}
        <div className="lg:col-span-6 surface-card rounded-3xl p-6 sm:p-8">
          {issuedCard ? (
            <div className="space-y-4 py-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              <h2 className="editorial-title text-3xl font-semibold">Digital Gift Card Issued!</h2>
              <p className="text-xs opacity-75">
                Voucher code for <strong>{issuedCard.recipient_email}</strong> valued at{' '}
                <strong>{formatINR(issuedCard.amount)}</strong>:
              </p>
              <div className="p-4 rounded-2xl surface-muted font-mono text-lg font-bold tracking-widest text-center text-[#C8A96A]">
                {issuedCard.code}
              </div>
              <button
                type="button"
                onClick={() => setIssuedCard(null)}
                className="px-5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-bold uppercase tracking-wider"
              >
                Create Another Gift Card
              </button>
            </div>
          ) : (
            <form onSubmit={handleIssue} className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-2">Select Value</p>
                <div className="flex flex-wrap gap-2">
                  {AMOUNTS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(val)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                        amount === val
                          ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                          : 'border-black/15 dark:border-white/15'
                      }`}
                    >
                      {formatINR(val)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-2">Occasion Theme</p>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs font-semibold"
                >
                  {OCCASIONS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Recipient Email"
                  className="px-3.5 py-2.5 rounded-xl surface-muted text-xs"
                />
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your Name"
                  className="px-3.5 py-2.5 rounded-xl surface-muted text-xs"
                />
              </div>

              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Personal greeting..."
                className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs"
              />

              {error && <p className="text-xs text-[#E24E3B]">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
              >
                {loading ? 'Issuing Voucher...' : `Generate Gift Card (${formatINR(amount)})`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
