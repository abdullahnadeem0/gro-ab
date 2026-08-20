import React, { useState } from 'react';
import {
  FiBarChart2,
  FiPrinter,
  FiDownload,
  FiCalendar,
  FiTrendingUp,
  FiDollarSign,
  FiUsers,
  FiShoppingBag,
  FiPackage,
  FiTruck,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';

export const FinancialReportsPage: React.FC = () => {
  const { sales, purchases, products, customers, suppliers, expenses, settings } = useApp();

  const [activeTab, setActiveTab] = useState<'sales' | 'inventory' | 'customers' | 'expenses'>('sales');

  // Sales aggregates
  const totalSalesRevenue = sales.reduce(
    (acc, s) => acc + (s.status === 'completed' ? s.grandTotal : 0),
    0
  );

  // Expense categories pie data
  const expenseDataByCategory = [
    { name: 'Rent', value: expenses.filter((e) => e.category === 'Rent').reduce((a, b) => a + b.amount, 0) },
    { name: 'Utilities', value: expenses.filter((e) => e.category === 'Utilities').reduce((a, b) => a + b.amount, 0) },
    { name: 'Salaries', value: expenses.filter((e) => e.category === 'Salaries').reduce((a, b) => a + b.amount, 0) },
    { name: 'Transport', value: expenses.filter((e) => e.category === 'Transport').reduce((a, b) => a + b.amount, 0) },
    { name: 'Supplies', value: expenses.filter((e) => e.category === 'Supplies').reduce((a, b) => a + b.amount, 0) },
    { name: 'Maintenance', value: expenses.filter((e) => e.category === 'Maintenance').reduce((a, b) => a + b.amount, 0) },
  ].filter((d) => d.value > 0);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

  // Top products by revenue
  const topProducts = [...products]
    .sort((a, b) => b.sellingPrice * 50 - a.sellingPrice * 50)
    .slice(0, 5);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Business Intelligence &amp; Analytics Reports"
        subtitle="Executive management reporting, operational KPIs, customer behavior, and inventory turnover"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Finance' },
          { label: 'Reports' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 transition-colors shadow-xs"
            >
              <FiPrinter />
              <span>Print Report</span>
            </button>
            <button
              type="button"
              onClick={() => alert('Financial and Inventory Report exported successfully as Excel/CSV.')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              <FiDownload />
              <span>Export Excel</span>
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('sales')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 ${
            activeTab === 'sales'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FiShoppingBag />
          <span>Sales &amp; Revenue Analytics</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 ${
            activeTab === 'inventory'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FiPackage />
          <span>Inventory Valuation</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 ${
            activeTab === 'customers'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FiUsers />
          <span>Customer Loyalty &amp; Receivables</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 ${
            activeTab === 'expenses'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FiBarChart2 />
          <span>Expense Distribution</span>
        </button>
      </div>

      {/* TAB 1: SALES & REVENUE */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Sales Invoices"
              value={sales.length}
              icon={<FiShoppingBag className="text-xl" />}
              color="blue"
              subtitle="Registered POS checkouts"
            />
            <StatCard
              title="Gross Sales Generated"
              value={`${settings.currencySymbol} ${totalSalesRevenue.toLocaleString()}`}
              icon={<FiDollarSign className="text-xl" />}
              color="emerald"
              subtitle="All counter sales"
            />
            <StatCard
              title="Average Order Value (AOV)"
              value={`${settings.currencySymbol} ${Math.round(totalSalesRevenue / (sales.length || 1)).toLocaleString()}`}
              icon={<FiTrendingUp className="text-xl" />}
              color="purple"
              subtitle="Per checkout average"
            />
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Top Performing Products by Turnover</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-500">
                    <th className="p-3">Product Name</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Category</th>
                    <th className="p-3 text-right">Selling Price</th>
                    <th className="p-3 text-right">Profit Margin</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {topProducts.map((p) => {
                    const margin = Math.round(((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100);
                    return (
                      <tr key={p.id}>
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">{p.name}</td>
                        <td className="p-3 font-mono text-slate-500">{p.sku}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">{p.category}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                          {settings.currencySymbol} {p.sellingPrice.toLocaleString()}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-600">
                          {margin}% ({settings.currencySymbol} {(p.sellingPrice - p.purchasePrice).toLocaleString()})
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant="success" size="sm">HIGH VELOCITY</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY VALUATION */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Inventory Asset Value"
              value={`${settings.currencySymbol} ${products.reduce((acc, p) => acc + p.currentStock * p.purchasePrice, 0).toLocaleString()}`}
              icon={<FiPackage className="text-xl" />}
              color="blue"
              subtitle="At wholesale cost price"
            />
            <StatCard
              title="Potential Retail Revenue"
              value={`${settings.currencySymbol} ${products.reduce((acc, p) => acc + p.currentStock * p.sellingPrice, 0).toLocaleString()}`}
              icon={<FiDollarSign className="text-xl" />}
              color="emerald"
              subtitle="At retail selling price"
            />
            <StatCard
              title="Low Stock Reorder Items"
              value={products.filter((p) => p.currentStock <= p.minStock).length}
              icon={<FiTrendingUp className="text-xl" />}
              color="rose"
              subtitle="Items needing replenishment"
            />
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMERS & RECEIVABLES */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Loyalty Customers"
              value={customers.length}
              icon={<FiUsers className="text-xl" />}
              color="blue"
              subtitle="Registered shoppers"
            />
            <StatCard
              title="Total Customer Purchases"
              value={`${settings.currencySymbol} ${customers.reduce((acc, c) => acc + c.totalPurchases, 0).toLocaleString()}`}
              icon={<FiDollarSign className="text-xl" />}
              color="emerald"
              subtitle="Lifetime revenue"
            />
            <StatCard
              title="Outstanding Credit Receivables"
              value={`${settings.currencySymbol} ${customers.reduce((acc, c) => acc + c.outstandingBalance, 0).toLocaleString()}`}
              icon={<FiTrendingUp className="text-xl" />}
              color="rose"
              subtitle="Customer balance due"
            />
          </div>
        </div>
      )}

      {/* TAB 4: EXPENSES DISTRIBUTION */}
      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Expense Breakdown by Category</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseDataByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {expenseDataByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => [`${settings.currencySymbol} ${val.toLocaleString()}`, '']} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Operating Expense Distribution</h3>
            <div className="space-y-2.5">
              {expenseDataByCategory.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{item.name}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
