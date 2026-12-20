import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminAuthProvider, useAdminAuth } from './context/AuthContext';
import { DashboardPage } from './pages/DashboardPage';
import { SalesReportPage } from './pages/SalesReportPage';
import { CustomerInsightsPage } from './pages/CustomerInsightsPage';
import { DeliveryPartnersPage } from './pages/DeliveryPartnersPage';
import { LoginPage } from './pages/LoginPage';
import { ProductsPage } from './pages/ProductsPage';
import { AttributesPage } from './pages/AttributesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { InventoryPage } from './pages/InventoryPage';
import { OrdersPage } from './pages/OrdersPage';
import { CustomersPage } from './pages/CustomersPage';
import { CouponsPage } from './pages/CouponsPage';
import { MarketingCampaignsPage } from './pages/MarketingCampaignsPage';
import { MarketingNotificationsPage } from './pages/MarketingNotificationsPage';
import { BannersPage } from './pages/BannersPage';
import { ReturnsAndReviewsPage } from './pages/ReturnsAndReviewsPage';
import { UsersRolesPage } from './pages/UsersRolesPage';
import { ProfilePage } from './pages/ProfilePage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { DataResetPage } from './pages/DataResetPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { StoreGeneralSettingsPage } from './pages/StoreGeneralSettingsPage';
import { PaymentsGstSettingsPage } from './pages/PaymentsGstSettingsPage';
import { ShippingZonesSettingsPage } from './pages/ShippingZonesSettingsPage';

const RequireAdminAuth: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAdminAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const RequirePermission: React.FC<{ permission?: string; children: React.ReactNode }> = ({
  permission,
  children,
}) => {
  const { hasPermission } = useAdminAuth();
  if (!hasPermission(permission)) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center shadow-2xs">
        <p className="text-3xl font-extrabold text-[#DB1215]">403 Unauthorized</p>
        <p className="mt-2 text-sm text-ink-muted">
          You do not have permission (<span className="font-mono">{permission}</span>) to access this module.
        </p>
      </div>
    );
  }
  return <>{children}</>;
};

export function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireAdminAuth>
                <AdminLayout />
              </RequireAdminAuth>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/orders" element={<RequirePermission permission="orders.view"><OrdersPage /></RequirePermission>} />
            <Route path="/orders/:id" element={<RequirePermission permission="orders.view"><OrdersPage /></RequirePermission>} />
            <Route path="/products" element={<RequirePermission permission="products.view"><ProductsPage /></RequirePermission>} />
            <Route path="/products/new" element={<RequirePermission permission="products.create"><ProductsPage /></RequirePermission>} />
            <Route path="/products/attributes" element={<RequirePermission permission="products.view"><AttributesPage /></RequirePermission>} />
            <Route path="/categories" element={<RequirePermission permission="categories.view"><CategoriesPage /></RequirePermission>} />
            <Route path="/brands" element={<RequirePermission permission="categories.view"><CategoriesPage /></RequirePermission>} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/delivery-partners" element={<DeliveryPartnersPage />} />
            <Route path="/marketing/campaigns" element={<MarketingCampaignsPage />} />
            <Route path="/marketing/notifications" element={<MarketingNotificationsPage />} />
            <Route path="/discounts" element={<CouponsPage />} />
            <Route path="/banners" element={<BannersPage />} />
            <Route path="/homepage" element={<BannersPage />} />
            <Route path="/reports/sales" element={<SalesReportPage />} />
            <Route path="/reports/customers" element={<CustomerInsightsPage />} />
            <Route path="/reports/customer-insights" element={<CustomerInsightsPage />} />
            <Route path="/returns" element={<ReturnsAndReviewsPage />} />
            <Route path="/users" element={<RequirePermission permission="users.view"><UsersRolesPage /></RequirePermission>} />
            <Route path="/integrations" element={<RequirePermission permission="integrations.view"><IntegrationsPage /></RequirePermission>} />
            <Route path="/data-reset" element={<RequirePermission permission="data_reset.view"><DataResetPage /></RequirePermission>} />
            <Route path="/audit-logs" element={<RequirePermission permission="audit_logs.view"><AuditLogsPage /></RequirePermission>} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/settings/general"
              element={
                <RequirePermission permission="store_settings.view">
                  <StoreGeneralSettingsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/settings/payments"
              element={
                <RequirePermission permission="store_settings.view">
                  <PaymentsGstSettingsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/settings/shipping"
              element={
                <RequirePermission permission="store_settings.view">
                  <ShippingZonesSettingsPage />
                </RequirePermission>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}

export default App;
