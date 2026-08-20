import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiDollarSign,
  FiShoppingBag,
  FiTrendingUp,
  FiArrowDownRight,
  FiBox,
  FiAlertTriangle,
  FiUsers,
  FiArrowUpRight,
  FiShoppingCart,
  FiCheckCircle,
  FiPlus,
  FiEye,
  FiRefreshCw,
  FiActivity,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';

export const DashboardPage: React.FC = () => {
  const {
    products,
    sales,
    purchases,
    incomes,
    expenses,
    transactions,
    customers,
    settings,
    quickRestock,
    setActiveSaleReceipt,
  } = useApp();

  const navigate = useNavigate();
  const [salesPeriod, setSalesPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  // Calculations
  const totalSalesRevenue = sales.reduce((acc, s) => acc + (s.status === 'completed' ? s.grandTotal : 0), 0);
  const totalPurchasesCost = purchases.reduce((acc, p) => acc + p.totalAmount, 0);
  const totalIncomeOther = incomes.reduce((acc, i) => acc + i.amount, 0);
  const totalOperatingExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  const totalRevenueAll = totalSalesRevenue + totalIncomeOther;
  const totalExpensesAll = totalPurchasesCost + totalOperatingExpenses;
  const netProfit = totalRevenueAll - totalExpensesAll;

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter((s) => s.date.startsWith(today) && s.status === 'completed');
  const todaySalesTotal = todaySales.reduce((acc, s) => acc + s.grandTotal, 0);

  const todayPurchases = purchases.filter((p) => p.date.startsWith(today));
  const todayPurchasesTotal = todayPurchases.reduce((acc, p) => acc + p.totalAmount, 0);

  const lowStockProducts = products.filter((p) => p.status === 'low-stock' || p.status === 'out-of-stock');

  // Chart datasets
  const monthlySalesData = [
    { period: 'Sep', sales: 420000, purchases: 310000, profit: 110000 },
    { period: 'Oct', sales: 480000, purchases: 340000, profit: 140000 },
    { period: 'Nov', sales: 530000, purchases: 370000, profit: 160000 },
    { period: 'Dec', sales: 610000, purchases: 420000, profit: 190000 },
    { period: 'Jan', sales: 580000, purchases: 390000, profit: 190000 },
    { period: 'Feb', sales: totalSalesRevenue > 0 ? totalSalesRevenue * 1.8 : 640000, purchases: totalPurchasesCost > 0 ? totalPurchasesCost * 1.5 : 430000, profit: 210000 },
  ];

  const weeklySalesData = [
    { period: 'Mon', sales: 52000, purchases: 38000, profit: 14000 },
    { period: 'Tue', sales: 64000, purchases: 45000, profit: 19000 },
    { period: 'Wed', sales: 78000, purchases: 51000, profit: 27000 },
    { period: 'Thu', sales: 85000, purchases: 49000, profit: 36000 },
    { period: 'Fri', sales: 115000, purchases: 72000, profit: 43000 },
    { period: 'Sat', sales: 142000, purchases: 95000, profit: 47000 },
    { period: 'Sun', sales: 128000, purchases: 84000, profit: 44000 },
  ];

  const dailySalesData = [
    { period: '08 AM', sales: 8500, purchases: 0, profit: 2200 },
    { period: '10 AM', sales: 18500, purchases: 24000, profit: 4900 },
    { period: '12 PM', sales: 29000, purchases: 0, profit: 7800 },
    { period: '02 PM', sales: 21000, purchases: 0, profit: 5400 },
    { period: '04 PM', sales: 34000, purchases: 15000, profit: 8900 },
    { period: '06 PM', sales: 48000, purchases: 0, profit: 12400 },
    { period: '08 PM', sales: 56000, purchases: 0, profit: 15100 },
    { period: '10 PM', sales: 22000, purchases: 0, profit: 5800 },
  ];

  const yearlySalesData = [
    { period: '2023', sales: 4500000, purchases: 3400000, profit: 1100000 },
    { period: '2024', sales: 5800000, purchases: 4200000, profit: 1600000 },
    { period: '2025', sales: 7200000, purchases: 5100000, profit: 2100000 },
    { period: '2026 (YTD)', sales: 1850000, purchases: 1200000, profit: 650000 },
  ];

  const activeChartData =
    salesPeriod === 'daily'
      ? dailySalesData
      : salesPeriod === 'weekly'
      ? weeklySalesData
      : salesPeriod === 'yearly'
      ? yearlySalesData
      : monthlySalesData;

  // Top Selling Products mock calculation
  const topProducts = [
    { name: "Super Kernel Basmati Rice 5kg", category: "Grains & Rice", unitsSold: 148, revenue: 325600, profit: 51800, status: "in-stock" },
    { name: "Dalda Cooking Oil 5 Liter Can", category: "Oils & Ghee", unitsSold: 112, revenue: 311360, profit: 36960, status: "in-stock" },
    { name: "Olper's Full Cream Milk 1L", category: "Dairy & Eggs", unitsSold: 420, revenue: 117600, profit: 14700, status: "in-stock" },
    { name: "Tapal Danedar Tea 900g", category: "Beverages", unitsSold: 94, revenue: 155100, profit: 21620, status: "in-stock" },
    { name: "Surf Excel 1kg Pouch", category: "Household", unitsSold: 88, revenue: 63360, profit: 9680, status: "in-stock" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Dashboard Overview"
        subtitle={`Real-time business performance analytics for ${settings.shopName}`}
        actions={
          <>
            <Link
              to="/pos"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              <FiShoppingCart />
              <span>Launch POS</span>
            </Link>
            <Link
              to="/products"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              <FiPlus />
              <span>Add Product</span>
            </Link>
          </>
        }
      />

      {/* 8 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Sales"
          value={`${settings.currencySymbol} ${todaySalesTotal.toLocaleString()}`}
          icon={<FiShoppingCart className="text-xl" />}
          color="blue"
          trend={{ value: '14.2%', isPositive: true, label: 'vs yesterday' }}
          onClick={() => navigate('/sales')}
        />

        <StatCard
          title="Today's Purchases"
          value={`${settings.currencySymbol} ${todayPurchasesTotal.toLocaleString()}`}
          icon={<FiShoppingBag className="text-xl" />}
          color="purple"
          trend={{ value: '5.8%', isPositive: false, label: 'vs yesterday' }}
          onClick={() => navigate('/purchases')}
        />

        <StatCard
          title="Total Revenue"
          value={`${settings.currencySymbol} ${totalRevenueAll.toLocaleString()}`}
          icon={<FiTrendingUp className="text-xl" />}
          color="emerald"
          trend={{ value: '18.4%', isPositive: true, label: 'vs last month' }}
          onClick={() => navigate('/finance/reports')}
        />

        <StatCard
          title="Total Expenses"
          value={`${settings.currencySymbol} ${totalExpensesAll.toLocaleString()}`}
          icon={<FiArrowDownRight className="text-xl" />}
          color="rose"
          trend={{ value: '3.1%', isPositive: false, label: 'vs last month' }}
          onClick={() => navigate('/finance/expenses')}
        />

        <StatCard
          title="Net Profit"
          value={`${settings.currencySymbol} ${netProfit.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="emerald"
          trend={{ value: '22.6%', isPositive: true, label: 'Profit Margin: 24.5%' }}
          onClick={() => navigate('/reports/profit-loss')}
        />

        <StatCard
          title="Total Products"
          value={products.length}
          icon={<FiBox className="text-xl" />}
          color="blue"
          subtitle={`${products.filter(p => p.status === 'in-stock').length} Active In Stock`}
          onClick={() => navigate('/products')}
        />

        <StatCard
          title="Low Stock Alerts"
          value={lowStockProducts.length}
          icon={<FiAlertTriangle className="text-xl" />}
          color={lowStockProducts.length > 0 ? 'amber' : 'slate'}
          subtitle={`${products.filter(p => p.status === 'out-of-stock').length} completely out of stock`}
          onClick={() => navigate('/inventory')}
        />

        <StatCard
          title="Total Customers"
          value={customers.length}
          icon={<FiUsers className="text-xl" />}
          color="slate"
          trend={{ value: '+4', isPositive: true, label: 'new this week' }}
          onClick={() => navigate('/customers')}
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Analytics Chart (2 cols) */}
        <div className="lg:col-span-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Sales & Revenue Analytics</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue streams and net cash collections
              </p>
            </div>
            {/* Period Selector Tabs */}
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setSalesPeriod(period)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition-colors ${
                    salesPeriod === period
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                />
                <Tooltip
                  formatter={(val: number) => [`${settings.currencySymbol} ${val.toLocaleString()}`, '']}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="sales"
                  name="Sales Revenue"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#salesGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  name="Gross Profit"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#profitGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue vs Expenses vs Profit Bar Chart (1 col) */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Revenue vs Expense</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Monthly margin distribution
            </p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySalesData.slice(-4)} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(val: number) => [`${settings.currencySymbol} ${val.toLocaleString()}`, '']}
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '10px',
                      border: 'none',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="sales" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="purchases" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">Net Profit Ratio</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">26.4% Healthy</span>
          </div>
        </div>
      </div>

      {/* Top Products & Low Stock Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Best Selling Products</h4>
            <Link to="/products" className="text-blue-600 dark:text-blue-400 text-xs font-semibold hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="px-5 py-3">Product Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-center">Stock</th>
                  <th className="px-5 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {topProducts.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 flex items-center space-x-3">
                      <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
                        {p.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900 dark:text-slate-100 line-clamp-1">{p.name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">{p.category}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {settings.currencySymbol} {(p.revenue / p.unitsSold).toFixed(0)}
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono text-slate-600 dark:text-slate-300">
                      {p.unitsSold}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                        IN STOCK
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
              <span>Low Stock Alerts</span>
              {lowStockProducts.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 dark:bg-rose-950/60 dark:text-rose-300">
                  {lowStockProducts.length} Needs Attention
                </span>
              )}
            </h4>
            <Link to="/inventory" className="text-blue-600 dark:text-blue-400 text-xs font-semibold hover:underline">
              Inventory Audit
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            {lowStockProducts.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <FiCheckCircle className="text-3xl text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-medium">All items are well stocked above threshold levels.</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-5 py-3">Product Name</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3 text-center">Current Stock</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {lowStockProducts.slice(0, 5).map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5 pr-2 font-medium text-slate-800 dark:text-slate-200">
                        <Link to={`/products/${p.id}`} className="hover:text-blue-600 line-clamp-1">
                          {p.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 font-mono text-[11px]">{p.sku}</td>
                      <td className="px-4 py-3.5 text-center font-mono font-bold text-red-600 dark:text-rose-400">
                        {p.currentStock} / {p.minStock} {p.unit}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.currentStock === 0
                              ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                              : 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                          }`}
                        >
                          {p.currentStock === 0 ? 'OUT OF STOCK' : 'LOW STOCK'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => quickRestock(p.id, 25)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-600 rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <FiRefreshCw className="text-[10px]" />
                          <span>+25 Restock</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions (2 cols) */}
        <div className="lg:col-span-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Transactions</h3>
              <p className="text-xs text-slate-500">Real-time ledger events</p>
            </div>
            <Link to="/finance/transactions" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
              Full Ledger
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold">
                  <th className="pb-2">Ref / Invoice</th>
                  <th className="pb-2">Description</th>
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Method</th>
                  <th className="pb-2 text-right">Amount</th>
                  <th className="pb-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.slice(0, 5).map((t) => {
                  const isSale = t.type === 'sale' || t.type === 'income';
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {t.reference}
                      </td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300 font-medium">
                        {t.description}
                      </td>
                      <td className="py-2.5">
                        <Badge
                          variant={
                            t.type === 'sale'
                              ? 'success'
                              : t.type === 'purchase'
                              ? 'purple'
                              : t.type === 'income'
                              ? 'info'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {t.type.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-slate-500 font-medium">{t.method}</td>
                      <td
                        className={`py-2.5 text-right font-mono font-bold ${
                          isSale ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {isSale ? '+' : '-'} {settings.currencySymbol} {t.amount.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-center">
                        {t.type === 'sale' && (
                          <button
                            type="button"
                            onClick={() => {
                              const found = sales.find((s) => s.invoiceNo === t.reference);
                              if (found) setActiveSaleReceipt(found);
                            }}
                            className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="View Receipt"
                          >
                            <FiEye />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Activity Stream (1 col) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
              <FiActivity className="text-blue-500" />
              <span>System Activity</span>
            </h4>
            <span className="text-[10px] text-emerald-600 font-bold px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 rounded">
              LIVE
            </span>
          </div>

          <div className="flex-1 p-5 space-y-4">
            {[
              {
                title: 'New sale completed',
                desc: 'Order #POS-9421 • Rs. 1,240',
                time: '2 mins ago',
                icon: <FiShoppingCart className="w-4 h-4" />,
                color: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
              },
              {
                title: 'Low stock alert',
                desc: 'Cooking Oil (1L) is below 20 units',
                time: '15 mins ago',
                icon: <FiAlertTriangle className="w-4 h-4" />,
                color: 'bg-orange-100 text-orange-600 dark:bg-amber-950 dark:text-amber-400',
              },
              {
                title: 'Supplier payment verified',
                desc: 'Paid Rs. 45,000 to Metro Dist.',
                time: '1 hour ago',
                icon: <FiShoppingBag className="w-4 h-4" />,
                color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
              },
              {
                title: 'New product added',
                desc: 'Fresh Green Peas (Frozen)',
                time: '4 hours ago',
                icon: <FiBox className="w-4 h-4" />,
                color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
              },
            ].map((act, i) => (
              <div key={i} className="flex items-start gap-3.5 text-xs">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${act.color}`}>
                  {act.icon}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800 dark:text-slate-200">{act.title}</p>
                  <p className="text-slate-400 dark:text-slate-400 text-xs mt-0.5">{act.desc}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{act.time}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center">
            <Link
              to="/notifications"
              className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 uppercase tracking-wider"
            >
              View Activity Log
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
