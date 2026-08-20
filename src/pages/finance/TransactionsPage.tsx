import React, { useState } from 'react';
import {
  FiActivity,
  FiSearch,
  FiArrowUpRight,
  FiArrowDownRight,
  FiDollarSign,
  FiFilter,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Pagination } from '../../components/common/Pagination';

export const TransactionsPage: React.FC = () => {
  const { transactions, settings } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const totalInflows = transactions
    .filter((t) => t.type === 'sale' || t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalOutflows = transactions
    .filter((t) => t.type === 'purchase' || t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const filteredTransactions = transactions.filter((t) => {
    const matchSearch =
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = typeFilter === 'all' || t.type === typeFilter;
    const matchMethod = methodFilter === 'all' || t.method.toLowerCase().includes(methodFilter.toLowerCase());
    return matchSearch && matchType && matchMethod;
  });

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="General Ledger &amp; Transactions"
        subtitle="Unified double-entry audit trail across retail sales, wholesale purchases, and expenses"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Finance', link: '/finance/reports' },
          { label: 'Transactions' },
        ]}
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Cash Inflow"
          value={`${settings.currencySymbol} ${totalInflows.toLocaleString()}`}
          icon={<FiArrowUpRight className="text-xl" />}
          color="emerald"
          subtitle="Sales &amp; auxiliary income"
        />

        <StatCard
          title="Total Cash Outflow"
          value={`${settings.currencySymbol} ${totalOutflows.toLocaleString()}`}
          icon={<FiArrowDownRight className="text-xl" />}
          color="rose"
          subtitle="Procurements &amp; overheads"
        />

        <StatCard
          title="Net Cash Position"
          value={`${settings.currencySymbol} ${(totalInflows - totalOutflows).toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="blue"
          subtitle="Liquid ledger balance"
        />
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search txn ID, reference, description..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Transaction Types</option>
          <option value="sale">Retail Sales (Inflow)</option>
          <option value="income">Auxiliary Income (Inflow)</option>
          <option value="purchase">Supplier Purchase (Outflow)</option>
          <option value="expense">Operating Expense (Outflow)</option>
          <option value="refund">Customer Refund</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) => {
            setMethodFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Payment Channels</option>
          <option value="cash">Cash Drawer</option>
          <option value="card">Card Payment</option>
          <option value="bank">Bank / Raast</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Txn ID</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Reference</th>
                <th className="py-3.5 px-4">Description</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4 text-center">Method</th>
                <th className="py-3.5 px-4">Date &amp; Time</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedTransactions.map((t) => {
                const isInflow = t.type === 'sale' || t.type === 'income';

                return (
                  <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                      {t.id}
                    </td>

                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          t.type === 'sale'
                            ? 'success'
                            : t.type === 'income'
                            ? 'info'
                            : t.type === 'purchase'
                            ? 'purple'
                            : t.type === 'expense'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {t.type.toUpperCase()}
                      </Badge>
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white">
                      {t.reference}
                    </td>

                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">
                      {t.description}
                    </td>

                    <td
                      className={`py-3 px-4 text-right font-mono font-bold ${
                        isInflow
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isInflow ? '+' : '-'} {settings.currencySymbol} {t.amount.toLocaleString()}
                    </td>

                    <td className="py-3 px-4 text-center text-slate-500 font-medium">
                      {t.method}
                    </td>

                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{t.date}</td>

                    <td className="py-3 px-4 text-center">
                      <Badge variant="success" size="sm">
                        {t.status.toUpperCase()}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredTransactions.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
};
