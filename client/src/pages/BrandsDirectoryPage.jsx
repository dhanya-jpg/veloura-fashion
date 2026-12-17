import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight, Sparkles, Leaf } from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api.js';
import { Tilt3DCard } from '../components/3d/Tilt3DCard.jsx';
import { ScrollReveal } from '../components/motion/SmoothScrollProvider.jsx';

export function BrandsDirectoryPage() {
  const [brands, setBrands] = useState([]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    apiFetch('/api/brands').then((d) => setBrands(d.brands || []));
  }, []);

  const filtered = brands.filter((b) => {
    if (filter === 'luxe' && !b.is_luxe) return false;
    if (filter === 'sustainable' && !b.is_sustainable) return false;
    if (query.trim() && !`${b.name} ${b.tagline} ${b.origin}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Atelier Roster</p>
          <h1 className="editorial-title text-4xl sm:text-5xl font-semibold">Design Houses A–Z</h1>
          <p className="text-sm opacity-75 max-w-xl">
            Every house on VÉLOURA is curated for material integrity, silhouette innovation, and conscious craftsmanship.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brand or city..."
              className="pl-9 pr-4 py-2.5 rounded-xl surface-card text-xs focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            />
          </div>
          {[
            { id: 'all', label: 'All Houses' },
            { id: 'luxe', label: 'Luxe' },
            { id: 'sustainable', label: 'Sustainable' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10]'
                  : 'surface-card hover:border-[#C8A96A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((brand, idx) => (
          <ScrollReveal key={brand.id} delay={idx * 0.04}>
            <Tilt3DCard className="surface-card rounded-3xl overflow-hidden h-full flex flex-col group">
              <Link to={`/brands/${brand.slug}`} className="relative aspect-[16/10] overflow-hidden block">
                <img
                  src={brand.hero_image}
                  alt={brand.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  {brand.is_luxe && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0D0D10]/85 text-[#C8A96A] inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Luxe
                    </span>
                  )}
                  {brand.is_sustainable && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600/90 text-white inline-flex items-center gap-1">
                      <Leaf className="w-3 h-3" /> Conscious
                    </span>
                  )}
                </div>
                <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C8A96A]">{brand.origin}</p>
                    <h2 className="editorial-title text-2xl font-bold">{brand.name}</h2>
                  </div>
                  <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#C8A96A]">{brand.tagline}</p>
                  <p className="text-xs opacity-75 leading-relaxed">{brand.description}</p>
                </div>
                <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="font-medium opacity-75">{brand.product_count} pieces</span>
                  <span className="font-bold tabular-nums">
                    From {brand.starting_price ? formatINR(brand.starting_price) : '₹1,999'}
                  </span>
                </div>
              </div>
            </Tilt3DCard>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
