
import React, { Suspense, PropsWithChildren, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { UIProvider } from '@/contexts/UIContext';
import { PlatformConfigProvider, usePlatformConfig } from '@/contexts/PlatformConfigContext';
import { PublicLayout, DashboardLayout } from '@/components/Layouts';
import { Loader } from 'lucide-react';
import { AnalyticsTracker } from '@/components/TrafficTracker';
import { useAffiliateTracking } from '@/hooks/useAffiliateTracking';
import { lazyWithRetry } from '@/utils/lazyWithRetry';

const AffiliateTracker = () => {
  useAffiliateTracking();
  return null;
};

const MaintenanceWrapper: React.FC<PropsWithChildren> = ({ children }) => {
  const { config, loading } = usePlatformConfig();
  
  useEffect(() => {
    if (config?.seoTitle) document.title = config.seoTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && config?.seoDesc) metaDesc.setAttribute('content', config.seoDesc);
  }, [config]);

  if (!loading && config?.maintenanceMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">🔧 Maintenance en cours</h1>
          <p className="text-gray-600">{config.maintenanceMessage}</p>
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
};

// --- Lazy loaded components ---
// PAGES PUBLIQUES
const Home = lazyWithRetry(() => import('@/pages/public/Home'), 'Home');
const SellOnMaliba = lazyWithRetry(() => import('@/pages/public/SellOnMaliba'), 'SellOnMaliba');
const About = lazyWithRetry(() => import('@/pages/public/About'), 'About');
const Contact = lazyWithRetry(() => import('@/pages/public/Contact'), 'Contact');
const Categories = lazyWithRetry(() => import('@/pages/public/Categories'), 'Categories');
const Help = lazyWithRetry(() => import('@/pages/public/Help'), 'Help');
const Careers = lazyWithRetry(() => import('@/pages/public/Careers'), 'Careers');
const Partners = lazyWithRetry(() => import('@/pages/public/Partners'), 'Partners');

// MARKET PAGES
const ProductList = lazyWithRetry(() => import('@/pages/MarketPages'), 'ProductList');
const ProductDetail = lazyWithRetry(() => import('@/pages/MarketPages'), 'ProductDetail');
const FlashSalesPage = lazyWithRetry(() => import('@/pages/MarketPages'), 'FlashSalesPage');
const PromotionsPage = lazyWithRetry(() => import('@/pages/MarketPages'), 'PromotionsPage');
const BestRatedPage = lazyWithRetry(() => import('@/pages/MarketPages'), 'BestRatedPage');
const OfficialShopsPage = lazyWithRetry(() => import('@/pages/OfficialShops'), 'OfficialShopsPage');
const ShopList = lazyWithRetry(() => import('@/pages/MarketPages'), 'ShopList');
const ShopDetail = lazyWithRetry(() => import('@/pages/MarketPages'), 'ShopDetail');

// TRANSACTION PAGES
const Cart = lazyWithRetry(() => import('@/pages/TransactionPages'), 'Cart');
const Checkout = lazyWithRetry(() => import('@/pages/TransactionPages'), 'Checkout');

// AUTH PAGES
const Login = lazyWithRetry(() => import('@/pages/AuthPages'), 'Login');
const Register = lazyWithRetry(() => import('@/pages/AuthPages'), 'Register');
const Verification = lazyWithRetry(() => import('@/pages/AuthPages'), 'Verification');
const ForgotPassword = lazyWithRetry(() => import('@/pages/AuthPages'), 'ForgotPassword');
const ResetPassword = lazyWithRetry(() => import('@/pages/AuthPages'), 'ResetPassword');

// DASHBOARDS
const ClientDashboard = lazyWithRetry(() => import('@/pages/Dashboards'), 'ClientDashboard');
const VendorDashboard = lazyWithRetry(() => import('@/pages/Dashboards'), 'VendorDashboard');
const CourierDashboard = lazyWithRetry(() => import('@/pages/Dashboards'), 'CourierDashboard');

// OTHER
const DeliveryInterface = lazyWithRetry(() => import('@/pages/DeliveryPage'), 'DeliveryInterface');
const CourierJoin = lazyWithRetry(() => import('@/pages/CourierJoin'), 'CourierJoin');

// Legal & Help
const FAQ = lazyWithRetry(() => import('@/pages/FAQ'), 'FAQ');
const ShippingPolicy = lazyWithRetry(() => import('@/pages/LegalPages'), 'ShippingPolicy');
const ReturnsPolicy = lazyWithRetry(() => import('@/pages/LegalPages'), 'ReturnsPolicy');
const Terms = lazyWithRetry(() => import('@/pages/TermsOfService'), 'TermsOfService');
const Privacy = lazyWithRetry(() => import('@/pages/PrivacyPolicy'), 'PrivacyPolicy');
const MentionsLegales = lazyWithRetry(() => import('@/pages/MentionsLegales'), 'MentionsLegales');
const CookiesPolicy = lazyWithRetry(() => import('@/pages/LegalPages'), 'CookiesPolicy');
const SecurityRGPD = lazyWithRetry(() => import('@/pages/LegalPages'), 'SecurityRGPD');

// Business
const Affiliation = lazyWithRetry(() => import('@/pages/BusinessPages'), 'Affiliation');
const Advertising = lazyWithRetry(() => import('@/pages/BusinessPages'), 'Advertising');
const AffiliateRegister = lazyWithRetry(() => import('@/pages/AffiliateRegister'), 'AffiliateRegister');
const AffiliateDashboard = lazyWithRetry(() => import('@/pages/AffiliateDashboard'), 'AffiliateDashboard');

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark">
    <Loader className="animate-spin text-primary" size={40} />
  </div>
);

