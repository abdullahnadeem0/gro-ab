import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';

// Core Pages
import { DashboardPage } from './pages/DashboardPage';
import { POSPage } from './pages/POSPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BrandsPage } from './pages/products/BrandsPage';
import { UnitsPage } from './pages/products/UnitsPage';
import { BarcodesPage } from './pages/products/BarcodesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { InventoryPage } from './pages/InventoryPage';
import { StockAdjustmentsPage } from './pages/inventory/StockAdjustmentsPage';

// Sales & Purchases
import { SalesPage } from './pages/SalesPage';
import { SalesReturnsPage } from './pages/sales/SalesReturnsPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { PurchaseReturnsPage } from './pages/purchases/PurchaseReturnsPage';

// Contacts & Ledger
import { CustomersPage } from './pages/CustomersPage';
import { SuppliersPage } from './pages/SuppliersPage';

// Finance Pages
import { IncomePage } from './pages/finance/IncomePage';
import { ExpensesPage } from './pages/finance/ExpensesPage';
import { TransactionsPage } from './pages/finance/TransactionsPage';
import { FinancialReportsPage } from './pages/finance/FinancialReportsPage';

// Dedicated Reports Pages
import { SalesReportsPage } from './pages/reports/SalesReportsPage';
import { ProductReportsPage } from './pages/reports/ProductReportsPage';
import { InventoryReportsPage } from './pages/reports/InventoryReportsPage';
import { CustomerReportsPage } from './pages/reports/CustomerReportsPage';
import { SupplierReportsPage } from './pages/reports/SupplierReportsPage';
import { ProfitLossPage } from './pages/reports/ProfitLossPage';
import { DailySummaryPage } from './pages/reports/DailySummaryPage';

// Management & System
import { EmployeesPage } from './pages/management/EmployeesPage';
import { StaffRolesPage } from './pages/management/StaffRolesPage';
import { ActivityLogsPage } from './pages/management/ActivityLogsPage';
import { NotificationsPage } from './pages/management/NotificationsPage';
import { ProfilePage } from './pages/system/ProfilePage';
import { SettingsPage } from './pages/system/SettingsPage';
import { ThemeSettingsPage } from './pages/system/ThemeSettingsPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pos" element={<POSPage />} />

            {/* Products, Brands, Units & Barcodes */}
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/products/brands" element={<BrandsPage />} />
            <Route path="/products/units" element={<UnitsPage />} />
            <Route path="/products/barcodes" element={<BarcodesPage />} />
            <Route path="/categories" element={<CategoriesPage />} />

            {/* Inventory & Stock Auditing */}
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/inventory/adjustments" element={<StockAdjustmentsPage />} />

            {/* Sales, Invoices & Sales Returns */}
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/sales/returns" element={<SalesReturnsPage />} />

            {/* Purchases & Vendor Returns */}
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/purchases/returns" element={<PurchaseReturnsPage />} />

            {/* Contacts & Ledger */}
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />

            {/* Finance & Cash Flows */}
            <Route path="/finance/income" element={<IncomePage />} />
            <Route path="/finance/expenses" element={<ExpensesPage />} />
            <Route path="/finance/transactions" element={<TransactionsPage />} />
            <Route path="/finance/reports" element={<FinancialReportsPage />} />

            {/* Reports Suite */}
            <Route path="/reports/sales" element={<SalesReportsPage />} />
            <Route path="/reports/products" element={<ProductReportsPage />} />
            <Route path="/reports/inventory" element={<InventoryReportsPage />} />
            <Route path="/reports/customers" element={<CustomerReportsPage />} />
            <Route path="/reports/suppliers" element={<SupplierReportsPage />} />
            <Route path="/reports/profit-loss" element={<ProfitLossPage />} />
            <Route path="/reports/daily-summary" element={<DailySummaryPage />} />

            {/* Management & Administration */}
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/employees/roles" element={<StaffRolesPage />} />
            <Route path="/activity-logs" element={<ActivityLogsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* System & Appearance */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/theme" element={<ThemeSettingsPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
