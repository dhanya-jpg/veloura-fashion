import { useEffect, useState } from 'react';
import { SlidersHorizontal, Search, X, ArrowUpDown, Sparkles, ChevronDown } from 'lucide-react';
import { apiFetch } from '../../utils/api.js';
import { ProductCard } from './ProductCard.jsx';
import { ScrollReveal } from '../motion/SmoothScrollProvider.jsx';

const PRICE_BUCKETS = [
  { label: 'All Prices (₹2k–₹10k)', min: '', max: '' },
  { label: 'Under ₹3,500', min: '', max: '3500' },
  { label: '₹3,000 – ₹5,000', min: '3000', max: '5000' },
  { label: '₹5,000 – ₹7,500', min: '5000', max: '7500' },
  { label: '₹7,500 – ₹10,000', min: '7500', max: '10000' }
];

const SORT_OPTIONS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'newest', label: "What's New" },
  { value: 'popularity', label: 'Popularity / Best Sellers' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Better Discount' },
  { value: 'rating', label: 'Customer Rating' }
];

const COLOR_FILTERS = [
  { name: 'Obsidian', hex: '#141418' },
  { name: 'Ivory', hex: '#ECE5D5' },
  { name: 'Indigo', hex: '#1D2942' },
  { name: 'Terracotta', hex: '#B56B54' },
  { name: 'Champagne', hex: '#D5B88E' },
  { name: 'Sage', hex: '#637165' },
  { name: 'Camel', hex: '#B48E62' },
  { name: 'Charcoal', hex: '#383A40' }
];

const SIZE_FILTERS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'Free Size'];

function toggleInList(list, item) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function FilterGroup({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-black/10 dark:border-white/10 pb-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-[0.15em] py-1 opacity-80 hover:opacity-100"
      >
        <span>{title}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pt-3">{children}</div>}
    </div>
  );
}

