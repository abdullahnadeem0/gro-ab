import React, { useState } from 'react';
import {
  FiUsers,
  FiDollarSign,
  FiShoppingBag,
  FiPrinter,
  FiDownloadCloud,
  FiSearch,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';

export const CustomerReportsPage: React.FC = () => {
  const { customers, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const totalOutstandingReceivables = customers.reduce(
    (sum, c) => sum + (c.outstandingBalance || 0),
    0
  );
  const totalCustomerPurchases = customers.reduce(
    (sum, c) => sum + (c.totalPurchases || 0),
    0
  );

  const handlePrint = () => {
    window.print();
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Customer CRM &amp; Credit Receivables Report"
          subtitle="Analyze client lifetime value, credit limits, and purchase volumes"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Reports' },
            { label: 'Customer Reports' },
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Registered Accounts"
          value={customers.length}
          icon={<FiUsers />}
          change="+8 this month"
          isPositive={true}
          comparisonText="active client base"
        />
        <StatCard
          title="Total Customer Lifetime Purchases"
          value={`${settings.currencySymbol} ${totalCustomerPurchases.toLocaleString()}`}
          icon={<FiShoppingBag />}
          change="Cumulative"
          isPositive={true}
          comparisonText="all-time grocery spend"
        />
        <StatCard
          title="Total Outstanding Credit (Khata)"
          value={`${settings.currencySymbol} ${totalOutstandingReceivables.toLocaleString()}`}
          icon={<FiDollarSign />}
          change="Receivables"
          isPositive={false}
          comparisonText="unsettled store credit"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customer report..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Contact Phone</th>
                <th className="py-3.5 px-4">City / Area</th>
                <th className="py-3.5 px-4 text-right">Total Purchases</th>
                <th className="py-3.5 px-4 text-right">Amount Paid</th>
                <th className="py-3.5 px-4 text-right">Outstanding Credit</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {c.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">
                    {c.phone}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {c.address || 'Lahore'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {(c.totalPurchases || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                    {settings.currencySymbol} {(c.totalPaid || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                    {settings.currencySymbol} {(c.outstandingBalance || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        (c.outstandingBalance || 0) > 0
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {(c.outstandingBalance || 0) > 0 ? 'Due Credit' : 'Clear'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
