import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api.js';
import { ParallaxBand, ScrollReveal } from '../components/motion/SmoothScrollProvider.jsx';
import { useStore } from '../context/StoreContext.jsx';

const LOOKS = [
  {
    chapter: 'Look 01 — Milanese Obsidian',
    title: 'Architectural Wool & Tailored Monoliths',
    story: 'Sharp peak lapels balanced against double-faced brushed cashmere coats and mineral titanium chronographs.',
    image: '/images/mens-editorial.jpg',
    hotspots: [
      { label: 'Double-Breasted Blazer', slug: 'kronos-obsidian-double-breasted-blazer', top: '42%', left: '52%' },
      { label: 'Merino Mockneck', slug: 'kronos-fine-merino-mockneck', top: '26%', left: '46%' }
    ]
  },
  {
    chapter: 'Look 02 — Liquid Champagne Couture',
    title: 'Bias-Cut Mulberry Silk in Motion',
    story: 'Twenty-two momme mulberry silk cascades effortlessly across asymmetric shoulder knots and warm travertine light.',
    image: '/images/womens-editorial.jpg',
    hotspots: [
      { label: 'Solstice Silk Gown', slug: 'aurelia-champagne-asymmetric-silk-gown', top: '48%', left: '48%' },
      { label: 'Pebble Leather Bag', slug: 'maison-noir-sculpted-calfskin-tophandle', top: '65%', left: '34%' }
    ]
  },
  {
    chapter: 'Look 03 — Jaipur Loom & Heritage Zari',
    title: 'Hand-Spun Khadi Tailoring Over Tissue Silk',
    story: 'Varanasi zari traditions reinterpreted through structured terracotta khadi blazers designed for modern layering.',
    image: '/images/indie-loom.jpg',
    hotspots: [
      { label: 'Terracotta Khadi Blazer', slug: 'kaveri-terracotta-khadi-blazer-set', top: '46%', left: '44%' },
      { label: 'Varanasi Zari Drape', slug: 'kaveri-banarasi-zari-ivory-drape', top: '60%', left: '58%' }
    ]
  }
];

export function LookbookPage() {
  const { addToBag } = useStore();
  const [productMap, setProductMap] = useState({});

  useEffect(() => {
    apiFetch('/api/products?limit=60').then((d) => {
      const map = {};
      for (const p of d.products || []) {
        map[p.slug] = p;
      }
      setProductMap(map);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-20">
      <div className="max-w-3xl space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <Sparkles className="w-4 h-4" /> Interactive Scroll Lookbook
        </span>
        <h1 className="editorial-title text-4xl sm:text-6xl font-semibold leading-[1.03]">
          Runway Chapters &amp; Shoppable Silhouettes
        </h1>
        <p className="text-sm opacity-75 leading-relaxed">
          Scroll through curated seasonal chapters and tap any live hotspot pin directly on the editorial photography to inspect or bag the garment.
        </p>
      </div>

      <div className="space-y-24">
        {LOOKS.map((look, idx) => (
          <ScrollReveal key={look.chapter}>
            <div className={`grid lg:grid-cols-12 gap-10 items-center ${idx % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="relative aspect-[4/5] sm:aspect-[5/4] rounded-[2rem] overflow-hidden shadow-2xl">
                  <ParallaxBand className="w-full h-full" offset={22}>
                    <img src={look.image} alt={look.title} className="w-full h-[112%] object-cover -mt-4" />
                  </ParallaxBand>

                  {look.hotspots.map((spot) => {
                    const matched = productMap[spot.slug];
                    return (
                      <div
                        key={spot.slug}
                        style={{ top: spot.top, left: spot.left }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                      >
                        <Link
                          to={`/product/${spot.slug}`}
                          className="w-8 h-8 rounded-full bg-[#FAF9F6] text-[#0D0D10] shadow-xl flex items-center justify-center ring-4 ring-[#C8A96A]/50 hover:scale-110 transition-transform"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E24E3B]" />
                        </Link>
                        <div className="hidden sm:block mt-2 px-3 py-1.5 rounded-xl bg-[#0D0D10]/90 text-white text-[11px] font-semibold whitespace-nowrap backdrop-blur shadow-lg">
                          {spot.label} {matched ? `• ${formatINR(matched.price)}` : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`lg:col-span-5 space-y-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">{look.chapter}</p>
                <h2 className="editorial-title text-3xl sm:text-4xl font-semibold leading-tight">{look.title}</h2>
                <p className="text-sm opacity-80 leading-relaxed">{look.story}</p>

                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider opacity-60">Featured in This Look</p>
                  {look.hotspots.map((spot) => {
                    const p = productMap[spot.slug];
                    if (!p) return null;
                    return (
                      <div key={p.id} className="surface-card rounded-2xl p-3.5 flex items-center justify-between gap-3">
                        <Link to={`/product/${p.slug}`} className="flex items-center gap-3 min-w-0">
                          <img src={p.images?.[0]} alt={p.name} className="w-12 h-14 rounded-xl object-cover shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate hover:text-[#C8A96A]">{p.name}</p>
                            <p className="text-xs opacity-70 tabular-nums">{formatINR(p.price)}</p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => addToBag(p)}
                          className="p-2.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors shrink-0"
                          aria-label={`Add ${p.name} to bag`}
                        >
                          <ShoppingBag className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#C8A96A] hover:underline"
                >
                  Browse Complete Runway Archive <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
