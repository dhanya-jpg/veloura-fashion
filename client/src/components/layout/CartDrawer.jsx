import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { formatINR } from '../../utils/api.js';

export function CartDrawer() {
  const { cart, cartDrawerOpen, setCartDrawerOpen, updateBagItem, removeBagItem } = useStore();

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-sm flex justify-end"
          onClick={() => setCartDrawerOpen(false)}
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
                <ShoppingBag className="w-5 h-5 text-[#C8A96A]" />
                <h2 className="editorial-title text-2xl font-semibold">Shopping Bag ({cart.itemCount})</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close bag drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                  <div className="w-16 h-16 rounded-full surface-muted flex items-center justify-center">
                    <ShoppingBag className="w-7 h-7 opacity-40" />
                  </div>
                  <p className="editorial-title text-2xl font-semibold">Your Bag is Empty</p>
                  <p className="text-xs opacity-70 max-w-xs">
                    Explore our curated luxury drops, artisan handloom edits, or seasonal lookbook.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartDrawerOpen(false)}
                    className="px-6 py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
                  >
                    Explore Catalog
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div key={item.id} className="surface-muted rounded-2xl p-3 flex gap-3.5">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="w-20 h-24 rounded-xl overflow-hidden shrink-0 bg-black/5"
                    >
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#C8A96A] truncate">
                          {item.brand_name}
                        </p>
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="text-xs font-semibold line-clamp-1 hover:text-[#C8A96A]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] opacity-65 mt-0.5">
                          Size: {item.selected_size} • {item.selected_color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center rounded-lg border border-black/15 dark:border-white/15">
                          <button
                            type="button"
                            onClick={() => updateBagItem(item.id, { quantity: item.quantity - 1 })}
                            className="p-1.5 hover:text-[#C8A96A]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateBagItem(item.id, { quantity: item.quantity + 1 })}
                            className="p-1.5 hover:text-[#C8A96A]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold tabular-nums">{formatINR(item.lineTotal)}</span>
                          <button
                            type="button"
                            onClick={() => removeBagItem(item.id)}
                            className="text-xs opacity-50 hover:text-[#E24E3B] hover:opacity-100"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="p-5 border-t border-black/10 dark:border-white/10 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between opacity-75">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-semibold">{formatINR(cart.subtotal)}</span>
                  </div>
                  {cart.savings > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span>Atelier Savings</span>
                      <span className="tabular-nums">-{formatINR(cart.savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between opacity-75">
                    <span>Shipping</span>
                    <span>{cart.shippingFee === 0 ? 'Complimentary' : formatINR(cart.shippingFee)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/bag"
                    onClick={() => setCartDrawerOpen(false)}
                    className="py-3 rounded-xl border border-black/20 dark:border-white/20 text-center text-xs font-bold uppercase tracking-wider hover:border-[#C8A96A]"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
