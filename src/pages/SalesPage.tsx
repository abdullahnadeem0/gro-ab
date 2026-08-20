import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiTrendingUp,
  FiSearch,
  FiPrinter,
  FiEye,
  FiRefreshCw,
  FiShoppingCart,
  FiDollarSign,
  FiCheckCircle,
  FiXCircle,
  FiFileText,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { Pagination } from '../components/common/Pagination';

export const SalesPage: React.FC = () => {
  const { sales, customers, settings, setActiveSaleReceipt } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [customerFilter, setCustomerFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // KPIs
  const totalSalesRevenue = sales.reduce(
    (acc, s) => acc + (s.status === 'completed' ? s.grandTotal : 0),
    0
  );
  const completedCount = sales.filter((s) => s.status === 'completed').length;
  const avgSaleValue =
    completedCount > 0 ? Math.round(totalSalesRevenue / completedCount) : 0;

  const filteredSales = sales.filter((s) => {
    const matchSearch =
      s.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.customerPhone.includes(searchQuery);

    const matchCust = customerFilter === 'all' || s.customerId === customerFilter;
    const matchPay = paymentFilter === 'all' || s.paymentMethod === paymentFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;

    return matchSearch && matchCust && matchPay && matchStatus;
  });

  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Sales Invoices &amp; Orders"
        subtitle="Manage POS transaction history, customer invoices, and payment receipts"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Sales' }]}
        actions={
          <Link
            to="/pos"
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiShoppingCart />
            <span>Open POS Terminal</span>
          </Link>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Gross Sales"
          value={`${settings.currencySymbol} ${totalSalesRevenue.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="emerald"
          subtitle="All completed retail orders"
        />

        <StatCard
          title="Total Orders"
          value={sales.length}
          icon={<FiFileText className="text-xl" />}
          color="blue"
          subtitle={`${completedCount} successfully paid`}
        />

        <StatCard
          title="Average Ticket Size"
          value={`${settings.currencySymbol} ${avgSaleValue.toLocaleString()}`}
          icon={<FiTrendingUp className="text-xl" />}
          color="purple"
          subtitle="Per invoice average"
        />

        <StatCard
          title="Active Register"
          value="Terminal 1"
          icon={<FiCheckCircle className="text-xl" />}
          color="emerald"
          subtitle="Muhammad Shahid (Owner)"
        />
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search invoice #, customer..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>

        {/* Customer filter */}
        <select
          value={customerFilter}
          onChange={(e) => {
            setCustomerFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Customers</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Payment filter */}
        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Payment Methods</option>
          <option value="cash">Cash</option>
          <option value="card">Debit / Credit Card</option>
          <option value="bank_transfer">Bank Transfer / Raast</option>
          <option value="other">Other</option>
        </select>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="refunded">Refunded</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Sales Invoices Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4 text-center">Items</th>
                <th className="py-3.5 px-4 text-right">Total Amount</th>
                <th className="py-3.5 px-4 text-center">Payment</th>
                <th className="py-3.5 px-4">Date &amp; Time</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <FiFileText className="text-4xl mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-semibold">No sales invoices found</p>
                  </td>
                </tr>
              ) : (
                paginatedSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {s.invoiceNo}
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{s.customerName}</p>
                      <p className="text-[10px] text-slate-400">{s.customerPhone}</p>
                    </td>

                    <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {s.items.reduce((acc, i) => acc + i.quantity, 0)} pcs
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      {settings.currencySymbol} {s.grandTotal.toLocaleString()}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold uppercase text-[10px]">
                        {s.paymentMethod}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {s.date}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <Badge variant={s.status === 'completed' ? 'success' : 'danger'}>
                        {s.status.toUpperCase()}
                      </Badge>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveSaleReceipt(s)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 hover:bg-blue-600 hover:text-white rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <FiPrinter className="text-xs" />
                          <span>Receipt</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredSales.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
};
