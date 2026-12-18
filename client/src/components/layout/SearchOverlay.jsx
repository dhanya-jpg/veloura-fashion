import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { apiFetch, formatINR } from '../../utils/api.js';

const TRENDING_TAGS = ['Kurtas', 'Blazers', 'Dresses', 'Sneakers', 'Linen', 'Ethnic', 'Polo'];

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await apiFetch(`/api/products?q=${encodeURIComponent(query)}&limit=6`);
        if (active) setResults(data.products || []);
      } finally {
        if (active) setSearching(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, searchOpen]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-md p-4 pt-16 sm:pt-24 flex justify-center items-start"
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-black/10 dark:border-white/10">
              <Search className="w-5 h-5 text-[#C8A96A]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search designers, sneakers, silk dresses, watches..."
                className="flex-1 bg-transparent text-base sm:text-lg focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest opacity-55 mr-1">Popular:</span>
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1 rounded-full surface-muted text-xs font-medium hover:border-[#C8A96A]"
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="space-y-3 max-h-[52vh] overflow-y-auto">
              {searching ? (
                <p className="text-xs opacity-60 py-6 text-center">Searching VÉLOURA archive...</p>
              ) : results.length === 0 ? (
                <p className="text-xs opacity-60 py-6 text-center">No pieces matched &ldquo;{query}&rdquo;.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="surface-muted rounded-2xl p-3 flex items-center gap-3 hover:border-[#C8A96A] transition group"
                    >
                      <img src={item.images?.[0]} alt={item.name} className="w-14 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#C8A96A]">{item.brand_name}</p>
                        <p className="text-xs font-semibold truncate group-hover:text-[#C8A96A]">{item.name}</p>
                        <p className="text-xs font-bold tabular-nums mt-0.5">{formatINR(item.price)}</p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
