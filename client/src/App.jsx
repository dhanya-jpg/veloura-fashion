import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
import { SmoothScrollProvider, ScrollProgressBar } from './components/motion/SmoothScrollProvider.jsx';
import { CustomCursor } from './components/motion/CustomCursor.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { CartDrawer } from './components/layout/CartDrawer.jsx';
import { WishlistDrawer } from './components/layout/WishlistDrawer.jsx';
import { SearchOverlay } from './components/layout/SearchOverlay.jsx';
import { CompareBar } from './components/layout/CompareBar.jsx';
import { MobileBottomNav } from './components/layout/MobileBottomNav.jsx';
import { ToastContainer } from './components/layout/ToastContainer.jsx';
import { QuickViewModal } from './components/product/QuickViewModal.jsx';

// Lazy-loaded pages across all 38 routes
const HomePage = lazy(() => import('./pages/HomePage.jsx').then((m) => ({ default: m.HomePage })));

const ShopAllPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.ShopAllPage })));
const MenPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.MenPage })));
const WomenPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.WomenPage })));
const KidsPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.KidsPage })));
const LuxePage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.LuxePage })));
const IndiePage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.IndiePage })));
const HomeLivingPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.HomeLivingPage })));
const FootwearPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.FootwearPage })));
const BeautyPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.BeautyPage })));
const AccessoriesPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.AccessoriesPage })));
const ActivewearPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.ActivewearPage })));
const NewArrivalsPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.NewArrivalsPage })));
const TrendingPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.TrendingPage })));
const FlashSalePage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.FlashSalePage })));
const SustainabilityPage = lazy(() => import('./pages/DepartmentPages.jsx').then((m) => ({ default: m.SustainabilityPage })));

const BrandsDirectoryPage = lazy(() => import('./pages/BrandsDirectoryPage.jsx').then((m) => ({ default: m.BrandsDirectoryPage })));
const BrandDetailPage = lazy(() => import('./pages/BrandDetailPage.jsx').then((m) => ({ default: m.BrandDetailPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx').then((m) => ({ default: m.ProductDetailPage })));

const AtelierJournalPage = lazy(() => import('./pages/AtelierJournalPage.jsx').then((m) => ({ default: m.AtelierJournalPage })));
const LookbookPage = lazy(() => import('./pages/LookbookPage.jsx').then((m) => ({ default: m.LookbookPage })));
const StyleFinderPage = lazy(() => import('./pages/StyleFinderPage.jsx').then((m) => ({ default: m.StyleFinderPage })));
const ComparePage = lazy(() => import('./pages/ComparePage.jsx').then((m) => ({ default: m.ComparePage })));
const GiftCardsPage = lazy(() => import('./pages/GiftCardsPage.jsx').then((m) => ({ default: m.GiftCardsPage })));
const RewardsPage = lazy(() => import('./pages/RewardsPage.jsx').then((m) => ({ default: m.RewardsPage })));

const SignInPage = lazy(() => import('./pages/AuthPages.jsx').then((m) => ({ default: m.SignInPage })));
const SignUpPage = lazy(() => import('./pages/AuthPages.jsx').then((m) => ({ default: m.SignUpPage })));
const ForgotPasswordPage = lazy(() => import('./pages/AuthPages.jsx').then((m) => ({ default: m.ForgotPasswordPage })));

const AccountDashboardPage = lazy(() => import('./pages/AccountPages.jsx').then((m) => ({ default: m.AccountDashboardPage })));
const OrdersPage = lazy(() => import('./pages/AccountPages.jsx').then((m) => ({ default: m.OrdersPage })));
const WishlistPage = lazy(() => import('./pages/AccountPages.jsx').then((m) => ({ default: m.WishlistPage })));
const AddressesPage = lazy(() => import('./pages/AccountPages.jsx').then((m) => ({ default: m.AddressesPage })));

const BagPage = lazy(() => import('./pages/BagPage.jsx').then((m) => ({ default: m.BagPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx').then((m) => ({ default: m.CheckoutPage })));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage.jsx').then((m) => ({ default: m.TrackOrderPage })));

const HelpCenterPage = lazy(() => import('./pages/SupportAndInfoPages.jsx').then((m) => ({ default: m.HelpCenterPage })));
const AboutPage = lazy(() => import('./pages/SupportAndInfoPages.jsx').then((m) => ({ default: m.AboutPage })));
const LegalPage = lazy(() => import('./pages/SupportAndInfoPages.jsx').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('./pages/SupportAndInfoPages.jsx').then((m) => ({ default: m.NotFoundPage })));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[#C8A96A] border-t-transparent animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <StoreProvider>
            <SmoothScrollProvider>
              <CustomCursor />
              <ScrollProgressBar />
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <main className="flex-1">
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/shop" element={<ShopAllPage />} />
                      <Route path="/men" element={<MenPage />} />
                      <Route path="/women" element={<WomenPage />} />
                      <Route path="/kids" element={<KidsPage />} />
                      <Route path="/luxe" element={<LuxePage />} />
                      <Route path="/indie" element={<IndiePage />} />
                      <Route path="/home-living" element={<HomeLivingPage />} />
                      <Route path="/footwear" element={<FootwearPage />} />
                      <Route path="/beauty" element={<BeautyPage />} />
                      <Route path="/accessories" element={<AccessoriesPage />} />
                      <Route path="/activewear" element={<ActivewearPage />} />
                      <Route path="/new-arrivals" element={<NewArrivalsPage />} />
                      <Route path="/trending" element={<TrendingPage />} />
                      <Route path="/flash-sale" element={<FlashSalePage />} />
                      <Route path="/brands" element={<BrandsDirectoryPage />} />
                      <Route path="/brands/:slug" element={<BrandDetailPage />} />
                      <Route path="/product/:slug" element={<ProductDetailPage />} />
                      <Route path="/editorial" element={<AtelierJournalPage />} />
                      <Route path="/lookbook" element={<LookbookPage />} />
                      <Route path="/style-finder" element={<StyleFinderPage />} />
                      <Route path="/compare" element={<ComparePage />} />
                      <Route path="/gift-cards" element={<GiftCardsPage />} />
                      <Route path="/sustainability" element={<SustainabilityPage />} />
                      <Route path="/signin" element={<SignInPage />} />
                      <Route path="/signup" element={<SignUpPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/account" element={<AccountDashboardPage />} />
                      <Route path="/account/orders" element={<OrdersPage />} />
                      <Route path="/account/wishlist" element={<WishlistPage />} />
                      <Route path="/account/addresses" element={<AddressesPage />} />
                      <Route path="/rewards" element={<RewardsPage />} />
                      <Route path="/bag" element={<BagPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/orders/track" element={<TrackOrderPage />} />
                      <Route path="/help" element={<HelpCenterPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/legal" element={<LegalPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                </main>
                <Footer />
              </div>

              <CartDrawer />
              <WishlistDrawer />
              <SearchOverlay />
              <QuickViewModal />
              <CompareBar />
              <MobileBottomNav />
              <ToastContainer />
            </SmoothScrollProvider>
          </StoreProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
