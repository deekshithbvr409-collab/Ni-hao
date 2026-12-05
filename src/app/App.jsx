import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { StaffLayout } from "@/components/layout/StaffLayout";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/hooks/useTheme";
import { ActivityLogsPage } from "@/features/activity-logs/ActivityLogsPage";
import { AuthCallbackPage } from "@/features/authentication/AuthCallbackPage";
import { AuthProvider } from "@/features/authentication/AuthContext";
import { CustomerProtectedRoute } from "@/features/authentication/CustomerProtectedRoute";
import { CustomerRegisterPage } from "@/features/authentication/CustomerRegisterPage";
import { LoginPage } from "@/features/authentication/LoginPage";
import { ProtectedRoute } from "@/features/authentication/ProtectedRoute";
import { ResetPasswordPage } from "@/features/authentication/ResetPasswordPage";
import { StaffProtectedRoute } from "@/features/authentication/StaffProtectedRoute";
import { StaffResetPasswordPage } from "@/features/authentication/StaffResetPasswordPage";
import { BannersPage } from "@/features/banners/BannersPage";
import { BrandsPage } from "@/features/brands/BrandsPage";
import { CategoriesPage } from "@/features/categories/CategoriesPage";
import { CollectionsPage } from "@/features/collections/CollectionsPage";
import { CustomersPage } from "@/features/customers/CustomersPage";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { DeliveriesPage } from "@/features/deliveries/DeliveriesPage";
import { InventoryPage } from "@/features/inventory/InventoryPage";
import { InvoicesPage } from "@/features/invoices/InvoicesPage";
import { NotificationsPage } from "@/features/notifications/NotificationsPage";
import { OrdersPage } from "@/features/orders/OrdersPage";
import { PaymentsPage } from "@/features/payments/PaymentsPage";
import { ProductsPage } from "@/features/products/ProductsPage";
import { PromotionsPage } from "@/features/promotions/PromotionsPage";
import { ReportsPage } from "@/features/reports/ReportsPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { ShippingPage } from "@/features/shipping/ShippingPage";
import { AdminTasksPage } from "@/features/staff-management/AdminTasksPage";
import { StaffManagementPage } from "@/features/staff-management/StaffManagementPage";
import { StaffCustomersSupportPage } from "@/features/staff-panel/StaffCustomersSupportPage";
import { StaffDashboardPage } from "@/features/staff-panel/StaffDashboardPage";
import { StaffDeliveriesPage } from "@/features/staff-panel/StaffDeliveriesPage";
import { StaffFinanceReportsPage } from "@/features/staff-panel/StaffFinanceReportsPage";
import { StaffInventoryPage } from "@/features/staff-panel/StaffInventoryPage";
import { StaffNotificationsPage } from "@/features/staff-panel/StaffNotificationsPage";
import { StaffOrdersPage } from "@/features/staff-panel/StaffOrdersPage";
import { StaffProductsPage } from "@/features/staff-panel/StaffProductsPage";
import { StaffProfilePage } from "@/features/staff-panel/StaffProfilePage";
import { StaffTasksPage } from "@/features/staff-panel/StaffTasksPage";
import { CheckoutPage } from "@/features/storefront/CheckoutPage";
import { CollectionDetailPage } from "@/features/storefront/CollectionDetailPage";
import { CollectionsDirectoryPage } from "@/features/storefront/CollectionsDirectoryPage";
import { CountriesPage } from "@/features/storefront/CountriesPage";
import { CountryListingPage } from "@/features/storefront/CountryListingPage";
import { CustomerAccountPage } from "@/features/storefront/CustomerAccountPage";
import { CustomerSupportPage } from "@/features/storefront/CustomerSupportPage";
import { ProductDetailPage } from "@/features/storefront/ProductDetailPage";
import { ShopCatalogPage } from "@/features/storefront/ShopCatalogPage";
import { StoreHomePage } from "@/features/storefront/StoreHomePage";
import { SuppliersPage } from "@/features/suppliers/SuppliersPage";
import { TaxPage } from "@/features/tax/TaxPage";

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              {/* Public International Snacks Storefront */}
              <Route element={<StorefrontLayout />}>
                <Route path="/" element={<StoreHomePage />} />
                <Route path="/shop" element={<ShopCatalogPage />} />
                <Route path="/category/:slug" element={<ShopCatalogPage />} />
                <Route path="/countries" element={<CountriesPage />} />
                <Route path="/country/:slug" element={<CountryListingPage />} />
                <Route path="/collections" element={<CollectionsDirectoryPage />} />
                <Route path="/collection/:slug" element={<CollectionDetailPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/support" element={<CustomerSupportPage />} />
                <Route element={<CustomerProtectedRoute shoppingOnly />}>
                  <Route path="/cart" element={<CheckoutPage cartOnly />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                </Route>
                <Route element={<CustomerProtectedRoute />}>
                  <Route path="/account" element={<CustomerAccountPage />} />
                </Route>
              </Route>

              {/* Unified Supabase Email Verification / Recovery Callback */}
              <Route path="/auth/callback" element={<AuthCallbackPage />} />

              {/* Common Unified Login & Customer Registration */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<CustomerRegisterPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected Admin Console */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/collections" element={<CollectionsPage />} />
                  <Route path="/brands" element={<BrandsPage />} />
                  <Route path="/suppliers" element={<SuppliersPage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/payments" element={<PaymentsPage />} />
                  <Route path="/deliveries" element={<DeliveriesPage />} />
                  <Route path="/invoices" element={<InvoicesPage />} />
                  <Route path="/customers" element={<CustomersPage />} />
                  <Route path="/promotions" element={<PromotionsPage />} />
                  <Route path="/banners" element={<BannersPage />} />
                  <Route path="/staff-management" element={<StaffManagementPage />} />
                  <Route path="/tasks" element={<AdminTasksPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/shipping" element={<ShippingPage />} />
                  <Route path="/tax" element={<TaxPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/activity-logs" element={<ActivityLogsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Route>

              {/* Legacy /staff/login redirects cleanly to unified /login */}
              <Route path="/staff/login" element={<Navigate to="/login" replace />} />
              <Route path="/staff/reset-password" element={<StaffResetPasswordPage />} />

              {/* Protected Staff Operations Panel */}
              <Route element={<StaffProtectedRoute />}>
                <Route path="/staff" element={<StaffLayout />}>
                  <Route index element={<Navigate to="/staff/dashboard" replace />} />
                  <Route element={<StaffProtectedRoute requiredPermission="dashboard.view" />}>
                    <Route path="dashboard" element={<StaffDashboardPage />} />
                  </Route>
                  <Route element={<StaffProtectedRoute requiredAny={["tasks.view", "tasks.manage"]} />}>
                    <Route path="tasks" element={<StaffTasksPage />} />
                  </Route>
                  <Route element={<StaffProtectedRoute requiredPermission="orders.view" />}>
                    <Route path="orders" element={<StaffOrdersPage />} />
                  </Route>
                  <Route element={<StaffProtectedRoute requiredPermission="products.view" />}>
                    <Route path="products" element={<StaffProductsPage />} />
                  </Route>
                  <Route element={<StaffProtectedRoute requiredAny={["inventory.view", "inventory.alerts"]} />}>
                    <Route path="inventory" element={<StaffInventoryPage />} />
                  </Route>
                  <Route element={<StaffProtectedRoute requiredAny={["customers.view", "customers.search", "customers.support"]} />}>
                    <Route path="customers" element={<StaffCustomersSupportPage />} />
                  </Route>
                  <Route element={<StaffProtectedRoute requiredPermission="delivery.view" />}>
                    <Route path="deliveries" element={<StaffDeliveriesPage />} />
                  </Route>
                  <Route
                    element={
                      <StaffProtectedRoute
                        requiredAny={[
                          "finance.view_summary",
                          "finance.view_records",
                          "finance.view_invoices",
                          "reports.view",
                        ]}
                      />
                    }
                  >
                    <Route path="finance" element={<StaffFinanceReportsPage />} />
                  </Route>
                  <Route path="notifications" element={<StaffNotificationsPage />} />
                  <Route path="profile" element={<StaffProfilePage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
