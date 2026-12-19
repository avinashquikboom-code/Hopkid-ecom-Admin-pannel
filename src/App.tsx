import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminAuthProvider, useAdminAuth } from './context/AuthContext';
import { DashboardPage } from './pages/DashboardPage';
import { DeliveryPartnersPage } from './pages/DeliveryPartnersPage';
import { LoginPage } from './pages/LoginPage';
import { ProductsPage } from './pages/ProductsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { InventoryPage } from './pages/InventoryPage';
import { OrdersPage } from './pages/OrdersPage';
import { CustomersPage } from './pages/CustomersPage';
import { CouponsPage } from './pages/CouponsPage';
import { BannersPage } from './pages/BannersPage';
import { ReturnsAndReviewsPage } from './pages/ReturnsAndReviewsPage';
import { SectionPage } from './pages/SectionPage';

const RequireAdminAuth: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAdminAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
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
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductsPage />} />
            <Route path="/products/attributes" element={<ProductsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/brands" element={<CategoriesPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/delivery-partners" element={<DeliveryPartnersPage />} />
            <Route path="/marketing/campaigns" element={<BannersPage />} />
            <Route path="/marketing/notifications" element={<SectionPage title="Email & Push Notifications" description="Send targeted offers and order updates to parents." />} />
            <Route path="/discounts" element={<CouponsPage />} />
            <Route path="/banners" element={<BannersPage />} />
            <Route path="/homepage" element={<BannersPage />} />
            <Route path="/reports/sales" element={<DashboardPage />} />
            <Route path="/reports/customers" element={<CustomersPage />} />
            <Route path="/returns" element={<ReturnsAndReviewsPage />} />
            <Route
              path="/users"
              element={
                <SectionPage
                  title="Users & Roles"
                  description="Manage admin team members, permissions, and Super Admin access."
                />
              }
            />
            <Route
              path="/settings/general"
              element={
                <SectionPage
                  title="Store General Settings"
                  description="Configure store details, currency (INR), and support contacts."
                />
              }
            />
            <Route
              path="/settings/payments"
              element={
                <SectionPage
                  title="Payments & GST"
                  description="Configure UPI, cards, COD, and GST invoicing rules."
                />
              }
            />
            <Route
              path="/settings/shipping"
              element={
                <SectionPage
                  title="Shipping Zones"
                  description="Set delivery rates, courier partners, and free-shipping thresholds."
                />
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
