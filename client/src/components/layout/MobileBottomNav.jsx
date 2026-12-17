import { NavLink } from 'react-router-dom';
import { Home, Compass, BookOpen, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function MobileBottomNav() {
  const { cart, setCartDrawerOpen } = useStore();
  const { user } = useAuth();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 glass-panel border-t border-black/10 dark:border-white/10 px-2 py-1.5 flex items-center justify-around">
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold ${isActive ? 'text-[#C8A96A]' : 'opacity-70'}`
        }
      >
        <Home className="w-5 h-5" />
        Home
      </NavLink>

      <NavLink
        to="/shop"
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold ${isActive ? 'text-[#C8A96A]' : 'opacity-70'}`
        }
      >
        <Compass className="w-5 h-5" />
        Shop
      </NavLink>

      <NavLink
        to="/lookbook"
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold ${isActive ? 'text-[#C8A96A]' : 'opacity-70'}`
        }
      >
        <BookOpen className="w-5 h-5" />
        Lookbook
      </NavLink>

      <button
        type="button"
        onClick={() => setCartDrawerOpen(true)}
        className="relative flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold opacity-80"
      >
        <ShoppingBag className="w-5 h-5" />
        Bag
        {cart.itemCount > 0 && (
          <span className="absolute top-0 right-1.5 min-w-[16px] h-[16px] rounded-full bg-[#C8A96A] text-[#0D0D10] text-[9px] font-bold flex items-center justify-center">
            {cart.itemCount}
          </span>
        )}
      </button>

      <NavLink
        to={user ? '/account' : '/signin'}
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold ${isActive ? 'text-[#C8A96A]' : 'opacity-70'}`
        }
      >
        <User className="w-5 h-5" />
        {user ? 'Account' : 'Sign In'}
      </NavLink>
    </nav>
  );
}
