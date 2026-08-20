import React, { useState } from 'react';
import {
  FiTrendingUp,
  FiDollarSign,
  FiShoppingBag,
  FiCreditCard,
  FiDownloadCloud,
  FiPrinter,
  FiCalendar,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const SalesReportsPage: React.FC = () => {
  const { sales, settings } = useApp();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
  const totalInvoices = sales.length;
  const avgTicket = totalInvoices > 0 ? Math.round(totalSalesRevenue / totalInvoices) : 0;

  // Chart data
  const revenueTrendData = [
    { name: 'Mon', revenue: 42000, orders: 38 },
    { name: 'Tue', revenue: 58000, orders: 49 },
    { name: 'Wed', revenue: 49000, orders: 42 },
    { name: 'Thu', revenue: 65000, orders: 55 },
    { name: 'Fri', revenue: 84000, orders: 74 },
    { name: 'Sat', revenue: 112000, orders: 96 },
    { name: 'Sun', revenue: 98000, orders: 85 },
  ];

  const paymentBreakdown = [
    { name: 'Cash', value: 245000, color: '#2563eb' },
    { name: 'Debit/Credit Card', value: 168000, color: '#10b981' },
    { name: 'Easypaisa / JazzCash', value: 65000, color: '#f59e0b' },
    { name: 'Bank Transfer', value: 30000, color: '#8b5cf6' },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Sales & Revenue Analytics Report"
          subtitle="Comprehensive commercial breakdown of turnover, ticket size, and payment modes"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Reports' },
            { label: 'Sales Reports' },
          ]}
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl shadow-xs hover:bg-slate-50"
              >
                <FiPrinter />
                <span>Print Report</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                <FiDownloadCloud />
                <span>Export CSV</span>
              </button>
            </div>
          }
        />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Gross Revenue"
          value={`${settings.currencySymbol} ${totalSalesRevenue.toLocaleString()}`}
          icon={<FiDollarSign />}
          change="+18.4%"
          isPositive={true}
          comparisonText="vs previous cycle"
        />
        <StatCard
          title="Total Completed Orders"
          value={totalInvoices}
          icon={<FiShoppingBag />}
          change="+12.2%"
          isPositive={true}
          comparisonText="vs previous cycle"
        />
        <StatCard
          title="Average Basket Size"
          value={`${settings.currencySymbol} ${avgTicket.toLocaleString()}`}
          icon={<FiTrendingUp />}
          change="+5.1%"
          isPositive={true}
          comparisonText="average customer spend"
        />
        <StatCard
          title="Card & Digital Share"
          value="48.5%"
          icon={<FiCreditCard />}
          change="+8.3%"
          isPositive={true}
          comparisonText="non-cash adoption"
        />
      </div>

      {/* Main Revenue Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Sales Revenue & Traffic Trend</h3>
            <p className="text-xs text-slate-500">Weekly sales pattern by day</p>
          </div>
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(['daily', 'weekly', 'monthly'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  period === p
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrendData}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#2563eb"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#salesGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Modes & Hourly Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Payment Method Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Breakdown by cash, cards, and mobile wallets</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {paymentBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            {paymentBreakdown.map((pm) => (
              <div key={pm.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pm.color }} />
                <span className="text-slate-600 dark:text-slate-400">{pm.name}:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {settings.currencySymbol} {pm.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Invoices Ledger */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Recent Invoices</h3>
            <p className="text-xs text-slate-500 mb-4">Latest retail POS checkouts</p>
            <div className="space-y-2.5">
              {sales.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-blue-600 dark:text-blue-400">{s.invoiceNo}</p>
                    <p className="text-slate-600 dark:text-slate-300 font-medium">{s.customerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-slate-900 dark:text-white">
                      {settings.currencySymbol} {s.grandTotal.toLocaleString()}
                    </p>
                    <span className="text-[10px] text-slate-400 uppercase">{s.paymentMethod}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