const PublicRoute: React.FC<PropsWithChildren> = ({ children }) => {
  const { user } = useAuth();
  const role = user?.user_metadata?.role;

  if (role === 'courier') {
    return <Navigate to="/dashboard/courier" replace />;
  }

  return <PublicLayout>{children}</PublicLayout>;
};
const PrivateRoute = ({ children, role }: { children: React.ReactNode, role?: 'client' | 'vendor' | 'courier' }) => {
  const { user, session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Vérification de la session...</p>
        </div>
      </div>
    );
  }

  // Vérification stricte : session ET user doivent exister
  if (!session || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Vérification du rôle si spécifié
  if (role && user.user_metadata?.role !== role) {
    const targetDashboard = `/dashboard/${user.user_metadata?.role || 'client'}`;
    return <Navigate to={targetDashboard} replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <UIProvider>
        <PlatformConfigProvider>
          <MaintenanceWrapper>
            <BrowserRouter>
              <AnalyticsTracker />
              <AffiliateTracker />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />
              
              <Route path="/about" element={<PublicRoute><About /></PublicRoute>} />
              <Route path="/contact" element={<PublicRoute><Contact /></PublicRoute>} />
              <Route path="/categories" element={<PublicRoute><Categories /></PublicRoute>} />
              <Route path="/sell" element={<PublicRoute><SellOnMaliba /></PublicRoute>} />
              <Route path="/help" element={<PublicRoute><Help /></PublicRoute>} />
              <Route path="/careers" element={<PublicRoute><Careers /></PublicRoute>} />
              <Route path="/partners" element={<PublicRoute><Partners /></PublicRoute>} />
              
              <Route path="/products" element={<PublicRoute><ProductList /></PublicRoute>} />
              <Route path="/products/:id" element={<PublicRoute><ProductDetail /></PublicRoute>} />
              <Route path="/product/:slug" element={<PublicRoute><ProductDetail /></PublicRoute>} />
              <Route path="/p/:slug" element={<PublicRoute><ProductDetail /></PublicRoute>} />
              <Route path="/flash-sales" element={<PublicRoute><FlashSalesPage /></PublicRoute>} />
              <Route path="/promotions" element={<PublicRoute><PromotionsPage /></PublicRoute>} />
              <Route path="/big-promotions" element={<PublicRoute><PromotionsPage /></PublicRoute>} />
              <Route path="/best-rated" element={<PublicRoute><BestRatedPage /></PublicRoute>} />
              <Route path="/official-shops" element={<PublicRoute><OfficialShopsPage /></PublicRoute>} />
              <Route path="/shops" element={<PublicRoute><ShopList /></PublicRoute>} />
              <Route path="/shops/:id" element={<PublicRoute><ShopDetail /></PublicRoute>} />
              
              <Route path="/cart" element={<PrivateRoute><PublicLayout><Cart /></PublicLayout></PrivateRoute>} />
              <Route path="/checkout" element={<PrivateRoute><PublicLayout><Checkout /></PublicLayout></PrivateRoute>} />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify" element={<Verification />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route path="/faq" element={<PublicRoute><FAQ /></PublicRoute>} />
              <Route path="/shipping" element={<PublicRoute><ShippingPolicy /></PublicRoute>} />
              <Route path="/returns" element={<PublicRoute><ReturnsPolicy /></PublicRoute>} />
              <Route path="/terms-of-service" element={<PublicRoute><Terms /></PublicRoute>} />
              <Route path="/privacy-policy" element={<PublicRoute><Privacy /></PublicRoute>} />
              <Route path="/mentions-legales" element={<PublicRoute><MentionsLegales /></PublicRoute>} />
              <Route path="/cookies" element={<PublicRoute><CookiesPolicy /></PublicRoute>} />
              <Route path="/security" element={<PublicRoute><SecurityRGPD /></PublicRoute>} />

              <Route path="/affiliation" element={<PublicRoute><Affiliation /></PublicRoute>} />
              <Route path="/advertising" element={<PublicRoute><Advertising /></PublicRoute>} />
              <Route path="/devenir-affilie" element={<PublicRoute><AffiliateRegister /></PublicRoute>} />
              <Route path="/mon-espace-affilie/*" element={<PrivateRoute><AffiliateDashboard /></PrivateRoute>} />

              <Route path="/delivery/:token" element={<DeliveryInterface />} />
              <Route path="/courier/join" element={<CourierJoin />} />

              <Route path="/dashboard/client/*" element={<PrivateRoute><DashboardLayout role="client"><ClientDashboard /></DashboardLayout></PrivateRoute>} />
              <Route path="/dashboard/vendor/*" element={<PrivateRoute role="vendor"><DashboardLayout role="vendor"><VendorDashboard /></DashboardLayout></PrivateRoute>} />
              <Route path="/dashboard/courier/*" element={<PrivateRoute role="courier"><DashboardLayout role="courier"><CourierDashboard /></DashboardLayout></PrivateRoute>} />
              
              <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </MaintenanceWrapper>
        </PlatformConfigProvider>
      </UIProvider>
    </AuthProvider>
  );
};

export default App;
