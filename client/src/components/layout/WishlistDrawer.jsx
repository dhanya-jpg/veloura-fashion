import { AnimatePresence, motion } from 'framer-motion';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/api.js';

export function WishlistDrawer() {
  const { wishlist, wishlistDrawerOpen, setWishlistDrawerOpen, addToBag, toggleWishlist } = useStore();

  return (
    <AnimatePresence>
      {wishlistDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-sm flex justify-end"
          onClick={() => setWishlistDrawerOpen(false)}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[var(--bg-elevated)] shadow-2xl flex flex-col"
          >
            <div className="p-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-5 h-5 text-[#E24E3B] fill-current" />
                <h2 className="editorial-title text-2xl font-semibold">Saved Pieces ({wishlist.length})</h2>
              </div>
              <button
                type="button"
                onClick={() => setWishlistDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close wishlist drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                  <Heart className="w-10 h-10 opacity-30" />
                  <p className="editorial-title text-2xl font-semibold">No Saved Items Yet</p>
                  <p className="text-xs opacity-70 max-w-xs">Tap the heart icon on any silhouette to curate your personal wishlist.</p>
                </div>
              ) : (
                wishlist.map((product) => (
                  <div key={product.id} className="surface-muted rounded-2xl p-3 flex gap-3.5">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() => setWishlistDrawerOpen(false)}
                      className="w-20 h-24 rounded-xl overflow-hidden shrink-0"
                    >
                      <img src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#C8A96A]">{product.brand_name}</p>
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={() => setWishlistDrawerOpen(false)}
                          className="text-xs font-semibold line-clamp-1 hover:text-[#C8A96A]"
                        >
                          {product.name}
                        </Link>
                        <p className="text-sm font-bold tabular-nums mt-1">{formatINR(product.price)}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await addToBag(product);
                            setWishlistDrawerOpen(false);
                          }}
                          className="flex-1 py-2 px-3 rounded-lg bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product)}
                          className="p-2 rounded-lg hover:text-[#E24E3B]"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 border-t border-black/10 dark:border-white/10">
              <Link
                to="/account/wishlist"
                onClick={() => setWishlistDrawerOpen(false)}
                className="block w-full py-3 rounded-xl border border-black/20 dark:border-white/20 text-center text-xs font-bold uppercase tracking-wider hover:border-[#C8A96A]"
              >
                Open Full Wishlist Page
              </Link>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
