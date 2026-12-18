import { useState } from 'react';
import { Heart, Eye, Scale, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/api.js';
import { resolveColorVisual } from '../../utils/colorStudio.js';
import { Tilt3DCard } from '../3d/Tilt3DCard.jsx';

export function ProductCard({ product }) {
  const { wishlistIds, compareItems, toggleWishlist, toggleCompare, addToBag, setQuickViewProduct } = useStore();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || 'Signature');

  const isSaved = wishlistIds.includes(product.id);
  const isCompared = compareItems.some((p) => p.id === product.id);
  const visual = resolveColorVisual(product, selectedColor);
  const productUrl = `/product/${product.slug}?color=${encodeURIComponent(selectedColor)}`;

  return (
    <Tilt3DCard className="group rounded-2xl surface-card overflow-hidden flex flex-col h-full transition-shadow duration-300 hover:shadow-atelier">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#ECE8E0] dark:bg-[#1D1D24]">
        <Link to={productUrl} data-cursor-label="VIEW" className="block w-full h-full relative">
          <img
            src={visual.imageSrc}
            alt={`${product.name} in ${selectedColor}`}
            loading="lazy"
            style={{ filter: visual.filter }}
            className="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105"
          />
          {visual.tint !== 'transparent' && (
            <div
              className="absolute inset-0 pointer-events-none transition-colors duration-300 mix-blend-multiply dark:mix-blend-soft-light"
              style={{ backgroundColor: visual.tint }}
            />
          )}
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          {product.discount_percent > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider bg-[#E24E3B] text-white">
              -{product.discount_percent}%
            </span>
          )}
          {product.is_new && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider bg-[#0D0D10]/85 text-[#FAF9F6] backdrop-blur">
              NEW
            </span>
          )}
          {product.is_sustainable && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wider bg-[#C8A96A]/90 text-[#0D0D10]">
              CONSCIOUS
            </span>
          )}
        </div>

        {/* Action Icon Stack */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
              isSaved
                ? 'bg-[#E24E3B] text-white scale-105'
                : 'bg-white/85 dark:bg-[#141418]/85 text-[#0D0D10] dark:text-white hover:scale-110'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct({ ...product, _initialColor: selectedColor })}
            aria-label="Quick view"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-white/85 dark:bg-[#141418]/85 text-[#0D0D10] dark:text-white backdrop-blur-md hover:scale-110 transition-transform"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product)}
            aria-label="Compare product"
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
              isCompared
                ? 'bg-[#C8A96A] text-[#0D0D10]'
                : 'bg-white/85 dark:bg-[#141418]/85 text-[#0D0D10] dark:text-white hover:scale-110'
            }`}
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Quick Add Bar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 z-10 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => addToBag(product, { color: selectedColor })}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#0D0D10]/90 dark:bg-[#FAF9F6]/95 text-[#FAF9F6] dark:text-[#0D0D10] text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 backdrop-blur-md hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Bag
          </button>
        </div>
      </div>

      {/* Product Meta */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Link
              to={`/brands/${product.brand_slug}`}
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8A96A] hover:underline truncate"
            >
              {product.brand_name}
            </Link>
            <span className="inline-flex items-center gap-1 text-xs font-medium opacity-80 shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" />
              {Number(product.rating).toFixed(1)}
            </span>
          </div>

          <Link to={productUrl} className="block mt-1">
            <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-[#C8A96A] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-[11px] opacity-60 mt-1 truncate">
            {product.occasion ? `${product.occasion} • ` : ''}
            Color: {selectedColor}
          </p>
        </div>

        <div className="pt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold">{formatINR(product.price)}</span>
            {product.original_price > product.price && (
              <span className="text-xs line-through opacity-50">{formatINR(product.original_price)}</span>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="flex items-center gap-1.5" role="group" aria-label="Color options">
              {product.colors.slice(0, 4).map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={`Select ${c.name}`}
                    data-swatch-hex={c.hex}
                    aria-label={`Select color ${c.name}`}
                    aria-pressed={active}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(c.name);
                    }}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      active
                        ? 'ring-2 ring-[#C8A96A] ring-offset-2 ring-offset-[var(--bg-elevated)] scale-110 border-black/40 dark:border-white/50'
                        : 'border-black/25 dark:border-white/30 hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Tilt3DCard>
  );
}
