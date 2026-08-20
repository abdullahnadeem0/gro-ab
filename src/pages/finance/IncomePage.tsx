import React, { useState } from 'react';
import {
  FiArrowUpRight,
  FiPlus,
  FiSearch,
  FiDollarSign,
  FiTrendingUp,
  FiCalendar,
  FiCheckCircle,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { Income } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';

export const IncomePage: React.FC = () => {
  const { incomes, settings, addIncome } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Add Income Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [source, setSource] = useState('Home Delivery Service Surcharge');
  const [category, setCategory] = useState('Services');
  const [amount, setAmount] = useState<number>(2500);
  const [method, setMethod] = useState<'cash' | 'bank_transfer' | 'card' | 'other'>('cash');
  const [description, setDescription] = useState('Weekly home deliveries service charge');

  const totalIncomeSum = incomes.reduce((acc, i) => acc + i.amount, 0);

  const filteredIncomes = incomes.filter(
    (i) =>
      i.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedIncomes = filteredIncomes.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleCreateIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source.trim() || amount <= 0) {
      alert('Please provide income source and valid amount.');
      return;
    }

    addIncome({
      source,
      category,
      amount,
      paymentMethod: method,
      description,
      status: 'received',
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Other Income &amp; Inflows"
        subtitle="Manage auxiliary retail revenues, delivery fees, scrap sales, and rental inflows"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Finance', link: '/finance/reports' },
          { label: 'Income' },
        ]}
        actions={
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Record New Income</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Auxiliary Income"
          value={`${settings.currencySymbol} ${totalIncomeSum.toLocaleString()}`}
          icon={<FiArrowUpRight className="text-xl" />}
          color="emerald"
          subtitle="Non-retail store revenues"
        />

        <StatCard
          title="Active Revenue Streams"
          value="4 Channels"
          icon={<FiTrendingUp className="text-xl" />}
          color="blue"
          subtitle="Delivery fees, scrap, commissions"
        />

        <StatCard
          title="Cash Settlement"
          value="100% Cleared"
          icon={<FiCheckCircle className="text-xl" />}
          color="emerald"
          subtitle="All transactions received"
        />
      </div>

      {/* Search Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search income source, memo..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>
        <span className="text-xs text-slate-500 font-semibold">
          {filteredIncomes.length} Inflow Entries
        </span>
      </div>

      {/* Income Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Income ID</th>
                <th className="py-3.5 px-4">Source Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-right">Amount Received</th>
                <th className="py-3.5 px-4 text-center">Payment Method</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedIncomes.map((inc) => (
                <tr key={inc.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {inc.id}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{inc.source}</p>
                    <p className="text-[10px] text-slate-400">{inc.description}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">
                    {inc.category}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    +{settings.currencySymbol} {inc.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center uppercase text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    {inc.paymentMethod}
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{inc.date}</td>
                  <td className="py-3 px-4 text-center">
                    <Badge variant="success" size="sm">
                      {inc.status.toUpperCase()}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredIncomes.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* RECORD INCOME MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Auxiliary Income Inflow"
        subtitle="Log miscellaneous shop earnings into accounting ledgers"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateIncome}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
            >
              Record Income
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateIncome} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Source Title *
            </label>
            <input
              type="text"
              required
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="e.g. Cardboard & Carton Scrap Sales"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Income Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Services">Services & Delivery</option>
                <option value="Scrap & Packaging">Scrap & Waste Recycling</option>
                <option value="Rental / Space">Display Shelf Rental</option>
                <option value="Commission">Supplier Commission</option>
                <option value="Other">Other Auxiliary Inflow</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Amount ({settings.currencySymbol}) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full p-2 font-mono font-bold text-emerald-600 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Payment Inflow Channel
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="cash">Store Cash Drawer</option>
              <option value="bank_transfer">Bank Account / Raast</option>
              <option value="card">Card Terminal</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details regarding this income..."
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
