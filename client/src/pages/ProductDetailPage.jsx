import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Ruler,
  ShieldCheck,
  Truck,
  Scale,
  Check,
  Sparkles
} from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api.js';
import { resolveColorVisual } from '../utils/colorStudio.js';
import { useStore } from '../context/StoreContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { ProductCard } from '../components/product/ProductCard.jsx';

export function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { addToBag, toggleWishlist, toggleCompare, wishlistIds, compareItems, notify } = useStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  const [manualImageIdx, setManualImageIdx] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [showFitFinder, setShowFitFinder] = useState(false);
  const [heightCm, setHeightCm] = useState('174');
  const [weightKg, setWeightKg] = useState('68');

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setManualImageIdx(null);
    apiFetch(`/api/products/${slug}`)
      .then((d) => {
        const prod = d.product;
        setProduct(prod);
        setReviews(d.reviews || []);
        setRelated(d.related || []);
        setSelectedSize(prod?.sizes?.[0] || 'M');
        const requestedColor = searchParams.get('color');
        const matched = prod?.colors?.find((c) => c.name === requestedColor);
        setSelectedColor(matched ? matched.name : prod?.colors?.[0]?.name || 'Obsidian');
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-sm opacity-60">Loading atelier piece...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="editorial-title text-4xl font-semibold">Silhouette Not Found</h1>
        <Link to="/shop" className="inline-block px-6 py-3 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase tracking-widest">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const isCompared = compareItems.some((c) => c.id === product.id);
  const visual = resolveColorVisual(product, selectedColor);
  const activeSrc =
    manualImageIdx !== null && product.images?.[manualImageIdx]
      ? product.images[manualImageIdx]
      : visual.imageSrc;

  const computeRecommendedFit = () => {
    const h = Number(heightCm) || 170;
    const w = Number(weightKg) || 65;
    if (w < 58 && h < 168) return product.sizes?.[0] || 'S';
    if (w < 72 && h < 178) return product.sizes?.[1] || product.sizes?.[0] || 'M';
    if (w < 84) return product.sizes?.[2] || product.sizes?.[1] || 'L';
    return product.sizes?.[product.sizes.length - 1] || 'XL';
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const data = await apiFetch(`/api/products/${slug}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, title: reviewTitle, comment: reviewComment })
      });
      setReviews((prev) => [data.review, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      notify('Thank you! Your verified review has been published.');
    } catch (err) {
      notify(err.message, 'info');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb */}
      <div className="text-xs opacity-70 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#C8A96A]">Home</Link>
        <span>/</span>
        <Link to={`/${product.department}`} className="capitalize hover:text-[#C8A96A]">{product.department}</Link>
        <span>/</span>
        <span className="font-semibold opacity-100">{product.name}</span>
      </div>

      {/* Main Split Showcase */}
      <div className="grid lg:grid-cols-12 gap-10">
        {/* Left: Color-Synced Editorial Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 font-semibold">
              <span className="w-3 h-3 rounded-full border border-black/30" style={{ backgroundColor: visual.color.hex }} />
              {selectedColor} — <span className="opacity-65 font-normal">{visual.finishLabel}</span>
            </span>
            <span className="opacity-65">Stock: {product.stock} left</span>
          </div>

          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden surface-card shadow-atelier group">
            <img
              src={activeSrc}
              alt={`${product.name} in ${selectedColor}`}
              style={{ filter: visual.filter }}
              className="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105"
            />
            {visual.tint !== 'transparent' && (
              <div
                className="absolute inset-0 pointer-events-none transition-colors duration-300 mix-blend-multiply dark:mix-blend-soft-light"
                style={{ backgroundColor: visual.tint }}
              />
            )}
            <div className="absolute bottom-4 left-4 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur text-white text-xs font-medium inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#C8A96A]" />
              Colorway: {selectedColor}
            </div>
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setManualImageIdx(i)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 transition ${
                    activeSrc === img ? 'border-[#C8A96A]' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} angle ${i + 1}`}
                    style={{ filter: visual.filter }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Buying Controls & Specs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <Link to={`/brands/${product.brand_slug}`} className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A] hover:underline">
              {product.brand_name} • {product.brand_origin}
            </Link>
            <h1 className="editorial-title text-4xl font-semibold leading-tight">{product.name}</h1>
            <div className="flex items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full surface-muted text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" /> {Number(product.rating).toFixed(1)}
              </span>
              <span className="text-xs opacity-65">{reviews.length} Verified Reviews</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 tabular-nums">
            <span className="text-3xl font-bold">{formatINR(product.price)}</span>
            {product.original_price > product.price && (
              <>
                <span className="text-base line-through opacity-50">{formatINR(product.original_price)}</span>
                <span className="px-2.5 py-1 rounded-full bg-[#E24E3B] text-white text-xs font-bold">
                  {product.discount_percent}% OFF
                </span>
              </>
            )}
          </div>
          <p className="text-[11px] opacity-60">Inclusive of all taxes • Eligible for VELOURA20 promo code</p>

          <p className="text-sm opacity-85 leading-relaxed">{product.description}</p>

          {/* Color Picker */}
          {product.colors?.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider">
                Colorway: <span className="text-[#C8A96A]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      data-swatch-hex={c.hex}
                      onClick={() => {
                        setSelectedColor(c.name);
                        setManualImageIdx(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                        active
                          ? 'border-[#C8A96A] bg-[#C8A96A]/15 ring-1 ring-[#C8A96A]'
                          : 'border-black/15 dark:border-white/15 hover:border-[#C8A96A]/60'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-black/25" style={{ backgroundColor: c.hex }} />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector + Smart Fit Recommender */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider">Select Size</p>
              <button
                type="button"
                onClick={() => setShowFitFinder((v) => !v)}
                className="text-xs font-semibold text-[#C8A96A] inline-flex items-center gap-1 hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" /> Smart Fit Calculator
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes?.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-[54px] px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                    selectedSize === sz
                      ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                      : 'border-black/15 dark:border-white/15 hover:border-[#C8A96A]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {showFitFinder && (
              <div className="surface-muted rounded-2xl p-4 space-y-3">
                <p className="text-xs font-bold">Find Your Atelier Fit</p>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs space-y-1">
                    <span className="opacity-70">Height (cm)</span>
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl surface-card text-xs"
                    />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="opacity-70">Weight (kg)</span>
                    <input
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl surface-card text-xs"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs">
                    Recommended: <strong className="text-[#C8A96A]">{computeRecommendedFit()}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSize(computeRecommendedFit())}
                    className="text-xs font-bold underline text-[#C8A96A]"
                  >
                    Apply Size
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary CTAs */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => addToBag(product, { size: selectedSize, color: selectedColor })}
              className="flex-1 py-4 px-6 rounded-2xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Bag
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`px-4 rounded-2xl border flex items-center justify-center transition ${
                isSaved ? 'border-[#E24E3B] text-[#E24E3B] bg-[#E24E3B]/10' : 'border-black/15 dark:border-white/15'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className={`px-4 rounded-2xl border flex items-center justify-center transition ${
                isCompared ? 'border-[#C8A96A] text-[#C8A96A] bg-[#C8A96A]/10' : 'border-black/15 dark:border-white/15'
              }`}
              aria-label="Compare"
            >
              <Scale className="w-5 h-5" />
            </button>
          </div>

          {/* Fabric & Care + Assurances */}
          <div className="surface-muted rounded-2xl p-4 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2 pb-2 border-b border-black/10 dark:border-white/10">
              {product.occasion && <span className="px-2.5 py-1 rounded-full surface-card font-semibold">{product.occasion}</span>}
              {product.fit && <span className="px-2.5 py-1 rounded-full surface-card font-semibold">{product.fit}</span>}
              {product.fabric && <span className="px-2.5 py-1 rounded-full surface-card font-semibold">{product.fabric}</span>}
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider mb-1 text-[#C8A96A]">Composition &amp; Care</p>
              <p className="opacity-80 leading-relaxed">{product.fabric_care}</p>
            </div>
            <div className="pt-2 border-t border-black/10 dark:border-white/10 grid grid-cols-2 gap-3 opacity-80">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#C8A96A]" /> 48h Express Dispatch
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C8A96A]" /> 14-Day Easy Returns
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="pt-10 border-t border-black/10 dark:border-white/10 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="editorial-title text-3xl font-semibold">Client Reviews ({reviews.length})</h2>
          <p className="text-xs opacity-70">Share your fit and fabric impression with fellow VÉLOURA members.</p>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="surface-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold">Your Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setReviewRating(star)}>
                    <Star className={`w-4 h-4 ${star <= reviewRating ? 'fill-[#C8A96A] text-[#C8A96A]' : 'opacity-30'}`} />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline (e.g. Tailored fit is perfection)"
                className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
              />
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Describe fabric weight, color accuracy, and sizing..."
                className="w-full px-3.5 py-2.5 rounded-xl surface-muted text-xs focus:outline-none focus:ring-2 focus:ring-[#C8A96A]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-wider"
              >
                {submittingReview ? 'Publishing...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="surface-muted rounded-2xl p-5 space-y-3">
              <p className="text-xs opacity-80">Sign in to post a verified product review.</p>
              <Link to="/signin" className="inline-block px-4 py-2 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase tracking-wider">
                Sign In to Review
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="surface-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs">{r.author_name}</span>
                  {r.verified_purchase ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Check className="w-3 h-3" /> Verified Buyer
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" />
                  ))}
                </div>
              </div>
              <h3 className="text-sm font-bold">{r.title}</h3>
              <p className="text-xs opacity-80 leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Similar Products */}
      {related.length > 0 && (
        <section className="space-y-6 pt-6">
          <h2 className="editorial-title text-3xl font-semibold">Pair With Similar Silhouettes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
