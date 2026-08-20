import React, { useState } from 'react';
import {
  FiUsers,
  FiPlus,
  FiSearch,
  FiEdit,
  FiTrash2,
  FiDollarSign,
  FiPhone,
  FiMail,
  FiMapPin,
  FiFileText,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Pagination } from '../components/common/Pagination';

export const CustomersPage: React.FC = () => {
  const { customers, sales, settings, addCustomer, updateCustomer, deleteCustomer, setActiveSaleReceipt } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [viewingHistoryCustomer, setViewingHistoryCustomer] = useState<Customer | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // KPIs
  const totalCustomerSales = customers.reduce((acc, c) => acc + c.totalPurchases, 0);
  const totalReceivables = customers.reduce((acc, c) => acc + c.outstandingBalance, 0);

  const openAddModal = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setIsFormModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setAddress(c.address);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('Name and phone are required.');
      return;
    }

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, { name, phone, email, address });
    } else {
      addCustomer({
        name,
        phone,
        email: email || `${name.toLowerCase().replace(/\s+/g, '')}@customer.local`,
        address: address || 'Local Resident',
        outstandingBalance: 0,
      });
    }

    setIsFormModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (deletingCustomer) {
      deleteCustomer(deletingCustomer.id);
      setDeletingCustomer(null);
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const customerInvoices = viewingHistoryCustomer
    ? sales.filter((s) => s.customerId === viewingHistoryCustomer.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Customer Directory &amp; Accounts"
        subtitle="Manage loyalty memberships, purchase logs, and customer ledger balances"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Customers' }]}
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Register New Customer</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Registered Customers"
          value={customers.length}
          icon={<FiUsers className="text-xl" />}
          color="blue"
          subtitle="Regular &amp; VIP retail accounts"
        />

        <StatCard
          title="Total Customer Purchases"
          value={`${settings.currencySymbol} ${totalCustomerSales.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="emerald"
          subtitle="Cumulative loyalty revenue"
        />

        <StatCard
          title="Outstanding Receivables"
          value={`${settings.currencySymbol} ${totalReceivables.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color={totalReceivables > 0 ? 'rose' : 'slate'}
          subtitle="Customer ledger credit balances"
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
            placeholder="Search by customer name, phone, address..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>
        <span className="text-xs text-slate-500 font-semibold">
          Showing {filteredCustomers.length} records
        </span>
      </div>

      {/* Customer Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Address / Area</th>
                <th className="py-3.5 px-4 text-right">Total Purchases</th>
                <th className="py-3.5 px-4 text-right">Outstanding Due</th>
                <th className="py-3.5 px-4">Last Purchase</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{c.name}</p>
                    <span className="text-[10px] text-slate-400 font-mono">ID: {c.id}</span>
                  </td>

                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FiPhone className="text-blue-500 text-[10px]" />
                      <span>{c.phone}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <FiMail className="text-slate-400 text-[10px]" />
                      <span>{c.email}</span>
                    </p>
                  </td>

                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <FiMapPin className="text-slate-400 text-[10px] shrink-0" />
                      <span className="truncate max-w-[200px]">{c.address}</span>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {c.totalPurchases.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold">
                    {c.outstandingBalance > 0 ? (
                      <span className="text-rose-600">
                        {settings.currencySymbol} {c.outstandingBalance.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-emerald-600">Paid (0)</span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {c.lastPurchaseDate || 'N/A'}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingHistoryCustomer(c)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="View Purchase Invoices"
                      >
                        <FiFileText />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(c)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit Customer"
                      >
                        <FiEdit />
                      </button>
                      {c.id !== 'cust-6' && (
                        <button
                          type="button"
                          onClick={() => setDeletingCustomer(c)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Delete Customer"
                        >
                          <FiTrash2 />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredCustomers.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* ADD / EDIT CUSTOMER MODAL */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
        subtitle="Customer account and loyalty profile registration"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleFormSubmit}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editingCustomer ? 'Update Profile' : 'Save Customer'}
            </button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Customer Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tariq Mehmood"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Phone Number *
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 1234567"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@domain.com"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Residential Address / Colony
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, city area..."
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>

      {/* CUSTOMER INVOICES HISTORY MODAL */}
      {viewingHistoryCustomer && (
        <Modal
          isOpen={!!viewingHistoryCustomer}
          onClose={() => setViewingHistoryCustomer(null)}
          title={`Order History: ${viewingHistoryCustomer.name}`}
          subtitle={`Phone: ${viewingHistoryCustomer.phone} | Total Purchases: ${settings.currencySymbol} ${viewingHistoryCustomer.totalPurchases.toLocaleString()}`}
          size="lg"
        >
          <div className="space-y-3">
            {customerInvoices.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No sales recorded for this customer yet.</p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-500">
                    <tr>
                      <th className="p-3">Invoice #</th>
                      <th className="p-3">Items</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-center">Method</th>
                      <th className="p-3">Date</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {customerInvoices.map((s) => (
                      <tr key={s.id}>
                        <td className="p-3 font-mono font-bold text-blue-600">{s.invoiceNo}</td>
                        <td className="p-3">{s.items.length} items ({s.items.map(i => i.productName).join(', ')})</td>
                        <td className="p-3 text-right font-mono font-bold">{settings.currencySymbol} {s.grandTotal.toLocaleString()}</td>
                        <td className="p-3 text-center uppercase text-[10px] font-semibold">{s.paymentMethod}</td>
                        <td className="p-3 font-mono text-[11px] text-slate-500">{s.date}</td>
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSaleReceipt(s);
                            }}
                            className="px-2 py-1 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 rounded font-semibold text-[10px]"
                          >
                            Print Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* DELETE CONFIRM DIALOG */}
      <ConfirmDialog
        isOpen={!!deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Customer Profile"
        message={`Are you sure you want to remove ${deletingCustomer?.name}?`}
        confirmText="Yes, Delete Profile"
      />
    </div>
  );
};
