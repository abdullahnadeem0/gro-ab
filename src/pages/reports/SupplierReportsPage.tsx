import React, { useState } from 'react';
import {
  FiTruck,
  FiDollarSign,
  FiShoppingBag,
  FiPrinter,
  FiDownloadCloud,
  FiSearch,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';

export const SupplierReportsPage: React.FC = () => {
  const { suppliers, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const totalProcurement = suppliers.reduce((sum, s) => sum + (s.totalPurchases || 0), 0);
  const totalPayablesDue = suppliers.reduce((sum, s) => sum + (s.amountDue || 0), 0);
  const totalPaidToVendors = suppliers.reduce((sum, s) => sum + (s.amountPaid || 0), 0);

  const handlePrint = () => {
    window.print();
  };

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Supplier Procurement &amp; Accounts Payable Report"
          subtitle="Vendor ordering volume, historical invoices, and outstanding accounts payables"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Reports' },
            { label: 'Supplier Reports' },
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
          title="Total Procurement Volume"
          value={`${settings.currencySymbol} ${totalProcurement.toLocaleString()}`}
          icon={<FiShoppingBag />}
          change="All-time"
          isPositive={true}
          comparisonText="cumulative purchases"
        />
        <StatCard
          title="Total Disbursed to Vendors"
          value={`${settings.currencySymbol} ${totalPaidToVendors.toLocaleString()}`}
          icon={<FiDollarSign />}
          change="Paid Out"
          isPositive={true}
          comparisonText="settled invoices"
        />
        <StatCard
          title="Total Accounts Payable (Due)"
          value={`${settings.currencySymbol} ${totalPayablesDue.toLocaleString()}`}
          icon={<FiTruck />}
          change="Payables"
          isPositive={false}
          comparisonText="pending vendor obligations"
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
              placeholder="Search supplier report..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Supplier / Contact</th>
                <th className="py-3.5 px-4">Company Name</th>
                <th className="py-3.5 px-4 text-right">Total Purchases</th>
                <th className="py-3.5 px-4 text-right">Amount Paid</th>
                <th className="py-3.5 px-4 text-right">Pending Due</th>
                <th className="py-3.5 px-4 text-center">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSuppliers.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {s.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">
                    {s.company}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {(s.totalPurchases || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                    {settings.currencySymbol} {(s.amountPaid || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                    {settings.currencySymbol} {(s.amountDue || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        (s.amountDue || 0) > 0
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {(s.amountDue || 0) > 0 ? 'Balance Pending' : 'Paid in Full'}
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
