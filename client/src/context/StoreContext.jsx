import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api.js';
import { useAuth } from './AuthContext.jsx';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, savings: 0, itemCount: 0, shippingFee: 0, taxAmount: 0, total: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [compareItems, setCompareItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('veloura_compare') || '[]');
    } catch {
      return [];
    }
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const data = await apiFetch('/api/cart');
      setCart(data);
    } catch {
      // silent fail
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const data = await apiFetch('/api/wishlist');
      setWishlist(data.items || []);
      setWishlistIds(data.productIds || []);
    } catch {
      // silent fail
    }
  }, []);

  useEffect(() => {
    refreshCart();
    refreshWishlist();
  }, [user, refreshCart, refreshWishlist]);

  useEffect(() => {
    localStorage.setItem('veloura_compare', JSON.stringify(compareItems));
  }, [compareItems]);

  const addToBag = async (product, options = {}) => {
    const size = options.size || product.sizes?.[0] || 'M';
    const color = options.color || product.colors?.[0]?.name || 'Obsidian';
    const quantity = options.quantity || 1;
    const data = await apiFetch('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id, size, color, quantity })
    });
    setCart(data);
    notify(`Added ${product.name} (${size}) to Bag`);
    if (options.openDrawer !== false) {
      setCartDrawerOpen(true);
    }
  };

  const updateBagItem = async (itemId, payload) => {
    const data = await apiFetch(`/api/cart/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
    setCart(data);
  };

  const removeBagItem = async (itemId) => {
    const data = await apiFetch(`/api/cart/${itemId}`, { method: 'DELETE' });
    setCart(data);
    notify('Item removed from Bag', 'info');
  };

  const toggleWishlist = async (product) => {
    const data = await apiFetch('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id })
    });
    setWishlist(data.items || []);
    setWishlistIds(data.productIds || []);
    notify(data.saved ? `Saved ${product.name} to Wishlist` : `Removed ${product.name} from Wishlist`, 'info');
  };

  const toggleCompare = (product) => {
    setCompareItems((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        notify(`Removed ${product.name} from Compare`, 'info');
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 4) {
        notify('Compare up to 4 items side-by-side', 'info');
        return prev;
      }
      notify(`Added ${product.name} to Compare`);
      return [...prev, product];
    });
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        wishlistIds,
        compareItems,
        setCompareItems,
        cartDrawerOpen,
        setCartDrawerOpen,
        wishlistDrawerOpen,
        setWishlistDrawerOpen,
        searchOpen,
        setSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        toasts,
        notify,
        refreshCart,
        refreshWishlist,
        addToBag,
        updateBagItem,
        removeBagItem,
        toggleWishlist,
        toggleCompare
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