export function CatalogExperience({
  title,
  subtitle,
  badge = 'ATELIER ARCHIVE',
  heroImage = '/images/hero-runway.jpg',
  darkHero = false,
  presetFilters = {},
  highlights = [],
  children
}) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState({
    categories: [],
    occasions: [],
    fits: [],
    fabrics: [],
    brands: []
  });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(
    presetFilters.category ? [presetFilters.category] : []
  );
  const [selectedOccasions, setSelectedOccasions] = useState([]);
  const [selectedFits, setSelectedFits] = useState([]);
  const [selectedFabrics, setSelectedFabrics] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [priceBucket, setPriceBucket] = useState(0);
  const [minDiscount, setMinDiscount] = useState(presetFilters.minDiscount || '');
  const [minRating, setMinRating] = useState('');
  const [sustainableOnly, setSustainableOnly] = useState(Boolean(presetFilters.sustainable));
  const [sort, setSort] = useState(presetFilters.sort || 'featured');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setSelectedCategories(presetFilters.category ? [presetFilters.category] : []);
    setSelectedOccasions([]);
    setSelectedFits([]);
    setSelectedFabrics([]);
    setSelectedBrands([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setMinDiscount(presetFilters.minDiscount || '');
    setSustainableOnly(Boolean(presetFilters.sustainable));
    setSort(presetFilters.sort || 'featured');
    setPage(1);
  }, [
    presetFilters.department,
    presetFilters.category,
    presetFilters.brand,
    presetFilters.trending,
    presetFilters.isNew,
    presetFilters.flash,
    presetFilters.sustainable,
    presetFilters.minDiscount,
    presetFilters.sort,
    presetFilters.size
  ]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (presetFilters.department) params.set('department', presetFilters.department);
        if (presetFilters.brand) params.set('brand', presetFilters.brand);
        if (presetFilters.size && presetFilters.size !== 'all') params.set('size', presetFilters.size);
        if (presetFilters.trending) params.set('trending', '1');
        if (presetFilters.isNew) params.set('isNew', '1');
        if (presetFilters.flash) params.set('flash', '1');

        if (selectedCategories.length) params.set('category', selectedCategories.join(','));
        if (selectedOccasions.length) params.set('occasion', selectedOccasions.join(','));
        if (selectedFits.length) params.set('fit', selectedFits.join(','));
        if (selectedFabrics.length) params.set('fabric', selectedFabrics.join(','));
        if (selectedBrands.length) params.set('brand', selectedBrands.join(','));
        if (selectedSizes.length) params.set('size', selectedSizes.join(','));
        if (selectedColors.length) params.set('color', selectedColors.join(','));
        if (searchTerm.trim()) params.set('q', searchTerm.trim());

        const bucket = PRICE_BUCKETS[priceBucket];
        if (bucket?.min) params.set('minPrice', bucket.min);
        if (bucket?.max) params.set('maxPrice', bucket.max);
        if (minDiscount) params.set('minDiscount', minDiscount);
        if (minRating) params.set('minRating', minRating);
        if (sustainableOnly) params.set('sustainable', '1');

        params.set('sort', sort);
        params.set('page', String(page));
        params.set('limit', '12');

        const data = await apiFetch(`/api/products?${params.toString()}`);
        if (!active) return;
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setFacets({
          categories: data.facets?.categories || [],
          occasions: data.facets?.occasions || [],
          fits: data.facets?.fits || [],
          fabrics: data.facets?.fabrics || [],
          brands: data.facets?.brands || []
        });
      } finally {
        if (active) setLoading(false);
      }
    }, 160);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    presetFilters.department,
    presetFilters.category,
    presetFilters.brand,
    presetFilters.size,
    presetFilters.trending,
    presetFilters.isNew,
    presetFilters.flash,
    presetFilters.sustainable,
    presetFilters.minDiscount,
    presetFilters.sort,
    selectedCategories,
    selectedOccasions,
    selectedFits,
    selectedFabrics,
    selectedBrands,
    selectedSizes,
    selectedColors,
    searchTerm,
    priceBucket,
    minDiscount,
    minRating,
    sustainableOnly,
    sort,
    page
  ]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategories(presetFilters.category ? [presetFilters.category] : []);
    setSelectedOccasions([]);
    setSelectedFits([]);
    setSelectedFabrics([]);
    setSelectedBrands([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceBucket(0);
    setMinDiscount(presetFilters.minDiscount || '');
    setMinRating('');
    setSustainableOnly(Boolean(presetFilters.sustainable));
    setSort(presetFilters.sort || 'featured');
    setPage(1);
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedOccasions.length +
    selectedFits.length +
    selectedFabrics.length +
    selectedBrands.length +
    selectedSizes.length +
    selectedColors.length +
    (priceBucket > 0 ? 1 : 0) +
    (minDiscount ? 1 : 0) +
    (minRating ? 1 : 0) +
    (searchTerm.trim() ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-4">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
          placeholder="Search kurtas, blazers, silk..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl surface-muted text-xs focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
        />
      </div>

      <FilterGroup title="Fashion Style / Occasion">
        <div className="flex flex-wrap gap-1.5">
          {facets.occasions.map((occ) => {
            const active = selectedOccasions.includes(occ);
            return (
              <button
                key={occ}
                type="button"
                onClick={() => {
                  setSelectedOccasions((prev) => toggleInList(prev, occ));
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition ${
                  active
                    ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                    : 'border-black/15 dark:border-white/15 hover:border-[#C8A96A]'
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Category">
        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
          {facets.categories.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategories((prev) => toggleInList(prev, cat));
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                  active
                    ? 'bg-[#C8A96A] text-[#0D0D10] border-transparent font-semibold'
                    : 'border-black/15 dark:border-white/15 hover:border-[#C8A96A]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Price Range (₹)">
        <div className="space-y-1">
          {PRICE_BUCKETS.map((b, idx) => (
            <button
              key={b.label}
              type="button"
              onClick={() => {
                setPriceBucket(idx);
                setPage(1);
              }}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                priceBucket === idx
                  ? 'bg-[#C8A96A]/20 text-[#C8A96A] font-semibold'
                  : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Color Palette" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {COLOR_FILTERS.map((c) => {
            const active = selectedColors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setSelectedColors((prev) => toggleInList(prev, c.name));
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] border flex items-center gap-1.5 transition ${
                  active ? 'border-[#C8A96A] bg-[#C8A96A]/15 font-semibold' : 'border-black/15 dark:border-white/15'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full border border-black/25" style={{ backgroundColor: c.hex }} />
                {c.name}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Fit & Silhouette" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {facets.fits.map((fit) => {
            const active = selectedFits.includes(fit);
            return (
              <button
                key={fit}
                type="button"
                onClick={() => {
                  setSelectedFits((prev) => toggleInList(prev, fit));
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] border transition ${
                  active
                    ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                {fit}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Fabric & Material" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {facets.fabrics.map((fab) => {
            const active = selectedFabrics.includes(fab);
            return (
              <button
                key={fab}
                type="button"
                onClick={() => {
                  setSelectedFabrics((prev) => toggleInList(prev, fab));
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] border transition ${
                  active
                    ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                {fab}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Size" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_FILTERS.map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  setSelectedSizes((prev) => toggleInList(prev, sz));
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  active
                    ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {!presetFilters.brand && facets.brands.length > 0 && (
        <FilterGroup title="Design Houses" defaultOpen={false}>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {facets.brands.map((b) => {
              const checked = selectedBrands.includes(b.slug);
              return (
                <label key={b.slug} className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setSelectedBrands((prev) => toggleInList(prev, b.slug));
                      setPage(1);
                    }}
                    className="w-3.5 h-3.5 accent-[#C8A96A]"
                  />
                  <span>{b.name}</span>
                </label>
              );
            })}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Discount & Rating" defaultOpen={false}>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {['', '20', '30', '35'].map((disc) => (
              <button
                key={disc || 'any'}
                type="button"
                onClick={() => {
                  setMinDiscount(disc);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] border transition ${
                  minDiscount === disc
                    ? 'border-[#E24E3B] bg-[#E24E3B]/15 text-[#E24E3B] font-semibold'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                {disc ? `${disc}%+ OFF` : 'Any'}
              </button>
            ))}
          </div>

          <label className="flex items-center justify-between cursor-pointer text-xs font-medium">
            <span>Conscious Craft Only</span>
            <input
              type="checkbox"
              checked={sustainableOnly}
              onChange={(e) => {
                setSustainableOnly(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 accent-[#C8A96A]"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-xs font-medium">
            <span>4.8★ &amp; Above Rated</span>
            <input
              type="checkbox"
              checked={minRating === '4.8'}
              onChange={(e) => {
                setMinRating(e.target.checked ? '4.8' : '');
                setPage(1);
              }}
              className="w-4 h-4 accent-[#C8A96A]"
            />
          </label>
        </div>
      </FilterGroup>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-semibold uppercase tracking-wider hover:border-[#C8A96A]"
      >
        Reset All Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
      </button>
    </div>
  );

  return (
    <div className="pb-16">
      {/* Department Editorial Banner */}
      <section className={`relative overflow-hidden ${darkHero ? 'bg-[#0D0D10] text-[#FAF9F6]' : 'surface-muted'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4 z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] bg-[#C8A96A]/20 text-[#C8A96A]">
              <Sparkles className="w-3.5 h-3.5" />
              {badge}
            </span>
            <h1 className="editorial-title text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.02]">
              {title}
            </h1>
            <p className="text-sm sm:text-base opacity-80 max-w-xl leading-relaxed">{subtitle}</p>
            {highlights.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {highlights.map((h) => (
                  <span key={h} className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-current/15 opacity-85">
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="md:col-span-5">
            <div className="relative aspect-[4/3] md:aspect-[5/4] rounded-3xl overflow-hidden shadow-atelier">
              <img src={heroImage} alt={title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {children}

      {/* Main Catalog Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Quick Fashion Style Chips (Myntra/AJIO style quick discovery) */}
        {facets.occasions.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] font-bold uppercase tracking-widest opacity-55 shrink-0 mr-1">
              Style:
            </span>
            {facets.occasions.map((occ) => {
              const active = selectedOccasions.includes(occ);
              return (
                <button
                  key={occ}
                  type="button"
                  onClick={() => {
                    setSelectedOccasions((prev) => toggleInList(prev, occ));
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition ${
                    active
                      ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                      : 'surface-card hover:border-[#C8A96A]'
                  }`}
                >
                  {occ}
                </button>
              );
            })}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl surface-card text-xs font-semibold uppercase tracking-wider"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>
            <p className="text-sm font-medium opacity-75">
              Showing <span className="font-bold opacity-100">{total}</span> curated pieces
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 opacity-60" />
            <span className="hidden sm:inline text-xs font-semibold opacity-65">Sort by:</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="px-3.5 py-2 rounded-xl surface-card text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Pills */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {selectedCategories.map((c) => (
              <button
                key={`cat-${c}`}
                type="button"
                onClick={() => setSelectedCategories((p) => p.filter((x) => x !== c))}
                className="px-3 py-1 rounded-full surface-muted inline-flex items-center gap-1.5 hover:border-[#E24E3B]"
              >
                {c} <X className="w-3 h-3" />
              </button>
            ))}
            {selectedOccasions.map((o) => (
              <button
                key={`occ-${o}`}
                type="button"
                onClick={() => setSelectedOccasions((p) => p.filter((x) => x !== o))}
                className="px-3 py-1 rounded-full surface-muted inline-flex items-center gap-1.5"
              >
                {o} <X className="w-3 h-3" />
              </button>
            ))}
            {selectedColors.map((col) => (
              <button
                key={`col-${col}`}
                type="button"
                onClick={() => setSelectedColors((p) => p.filter((x) => x !== col))}
                className="px-3 py-1 rounded-full surface-muted inline-flex items-center gap-1.5"
              >
                {col} <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#E24E3B] hover:underline ml-1"
            >
              Clear All
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 pt-2">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 surface-card rounded-3xl p-5 max-h-[80vh] overflow-y-auto">
              {FilterPanel}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {loading && products.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-2xl surface-card overflow-hidden animate-pulse">
                    <div className="aspect-[3/4] bg-black/10 dark:bg-white/10" />
                    <div className="p-4 space-y-2">
                      <div className="h-3 w-24 bg-black/10 dark:bg-white/10 rounded" />
                      <div className="h-4 w-3/4 bg-black/10 dark:bg-white/10 rounded" />
                      <div className="h-4 w-1/3 bg-black/10 dark:bg-white/10 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="surface-card rounded-3xl p-12 text-center space-y-4">
                <p className="editorial-title text-3xl font-semibold">No matching silhouettes found</p>
                <p className="text-sm opacity-70">Try clearing one or more filters to explore the broader atelier archive.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 transition-opacity duration-200 ${
                    loading ? 'opacity-60' : 'opacity-100'
                  }`}
                >
                  {products.map((product, idx) => (
                    <ScrollReveal key={product.id} delay={Math.min(idx * 0.03, 0.18)}>
                      <ProductCard product={product} />
                    </ScrollReveal>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPage(p)}
                          className={`w-10 h-10 rounded-xl text-xs font-bold transition ${
                            page === p
                              ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10]'
                              : 'surface-card hover:border-[#C8A96A]'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile & Tablet Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm lg:hidden flex">
          <div className="w-80 max-w-[85vw] h-full overflow-y-auto bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/10 dark:border-white/10">
              <h2 className="text-sm font-bold uppercase tracking-widest">Filter Archive</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
          <div className="flex-1" onClick={() => setMobileFiltersOpen(false)} />
        </div>
      )}
    </div>
  );
}
