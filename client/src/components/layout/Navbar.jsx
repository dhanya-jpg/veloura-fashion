import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Sun,
  Moon,
  Menu,
  X,
  BookOpen,
  Sparkles,
  ChevronDown,
  LogOut
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';

const PRIMARY_LINKS = [
  { label: 'Men', to: '/men' },
  { label: 'Women', to: '/women' },
  { label: 'Kids', to: '/kids' },
  { label: 'Luxe', to: '/luxe' },
  { label: 'Indie', to: '/indie' },
  { label: 'Footwear', to: '/footwear' },
  { label: 'Journal', to: '/editorial', icon: BookOpen }
];

const MEGA_MENU_GROUPS = [
  {
    heading: 'Departments',
    links: [
      { label: 'All Catalog', to: '/shop' },
      { label: 'Men’s Atelier', to: '/men' },
      { label: 'Women’s Couture', to: '/women' },
      { label: 'Kids & Junior', to: '/kids' },
      { label: 'Sneakers & Footwear', to: '/footwear' },
      { label: 'Beauty & Apothecary', to: '/beauty' },
      { label: 'Watches, Bags & Eyewear', to: '/accessories' },
      { label: 'Performance Activewear', to: '/activewear' },
      { label: 'Home & Ceramic Living', to: '/home-living' }
    ]
  },
  {
    heading: 'Curated Drops',
    links: [
      { label: 'VÉLOURA LUXE', to: '/luxe' },
      { label: 'INDIE Handloom', to: '/indie' },
      { label: 'Just Dropped / New', to: '/new-arrivals' },
      { label: 'Trending Edit', to: '/trending' },
      { label: 'Flash Drop Arena', to: '/flash-sale' },
      { label: 'Brand Directory (A–Z)', to: '/brands' }
    ]
  },
  {
    heading: 'Experiences',
    links: [
      { label: 'Atelier Editorial Journal', to: '/editorial' },
      { label: 'Seasonal Runway Lookbook', to: '/lookbook' },
      { label: 'AI Style & Fit Finder', to: '/style-finder' },
      { label: 'Product Comparison', to: '/compare' },
      { label: 'Atelier Gift Cards', to: '/gift-cards' },
      { label: 'Conscious Craft Report', to: '/sustainability' },
      { label: 'Insider Loyalty Rewards', to: '/rewards' }
    ]
  }
];

