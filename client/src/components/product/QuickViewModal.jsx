import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Heart, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/api.js';
import { resolveColorVisual } from '../../utils/colorStudio.js';

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToBag, toggleWishlist, wishlistIds } = useStore();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes?.[0] || 'M');
      setSelectedColor(quickViewProduct._initialColor || quickViewProduct.colors?.[0]?.name || 'Obsidian');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;
  const isSaved = wishlistIds.includes(quickViewProduct.id);
  const visual = resolveColorVisual(quickViewProduct, selectedColor);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 z-[85] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="surface-card rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl grid md:grid-cols-2 max-h-[92vh] overflow-y-auto"
        >
          <div className="relative aspect-[4/5] bg-[#EAE5DC] dark:bg-[#1D1D24] overflow-hidden">
            <img
              src={visual.imageSrc}
              alt={`${quickViewProduct.name} in ${selectedColor}`}
              style={{ filter: visual.filter }}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {visual.tint !== 'transparent' && (
              <div
                className="absolute inset-0 pointer-events-none mix-blend-multiply dark:mix-blend-soft-light"
                style={{ backgroundColor: visual.tint }}
              />
            )}
            {quickViewProduct.discount_percent > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-[#E24E3B] text-white">
                SAVE {quickViewProduct.discount_percent}%
              </span>
            )}
            <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/65 text-white text-[11px] font-medium backdrop-blur-sm inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-white/50" style={{ backgroundColor: visual.color.hex }} />
              {selectedColor}
            </span>
          </div>

          <div className="p-6 md:p-8 flex flex-col justify-between gap-5 relative">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full surface-muted flex items-center justify-center hover:text-[#E24E3B]"
              aria-label="Close quick view"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-3 pr-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A96A]">
                {quickViewProduct.brand_name}
              </p>
              <h2 className="editorial-title text-2xl md:text-3xl font-semibold leading-tight">
                {quickViewProduct.name}
              </h2>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-sm font-medium">
                  <Star className="w-4 h-4 fill-[#C8A96A] text-[#C8A96A]" />
                  {Number(quickViewProduct.rating).toFixed(1)}
                </span>
                <span className="text-xs opacity-60">({quickViewProduct.review_count || 3} verified reviews)</span>
              </div>

              <div className="flex items-baseline gap-3 tabular-nums pt-1">
                <span className="text-2xl font-bold">{formatINR(quickViewProduct.price)}</span>
                {quickViewProduct.original_price > quickViewProduct.price && (
                  <span className="text-sm line-through opacity-50">{formatINR(quickViewProduct.original_price)}</span>
                )}
              </div>

              <p className="text-sm opacity-80 leading-relaxed line-clamp-3">{quickViewProduct.description}</p>

              {/* Color Swatches */}
              {quickViewProduct.colors?.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2">
                    Color: <span className="text-[#C8A96A]">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        data-swatch-hex={c.hex}
                        onClick={() => setSelectedColor(c.name)}
                        className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-2 border transition ${
                          selectedColor === c.name
                            ? 'border-[#C8A96A] bg-[#C8A96A]/15 font-semibold'
                            : 'border-black/15 dark:border-white/15'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {quickViewProduct.sizes?.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2">Select Size</p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[46px] px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                          selectedSize === sz
                            ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                            : 'border-black/15 dark:border-white/15 hover:border-[#C8A96A]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    await addToBag(quickViewProduct, { size: selectedSize, color: selectedColor });
                    setQuickViewProduct(null);
                  }}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  className={`px-4 rounded-xl border flex items-center justify-center transition ${
                    isSaved ? 'border-[#E24E3B] text-[#E24E3B] bg-[#E24E3B]/10' : 'border-black/15 dark:border-white/15'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <Link
                  to={`/product/${quickViewProduct.slug}?color=${encodeURIComponent(selectedColor)}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="font-semibold inline-flex items-center gap-1 hover:text-[#C8A96A]"
                >
                  Full Specs &amp; Reviews <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
