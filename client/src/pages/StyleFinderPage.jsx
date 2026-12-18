import { useState } from 'react';
import { Compass, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import { ProductCard } from '../components/product/ProductCard.jsx';

export function StyleFinderPage() {
  const [mood, setMood] = useState('avant');
  const [department, setDepartment] = useState('all');
  const [budget, setBudget] = useState('all');
  const [results, setResults] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFindStyle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch('/api/extras/style-finder', {
        method: 'POST',
        body: JSON.stringify({ mood, department, budget })
      });
      setResults(data.recommendations || []);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <Compass className="w-4 h-4" /> Interactive Curator
        </span>
        <h1 className="editorial-title text-4xl sm:text-5xl font-semibold">AI Style &amp; Fit Finder</h1>
        <p className="text-sm opacity-75">
          Answer three quick aesthetic questions to receive tailored wardrobe pairings directly from our live SQLite archive.
        </p>
      </div>

      <form onSubmit={handleFindStyle} className="surface-card rounded-3xl p-6 sm:p-10 space-y-8">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A96A] mb-3">1. Choose Your Silhouette Mood</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { id: 'avant', title: 'Architectural Luxury', desc: 'Tailored blazers, mulberry silk & statement leather' },
              { id: 'street', title: 'Kinetic Streetwear', desc: 'Selvedge denim, sculpted sneakers & tech shells' },
              { id: 'craft', title: 'Artisan & Conscious', desc: 'Handspun khadi, Varanasi zari & clean botanicals' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMood(item.id)}
                className={`p-4 rounded-2xl border text-left transition ${
                  mood === item.id ? 'border-[#C8A96A] bg-[#C8A96A]/15' : 'border-black/10 dark:border-white/10'
                }`}
              >
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-xs opacity-70 mt-1">{item.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A96A] mb-3">2. Department Focus</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All Worlds' },
                { id: 'men', label: 'Men' },
                { id: 'women', label: 'Women' },
                { id: 'luxe', label: 'Luxe' },
                { id: 'indie', label: 'Indie' },
                { id: 'footwear', label: 'Footwear' }
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDepartment(d.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    department === d.id
                      ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                      : 'border-black/15 dark:border-white/15'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A96A] mb-3">3. Preferred Investment Tier</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Any Budget' },
                { id: 'under3k', label: 'Under ₹3,500' },
                { id: 'mid', label: '₹3,500 – ₹7,000' },
                { id: 'luxe', label: '₹6,500 – ₹10,000' }
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBudget(b.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    budget === b.id
                      ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                      : 'border-black/15 dark:border-white/15'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
          >
            <Sparkles className="w-4 h-4" /> {loading ? 'Curating Edit...' : 'Generate My Wardrobe Edit'} <ArrowRight className="w-4 h-4" />
          </button>
          {submitted && (
            <button
              type="button"
              onClick={() => {
                setMood('avant');
                setDepartment('all');
                setBudget('all');
                setSubmitted(false);
              }}
              className="px-5 py-3.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>
      </form>

      {submitted && (
        <section className="space-y-6">
          <h2 className="editorial-title text-3xl font-semibold">Your Curated Capsule ({results.length} Pieces)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
