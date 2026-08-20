import React, { useState } from 'react';
import {
  FiArrowDownRight,
  FiPlus,
  FiSearch,
  FiDollarSign,
  FiTrendingDown,
  FiTag,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { Expense, ExpenseCategory } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';

export const ExpensesPage: React.FC = () => {
  const { expenses, settings, addExpense } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Add Expense Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState<ExpenseCategory>('Utilities');
  const [description, setDescription] = useState('LESCO Commercial Electricity Bill');
  const [amount, setAmount] = useState<number>(38500);
  const [method, setMethod] = useState<'cash' | 'bank_transfer' | 'card' | 'other'>('bank_transfer');

  const totalExpenseSum = expenses.reduce((acc, e) => acc + e.amount, 0);

  const salariesTotal = expenses
    .filter((e) => e.category === 'Salaries')
    .reduce((acc, e) => acc + e.amount, 0);

  const utilitiesTotal = expenses
    .filter((e) => e.category === 'Utilities')
    .reduce((acc, e) => acc + e.amount, 0);

  const rentTotal = expenses
    .filter((e) => e.category === 'Rent')
    .reduce((acc, e) => acc + e.amount, 0);

  const filteredExpenses = expenses.filter((e) => {
    const matchSearch =
      e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = categoryFilter === 'all' || e.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amount <= 0) {
      alert('Please fill expense description and amount.');
      return;
    }

    addExpense({
      category,
      description,
      amount,
      paymentMethod: method,
      status: 'paid',
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Operating Expenses &amp; Outflows"
        subtitle="Track store rent, electricity, staff payroll, transport logistics, and maintenance"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Finance', link: '/finance/reports' },
          { label: 'Expenses' },
        ]}
        actions={
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Record New Expense</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Operating Expenses"
          value={`${settings.currencySymbol} ${totalExpenseSum.toLocaleString()}`}
          icon={<FiArrowDownRight className="text-xl" />}
          color="rose"
          subtitle="Monthly overhead sum"
        />

        <StatCard
          title="Staff Payroll"
          value={`${settings.currencySymbol} ${salariesTotal.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="blue"
          subtitle="Salaries &amp; wages"
        />

        <StatCard
          title="Utilities (LESCO / Gas / Net)"
          value={`${settings.currencySymbol} ${utilitiesTotal.toLocaleString()}`}
          icon={<FiTag className="text-xl" />}
          color="amber"
          subtitle="Electricity &amp; Internet"
        />

        <StatCard
          title="Building Rent"
          value={`${settings.currencySymbol} ${rentTotal.toLocaleString()}`}
          icon={<FiTrendingDown className="text-xl" />}
          color="purple"
          subtitle="Commercial retail lease"
        />
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search expense description, category..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Expense Categories</option>
          <option value="Rent">Rent</option>
          <option value="Utilities">Utilities & Electricity</option>
          <option value="Salaries">Salaries & Payroll</option>
          <option value="Transport">Transport & Fuel</option>
          <option value="Maintenance">Maintenance & Repair</option>
          <option value="Supplies">Shop Supplies & Bags</option>
          <option value="Marketing">Marketing & Banners</option>
          <option value="Other">Other Expenses</option>
        </select>
      </div>

      {/* Expenses Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Expense ID</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Description / Payee</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4 text-center">Payment Channel</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {exp.id}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {exp.description}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                    -{settings.currencySymbol} {exp.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center uppercase text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    {exp.paymentMethod}
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{exp.date}</td>
                  <td className="py-3 px-4 text-center">
                    <Badge variant="danger" size="sm">
                      {exp.status.toUpperCase()}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredExpenses.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* ADD EXPENSE MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Operating Expense"
        subtitle="Log operational overheads and cash outflows"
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
              onClick={handleCreateExpense}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700"
            >
              Confirm Expense
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Expense Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Utilities">Utilities & Electricity</option>
                <option value="Rent">Shop Premises Rent</option>
                <option value="Salaries">Staff Salaries & Payroll</option>
                <option value="Transport">Transport & Logistics</option>
                <option value="Maintenance">Maintenance & Repairs</option>
                <option value="Supplies">Shopping Bags & Supplies</option>
                <option value="Marketing">Advertising & Marketing</option>
                <option value="Other">Other Operating Cost</option>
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
                className="w-full p-2 font-mono font-bold text-rose-600 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description / Payee Name *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. LESCO Electricity Bill payment for July"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Payment Outflow Channel
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="bank_transfer">Online Bank Transfer / Raast</option>
              <option value="cash">Store Cash Drawer</option>
              <option value="card">Company Debit Card</option>
              <option value="other">Other</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
};
