
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import New Vendor Modules
import { VendorOverview } from './vendor/VendorOverview';
import { VendorProducts } from './vendor/VendorProducts';
import { VendorOrders } from './vendor/VendorOrders';
import { VendorFinances } from './vendor/VendorFinances';
import { VendorCustomers } from './vendor/VendorCustomers';
import { VendorReviews } from './vendor/VendorReviews';
import { VendorMarketing } from './vendor/VendorMarketing';
import { VendorSettings } from './vendor/VendorSettings';
import { VendorAnalytics } from './vendor/VendorAnalytics';
import { VendorMessages } from './vendor/VendorMessages';
import { VendorNotifications } from './vendor/VendorNotifications';
import { VendorCouriers } from './vendor/VendorCouriers';
import { VendorWithdrawals } from './vendor/VendorWithdrawals';
import { VendorOnboarding } from './vendor/VendorOnboarding';

// Import New Client Modules
import { ClientOverview } from './client/ClientOverview';
import { ClientOrders } from './client/ClientOrders';
import { ClientFavorites } from './client/ClientFavorites';
import { ClientSettings } from './client/ClientSettings';
import { ClientNotifications } from './client/ClientNotifications';
import { ClientMessages } from './client/ClientMessages';
import { ClientShops } from './client/ClientShops';

// Import Shared Modules
import { UserSupport } from './shared/UserSupport';

// Import New Courier Modules
import { CourierOverview } from './courier/CourierOverview';
import { CourierMissions } from './courier/CourierMissions';
import { CourierProfile } from './courier/CourierProfile';

// --- Client Dashboard (Router) ---
export const ClientDashboard: React.FC = () => {
  return (
    <Routes>
      <Route index element={<ClientOverview />} />
      <Route path="orders" element={<ClientOrders />} />
      <Route path="favorites" element={<ClientFavorites />} />
      <Route path="shops" element={<ClientShops />} />
      <Route path="messages" element={<ClientMessages />} />
      <Route path="settings" element={<ClientSettings />} />
      <Route path="notifications" element={<ClientNotifications />} />
      <Route path="support" element={<UserSupport role="client" />} />
      <Route path="*" element={<Navigate to="" replace />} />
    </Routes>
  );
};

// --- Vendor Dashboard (Router) ---
export const VendorDashboard: React.FC = () => {
  return (
    <Routes>
      <Route index element={<VendorOverview />} />
      <Route path="onboarding" element={<VendorOnboarding />} />
      <Route path="products" element={<VendorProducts />} />
      <Route path="orders" element={<VendorOrders />} />
      <Route path="couriers" element={<VendorCouriers />} />
      <Route path="finances" element={<VendorFinances />} />
      <Route path="withdrawals" element={<VendorWithdrawals />} />
      <Route path="customers" element={<VendorCustomers />} />
      <Route path="reviews" element={<VendorReviews />} />
      <Route path="messages" element={<VendorMessages />} />
      <Route path="marketing" element={<VendorMarketing />} />
      <Route path="notifications" element={<VendorNotifications />} /> 
      <Route path="settings" element={<VendorSettings />} />
      <Route path="analytics" element={<VendorAnalytics />} />
      <Route path="support" element={<UserSupport role="vendor" />} />
      <Route path="*" element={<Navigate to="" replace />} />
    </Routes>
  );
};

// --- Courier Dashboard (Router) ---
export const CourierDashboard: React.FC = () => {
  return (
    <Routes>
      <Route index element={<CourierOverview />} />
      <Route path="missions" element={<CourierMissions />} />
      <Route path="profile" element={<CourierProfile />} />
      <Route path="*" element={<Navigate to="" replace />} />
    </Routes>
  );
};