export function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { cart, wishlistIds, setCartDrawerOpen, setWishlistDrawerOpen, setSearchOpen } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50">
      {/* Top Announcement Ribbon */}
      <div className="bg-[#0D0D10] text-[#FAF9F6] text-[11px] tracking-[0.16em] uppercase py-2 px-4 text-center flex items-center justify-center gap-4">
        <span>Complimentary Express Shipping Above ₹2,499</span>
        <span className="hidden sm:inline text-[#C8A96A]">•</span>
        <Link to="/flash-sale" className="hidden sm:inline text-[#C8A96A] font-semibold hover:underline">
          Use Code VELOURA20 for 20% Off
        </Link>
      </div>

      {/* Main Header */}
      <div className="glass-panel border-b border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[#0D0D10] dark:bg-[#FAF9F6] text-[#C8A96A] flex items-center justify-center font-serif font-bold text-lg shadow-sm group-hover:rotate-6 transition-transform">
                V
              </div>
              <div>
                <span className="editorial-title text-2xl font-bold tracking-[0.12em] block leading-none">VÉLOURA</span>
                <span className="text-[9px] uppercase tracking-[0.28em] opacity-60 block mt-0.5">Atelier &amp; Couture</span>
              </div>
            </Link>
          </div>

          {/* Center: Primary Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.15em] py-2 hover:text-[#C8A96A] transition-colors"
              >
                Explore <ChevronDown className="w-3.5 h-3.5" />
              </button>

              <AnimatePresence>
                {megaOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-full pt-2 w-[660px] z-50"
                  >
                    <div className="surface-card rounded-3xl p-6 shadow-2xl grid grid-cols-3 gap-6">
                      {MEGA_MENU_GROUPS.map((group) => (
                        <div key={group.heading}>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8A96A] mb-3">
                            {group.heading}
                          </h4>
                          <ul className="space-y-2">
                            {group.links.map((item) => (
                              <li key={item.to}>
                                <Link
                                  to={item.to}
                                  onClick={() => setMegaOpen(false)}
                                  className="text-xs font-medium opacity-80 hover:opacity-100 hover:text-[#C8A96A] transition-colors block"
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                    isActive ? 'text-[#C8A96A]' : 'hover:text-[#C8A96A]'
                  }`
                }
              >
                {item.icon && <item.icon className="w-3.5 h-3.5 text-[#C8A96A]" />}
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search, Theme, Wishlist, Bag, Account */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-2"
              aria-label="Search catalog"
            >
              <Search className="w-4 h-4" />
              <span className="hidden xl:inline text-xs font-medium opacity-70">Search</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              aria-label={isDark ? 'Switch to light editorial mode' : 'Switch to obsidian dark mode'}
              title={isDark ? 'Editorial Daylight' : 'Obsidian Noir'}
            >
              {isDark ? <Sun className="w-4 h-4 text-[#C8A96A]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setWishlistDrawerOpen(true)}
              className="relative p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              aria-label="Open wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E24E3B] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              {cart.itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8A96A] text-[#0D0D10] text-[10px] font-bold flex items-center justify-center">
                  {cart.itemCount}
                </span>
              )}
            </button>

            {/* Account Dropdown */}
            <div className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full surface-muted text-xs font-semibold hover:border-[#C8A96A] transition"
                >
                  <span className="w-6 h-6 rounded-full bg-[#C8A96A] text-[#0D0D10] flex items-center justify-center font-bold uppercase">
                    {user.full_name?.[0] || 'V'}
                  </span>
                  <span className="hidden sm:inline max-w-[90px] truncate">{user.full_name.split(' ')[0]}</span>
                </button>
              ) : (
                <Link
                  to="/signin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-semibold tracking-wider hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}

              {user && accountMenuOpen && (
                <div
                  onMouseLeave={() => setAccountMenuOpen(false)}
                  className="absolute right-0 top-full mt-2 w-56 surface-card rounded-2xl p-2 shadow-2xl z-50"
                >
                  <div className="px-3 py-2 border-b border-black/10 dark:border-white/10 mb-1">
                    <p className="text-xs font-bold truncate">{user.full_name}</p>
                    <p className="text-[11px] text-[#C8A96A] font-medium">{user.tier} • {user.loyalty_points} pts</p>
                  </div>
                  <Link to="/account" onClick={() => setAccountMenuOpen(false)} className="block px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/5">
                    Account Overview
                  </Link>
                  <Link to="/account/orders" onClick={() => setAccountMenuOpen(false)} className="block px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/5">
                    My Orders &amp; Tracking
                  </Link>
                  <Link to="/account/wishlist" onClick={() => setAccountMenuOpen(false)} className="block px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/5">
                    Saved Wishlist
                  </Link>
                  <Link to="/account/addresses" onClick={() => setAccountMenuOpen(false)} className="block px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/5">
                    Addresses &amp; Profile
                  </Link>
                  <Link to="/rewards" onClick={() => setAccountMenuOpen(false)} className="block px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/5">
                    Insider Rewards
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      setAccountMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#E24E3B] font-semibold flex items-center gap-2 hover:bg-[#E24E3B]/10 mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm lg:hidden flex"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-80 max-w-[85vw] h-full overflow-y-auto bg-[var(--bg-elevated)] p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
                  <span className="editorial-title text-2xl font-bold tracking-widest">VÉLOURA</span>
                  <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close mobile menu">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {MEGA_MENU_GROUPS.map((group) => (
                  <div key={group.heading}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C8A96A] mb-2.5">{group.heading}</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {group.links.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="py-1.5 text-sm font-medium opacity-85 hover:text-[#C8A96A]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-black/10 dark:border-white/10 space-y-2">
                {!user ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/signin" onClick={() => setMobileOpen(false)} className="py-2.5 rounded-xl bg-[#0D0D10] text-white text-center text-xs font-bold uppercase">
                      Sign In
                    </Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)} className="py-2.5 rounded-xl border border-[#C8A96A] text-[#C8A96A] text-center text-xs font-bold uppercase">
                      Sign Up
                    </Link>
                  </div>
                ) : (
                  <Link to="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 py-2.5 px-4 rounded-xl surface-muted text-xs font-bold">
                    <Sparkles className="w-4 h-4 text-[#C8A96A]" />
                    {user.full_name} ({user.tier})
                  </Link>
                )}
              </div>
            </motion.div>
            <div className="flex-1" onClick={() => setMobileOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
