import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  FiGrid,
  FiShoppingCart,
  FiTrendingUp,
  FiShoppingBag,
  FiBox,
  FiFolder,
  FiLayers,
  FiUsers,
  FiTruck,
  FiDollarSign,
  FiPieChart,
  FiUserCheck,
  FiBell,
  FiSettings,
  FiUser,
  FiChevronDown,
  FiChevronRight,
  FiX,
  FiArrowUpRight,
  FiArrowDownRight,
  FiActivity,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { sidebarCollapsed, settings, products, notifications } = useApp();
  const location = useLocation();

  // Submenu toggle states
  const [productsOpen, setProductsOpen] = useState(
    location.pathname.startsWith('/products') || location.pathname === '/categories'
  );
  const [salesOpen, setSalesOpen] = useState(
    location.pathname.startsWith('/sales')
  );
  const [purchasesOpen, setPurchasesOpen] = useState(
    location.pathname.startsWith('/purchases')
  );
  const [inventoryOpen, setInventoryOpen] = useState(
    location.pathname.startsWith('/inventory')
  );
  const [financeOpen, setFinanceOpen] = useState(
    location.pathname.startsWith('/finance')
  );
  const [reportsOpen, setReportsOpen] = useState(
    location.pathname.startsWith('/reports')
  );
  const [mgmtOpen, setMgmtOpen] = useState(
    location.pathname.startsWith('/employees') || location.pathname === '/activity-logs'
  );

  const lowStockCount = products.filter((p) => p.status === 'low-stock' || p.status === 'out-of-stock').length;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors duration-150 relative ${
      isActive
        ? 'bg-blue-600 text-white shadow-xs'
        : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
    }`;

  const subNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${
      isActive
        ? 'text-white bg-blue-600/80 font-semibold'
        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1E293B] text-slate-200 border-r border-slate-700/80 select-none">
      {/* Brand / Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-700/80 shrink-0">
        <NavLink to="/dashboard" className="flex items-center gap-3 overflow-hidden" onClick={onCloseMobile}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500 text-white shadow-xs font-black text-lg">
            <FiShoppingCart className="text-xl" />
          </div>
          {(!sidebarCollapsed || mobileOpen) && (
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-white leading-tight truncate">
                GROCER <span className="text-blue-400 font-extrabold">PRO</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate">
                Retail & POS ERP
              </span>
            </div>
          )}
        </NavLink>

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <FiX className="text-xl" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {/* MAIN SECTION */}
        <div>
          {(!sidebarCollapsed || mobileOpen) && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Main Operations
            </p>
          )}
          <nav className="space-y-1">
            <NavLink to="/dashboard" className={navLinkClass} onClick={onCloseMobile} title="Dashboard">
              <FiGrid className="text-base shrink-0" />
              {(!sidebarCollapsed || mobileOpen) && <span>Dashboard</span>}
            </NavLink>

            <NavLink
              to="/pos"
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`
              }
              onClick={onCloseMobile}
              title="POS / New Sale"
            >
              <FiShoppingCart className="text-base shrink-0 text-blue-400" />
              {(!sidebarCollapsed || mobileOpen) && (
                <div className="flex items-center justify-between w-full">
                  <span>POS / Sales</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-bold uppercase">
                    Live
                  </span>
                </div>
              )}
            </NavLink>

            {/* Products Submenu */}
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setProductsOpen(!productsOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiBox className="text-base text-slate-400" />
                    <span>Catalogue</span>
                  </div>
                  {productsOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>
                {productsOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 my-1">
                    <NavLink to="/products" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>All Products</span>
                    </NavLink>
                    <NavLink to="/products/brands" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Brands</span>
                    </NavLink>
                    <NavLink to="/products/units" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Units (UOM)</span>
                    </NavLink>
                    <NavLink to="/products/barcodes" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Barcode Generator</span>
                    </NavLink>
                    <NavLink to="/categories" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Categories</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/products" className={navLinkClass} title="Products">
                <FiBox className="text-base shrink-0" />
              </NavLink>
            )}

            {/* Inventory Submenu */}
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setInventoryOpen(!inventoryOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiLayers className="text-base text-slate-400" />
                    <span>Inventory</span>
                  </div>
                  {inventoryOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>
                {inventoryOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 my-1">
                    <NavLink to="/inventory" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Stock Control</span>
                    </NavLink>
                    <NavLink to="/inventory/adjustments" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Stock Auditing</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/inventory" className={navLinkClass} title="Inventory">
                <FiLayers className="text-base shrink-0" />
              </NavLink>
            )}

            {/* Sales Submenu */}
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setSalesOpen(!salesOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiTrendingUp className="text-base text-slate-400" />
                    <span>Sales & Returns</span>
                  </div>
                  {salesOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>
                {salesOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 my-1">
                    <NavLink to="/sales" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Sales Invoices</span>
                    </NavLink>
                    <NavLink to="/sales/returns" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Sales Returns</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/sales" className={navLinkClass} title="Sales">
                <FiTrendingUp className="text-base shrink-0" />
              </NavLink>
            )}

            {/* Purchases Submenu */}
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setPurchasesOpen(!purchasesOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiShoppingBag className="text-base text-slate-400" />
                    <span>Purchases</span>
                  </div>
                  {purchasesOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>
                {purchasesOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 my-1">
                    <NavLink to="/purchases" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Vendor Invoices</span>
                    </NavLink>
                    <NavLink to="/purchases/returns" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Vendor Returns</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/purchases" className={navLinkClass} title="Purchases">
                <FiShoppingBag className="text-base shrink-0" />
              </NavLink>
            )}

            <NavLink to="/customers" className={navLinkClass} onClick={onCloseMobile} title="Customers">
              <FiUsers className="text-base shrink-0" />
              {(!sidebarCollapsed || mobileOpen) && <span>Customers CRM</span>}
            </NavLink>

            <NavLink to="/suppliers" className={navLinkClass} onClick={onCloseMobile} title="Suppliers">
              <FiTruck className="text-base shrink-0" />
              {(!sidebarCollapsed || mobileOpen) && <span>Suppliers</span>}
            </NavLink>
          </nav>
        </div>

        {/* FINANCE SECTION */}
        <div>
          {(!sidebarCollapsed || mobileOpen) && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Finance & Ledger
            </p>
          )}
          <nav className="space-y-1">
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setFinanceOpen(!financeOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiDollarSign className="text-base text-slate-400" />
                    <span>Finance</span>
                  </div>
                  {financeOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>

                {financeOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 mt-1">
                    <NavLink to="/finance/income" className={subNavLinkClass} onClick={onCloseMobile}>
                      <FiArrowUpRight className="text-emerald-400" />
                      <span>Income / Inflows</span>
                    </NavLink>
                    <NavLink to="/finance/expenses" className={subNavLinkClass} onClick={onCloseMobile}>
                      <FiArrowDownRight className="text-rose-400" />
                      <span>Expenses / Outflows</span>
                    </NavLink>
                    <NavLink to="/finance/transactions" className={subNavLinkClass} onClick={onCloseMobile}>
                      <FiActivity className="text-blue-400" />
                      <span>All Transactions</span>
                    </NavLink>
                    <NavLink to="/finance/reports" className={subNavLinkClass} onClick={onCloseMobile}>
                      <FiPieChart className="text-purple-400" />
                      <span>Financial Reports</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/finance/reports" className={navLinkClass} title="Finance">
                <FiDollarSign className="text-base shrink-0" />
              </NavLink>
            )}
          </nav>
        </div>

        {/* REPORTS SECTION */}
        <div>
          {(!sidebarCollapsed || mobileOpen) && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Analytics & Reports
            </p>
          )}
          <nav className="space-y-1">
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setReportsOpen(!reportsOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiPieChart className="text-base text-slate-400" />
                    <span>Reports</span>
                  </div>
                  {reportsOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>

                {reportsOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 mt-1">
                    <NavLink to="/reports/sales" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Sales Reports</span>
                    </NavLink>
                    <NavLink to="/reports/products" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Product Performance</span>
                    </NavLink>
                    <NavLink to="/reports/inventory" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Inventory Audit</span>
                    </NavLink>
                    <NavLink to="/reports/customers" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Customer Analytics</span>
                    </NavLink>
                    <NavLink to="/reports/suppliers" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Supplier Payables</span>
                    </NavLink>
                    <NavLink to="/reports/profit-loss" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span className="text-blue-400 font-bold">Profit & Loss (P&L)</span>
                    </NavLink>
                    <NavLink to="/reports/daily-summary" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span className="text-emerald-400 font-semibold">Daily Z-Report</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/reports/sales" className={navLinkClass} title="Reports">
                <FiPieChart className="text-base shrink-0" />
              </NavLink>
            )}
          </nav>
        </div>

        {/* MANAGEMENT & SYSTEM */}
        <div>
          {(!sidebarCollapsed || mobileOpen) && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Administration
            </p>
          )}
          <nav className="space-y-1">
            {(!sidebarCollapsed || mobileOpen) ? (
              <>
                <button
                  type="button"
                  onClick={() => setMgmtOpen(!mgmtOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FiUserCheck className="text-base text-slate-400" />
                    <span>Staff & Security</span>
                  </div>
                  {mgmtOpen ? <FiChevronDown className="text-xs" /> : <FiChevronRight className="text-xs" />}
                </button>
                {mgmtOpen && (
                  <div className="pl-6 pr-2 space-y-1 border-l border-slate-700/80 ml-4 my-1">
                    <NavLink to="/employees" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Employees</span>
                    </NavLink>
                    <NavLink to="/employees/roles" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Roles & Permissions</span>
                    </NavLink>
                    <NavLink to="/activity-logs" className={subNavLinkClass} onClick={onCloseMobile}>
                      <span>Audit Logs</span>
                    </NavLink>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/employees" className={navLinkClass} title="Staff">
                <FiUserCheck className="text-base shrink-0" />
              </NavLink>
            )}

            <NavLink to="/notifications" className={navLinkClass} onClick={onCloseMobile} title="Notifications">
              <FiBell className="text-base shrink-0" />
              {(!sidebarCollapsed || mobileOpen) && (
                <div className="flex items-center justify-between w-full">
                  <span>Notifications</span>
                  {unreadNotifCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                      {unreadNotifCount}
                    </span>
                  )}
                </div>
              )}
            </NavLink>

            <NavLink to="/profile" className={navLinkClass} onClick={onCloseMobile} title="Profile">
              <FiUser className="text-base shrink-0" />
              {(!sidebarCollapsed || mobileOpen) && <span>My Profile</span>}
            </NavLink>

            <NavLink to="/settings" className={navLinkClass} onClick={onCloseMobile} title="Settings">
              <FiSettings className="text-base shrink-0" />
              {(!sidebarCollapsed || mobileOpen) && <span>Settings & Themes</span>}
            </NavLink>
          </nav>
        </div>
      </div>

      {/* Footer Store Info */}
      {(!sidebarCollapsed || mobileOpen) && (
        <div className="p-3 border-t border-slate-700/80 bg-[#1E293B]">
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-medium text-slate-300">Terminal 01</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">v4.8</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 h-screen z-30 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-slate-900 shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
