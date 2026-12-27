import React, { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RequireAdminAuth, RequirePermission } from './guards';
import { AdminLayout } from './layout/AdminLayout';
import { NotFoundPage } from './NotFoundPage';

/** Loads a page in its own bundle. Pages are named exports, which React.lazy can't take directly. */
const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) =>
  lazy(async () => ({ default: (await load())[name] }));

const DashboardPage = page(
  () => import('@/features/dashboard/pages/DashboardPage'),
  'DashboardPage',
);
const OrdersPage = page(() => import('@/features/orders/pages/OrdersPage'), 'OrdersPage');
const ReturnsAndReviewsPage = page(
  () => import('@/features/returns/pages/ReturnsAndReviewsPage'),
  'ReturnsAndReviewsPage',
);
const ProductsPage = page(() => import('@/features/products/pages/ProductsPage'), 'ProductsPage');
const AttributesPage = page(
  () => import('@/features/products/pages/AttributesPage'),
  'AttributesPage',
);
const CategoriesPage = page(
  () => import('@/features/categories/pages/CategoriesPage'),
  'CategoriesPage',
);
const SizeGuidesPage = page(
  () => import('@/features/size-guides/pages/SizeGuidesPage'),
  'SizeGuidesPage',
);
const SizeGuideFormPage = page(
  () => import('@/features/size-guides/pages/SizeGuideFormPage'),
  'SizeGuideFormPage',
);
const InventoryPage = page(
  () => import('@/features/inventory/pages/InventoryPage'),
  'InventoryPage',
);
const CustomersPage = page(
  () => import('@/features/customers/pages/CustomersPage'),
  'CustomersPage',
);
const DeliveryPartnersPage = page(
  () => import('@/features/delivery-partners/pages/DeliveryPartnersPage'),
  'DeliveryPartnersPage',
);
const MarketingCampaignsPage = page(
  () => import('@/features/marketing/pages/MarketingCampaignsPage'),
  'MarketingCampaignsPage',
);
const MarketingNotificationsPage = page(
  () => import('@/features/marketing/pages/MarketingNotificationsPage'),
  'MarketingNotificationsPage',
);
const CouponsPage = page(() => import('@/features/coupons/pages/CouponsPage'), 'CouponsPage');
const BannersPage = page(() => import('@/features/banners/pages/BannersPage'), 'BannersPage');
const SalesReportPage = page(
  () => import('@/features/reports/pages/SalesReportPage'),
  'SalesReportPage',
);
const CustomerInsightsPage = page(
  () => import('@/features/reports/pages/CustomerInsightsPage'),
  'CustomerInsightsPage',
);
const UsersRolesPage = page(
  () => import('@/features/users/pages/UsersRolesPage'),
  'UsersRolesPage',
);
const ProfilePage = page(() => import('@/features/profile/pages/ProfilePage'), 'ProfilePage');
const IntegrationsPage = page(
  () => import('@/features/integrations/pages/IntegrationsPage'),
  'IntegrationsPage',
);
const DataResetPage = page(
  () => import('@/features/data-reset/pages/DataResetPage'),
  'DataResetPage',
);
const AuditLogsPage = page(
  () => import('@/features/audit-logs/pages/AuditLogsPage'),
  'AuditLogsPage',
);
const StoreGeneralSettingsPage = page(
  () => import('@/features/store-settings/pages/StoreGeneralSettingsPage'),
  'StoreGeneralSettingsPage',
);
const PaymentsGstSettingsPage = page(
  () => import('@/features/store-settings/pages/PaymentsGstSettingsPage'),
  'PaymentsGstSettingsPage',
);
const ShippingZonesSettingsPage = page(
  () => import('@/features/store-settings/pages/ShippingZonesSettingsPage'),
  'ShippingZonesSettingsPage',
);

/** Permissions here match the sidebar entries in ./navigation.ts. */
export const AppRoutes: React.FC = () => (
  <Suspense fallback={null}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAdminAuth>
            <AdminLayout />
          </RequireAdminAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/delivery-partners" element={<DeliveryPartnersPage />} />

        <Route element={<RequirePermission permission="orders.view" />}>
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrdersPage />} />
          <Route path="/returns" element={<ReturnsAndReviewsPage />} />
        </Route>

        <Route element={<RequirePermission permission="products.view" />}>
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/attributes" element={<AttributesPage />} />
        </Route>
        <Route element={<RequirePermission permission="products.create" />}>
          <Route path="/products/new" element={<ProductsPage />} />
        </Route>
        <Route element={<RequirePermission permission="categories.view" />}>
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/brands" element={<CategoriesPage />} />
          <Route path="/size-guides" element={<SizeGuidesPage />} />
        </Route>
        <Route element={<RequirePermission permission="categories.create" />}>
          <Route path="/size-guides/new" element={<SizeGuideFormPage />} />
        </Route>
        <Route element={<RequirePermission permission="categories.update" />}>
          <Route path="/size-guides/:id/edit" element={<SizeGuideFormPage />} />
        </Route>
        <Route element={<RequirePermission permission="inventory.view" />}>
          <Route path="/inventory" element={<InventoryPage />} />
        </Route>

        <Route element={<RequirePermission permission="customers.view" />}>
          <Route path="/customers" element={<CustomersPage />} />
        </Route>
        <Route element={<RequirePermission permission="marketing.view" />}>
          <Route path="/marketing/campaigns" element={<MarketingCampaignsPage />} />
          <Route path="/marketing/notifications" element={<MarketingNotificationsPage />} />
          <Route path="/banners" element={<BannersPage />} />
        </Route>
        <Route element={<RequirePermission permission="coupons.view" />}>
          <Route path="/discounts" element={<CouponsPage />} />
        </Route>

        <Route element={<RequirePermission permission="reports.view" />}>
          <Route path="/reports/sales" element={<SalesReportPage />} />
          <Route path="/reports/customers" element={<CustomerInsightsPage />} />
        </Route>
        <Route element={<RequirePermission permission="users.view" />}>
          <Route path="/users" element={<UsersRolesPage />} />
        </Route>

        <Route element={<RequirePermission permission="integrations.view" />}>
          <Route path="/integrations" element={<IntegrationsPage />} />
        </Route>
        <Route element={<RequirePermission permission="data_reset.view" />}>
          <Route path="/data-reset" element={<DataResetPage />} />
        </Route>
        <Route element={<RequirePermission permission="audit_logs.view" />}>
          <Route path="/audit-logs" element={<AuditLogsPage />} />
        </Route>
        <Route element={<RequirePermission permission="store_settings.view" />}>
          <Route path="/settings/general" element={<StoreGeneralSettingsPage />} />
          <Route path="/settings/payments" element={<PaymentsGstSettingsPage />} />
          <Route path="/settings/shipping" element={<ShippingZonesSettingsPage />} />
        </Route>

        {/* Section roots and older addresses */}
        <Route path="/marketing" element={<Navigate to="/marketing/campaigns" replace />} />
        <Route path="/reports" element={<Navigate to="/reports/sales" replace />} />
        <Route path="/settings" element={<Navigate to="/settings/general" replace />} />
        <Route path="/homepage" element={<Navigate to="/banners" replace />} />
        <Route
          path="/reports/customer-insights"
          element={<Navigate to="/reports/customers" replace />}
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  </Suspense>
);
