import React, { useState } from 'react';
import {
  FiTruck,
  FiPlus,
  FiSearch,
  FiEdit,
  FiTrash2,
  FiDollarSign,
  FiPhone,
  FiMail,
  FiMapPin,
  FiShoppingBag,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { Supplier } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Pagination } from '../components/common/Pagination';

export const SuppliersPage: React.FC = () => {
  const { suppliers, purchases, settings, addSupplier, updateSupplier, deleteSupplier } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // KPIs
  const totalPurchasesSum = suppliers.reduce((acc, s) => acc + s.totalPurchases, 0);
  const totalPaidSum = suppliers.reduce((acc, s) => acc + s.amountPaid, 0);
  const totalDueSum = suppliers.reduce((acc, s) => acc + s.amountDue, 0);

  const openAddModal = () => {
    setEditingSupplier(null);
    setName('');
    setCompany('');
    setPhone('');
    setEmail('');
    setAddress('');
    setStatus('active');
    setIsModalOpen(true);
  };

  const openEditModal = (s: Supplier) => {
    setEditingSupplier(s);
    setName(s.name);
    setCompany(s.company);
    setPhone(s.phone);
    setEmail(s.email);
    setAddress(s.address);
    setStatus(s.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !phone.trim()) {
      alert('Name, company, and phone are required.');
      return;
    }

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, { name, company, phone, email, address, status });
    } else {
      addSupplier({
        name,
        company,
        phone,
        email: email || `${name.toLowerCase().replace(/\s+/g, '')}@supplier.local`,
        address: address || 'Wholesale Distribution Center',
        amountDue: 0,
        status,
      });
    }

    setIsModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (deletingSupplier) {
      deleteSupplier(deletingSupplier.id);
      setDeletingSupplier(null);
    }
  };

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone.includes(searchQuery)
  );

  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Supplier &amp; Vendor Management"
        subtitle="Manage wholesale distributors, procurement partners, and trade credit terms"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Suppliers' }]}
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Add New Supplier</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Active Suppliers"
          value={suppliers.length}
          icon={<FiTruck className="text-xl" />}
          color="blue"
          subtitle="Distributors &amp; brand principals"
        />

        <StatCard
          title="Total Procurements"
          value={`${settings.currencySymbol} ${totalPurchasesSum.toLocaleString()}`}
          icon={<FiShoppingBag className="text-xl" />}
          color="emerald"
          subtitle={`Paid: ${settings.currencySymbol} ${totalPaidSum.toLocaleString()}`}
        />

        <StatCard
          title="Outstanding Payables (Due)"
          value={`${settings.currencySymbol} ${totalDueSum.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color={totalDueSum > 0 ? 'rose' : 'slate'}
          subtitle="Supplier credit ledger"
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
            placeholder="Search supplier, company, phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>
        <span className="text-xs text-slate-500 font-semibold">
          Total: {filteredSuppliers.length} Suppliers
        </span>
      </div>

      {/* Supplier Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Supplier &amp; Company</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Warehouse Address</th>
                <th className="py-3.5 px-4 text-right">Total Purchases</th>
                <th className="py-3.5 px-4 text-right">Paid</th>
                <th className="py-3.5 px-4 text-right">Amount Due</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedSuppliers.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                    <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                      {s.company}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FiPhone className="text-blue-500 text-[10px]" />
                      <span>{s.phone}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <FiMail className="text-slate-400 text-[10px]" />
                      <span>{s.email}</span>
                    </p>
                  </td>

                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <FiMapPin className="text-slate-400 text-[10px] shrink-0" />
                      <span className="truncate max-w-[200px]">{s.address}</span>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {s.totalPurchases.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                    {settings.currencySymbol} {s.amountPaid.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold">
                    {s.amountDue > 0 ? (
                      <span className="text-rose-600">
                        {settings.currencySymbol} {s.amountDue.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-emerald-600">Settled (0)</span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <Badge variant={s.status === 'active' ? 'success' : 'slate'} size="sm">
                      {s.status.toUpperCase()}
                    </Badge>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(s)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit Supplier"
                      >
                        <FiEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingSupplier(s)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Delete Supplier"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredSuppliers.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* ADD / EDIT SUPPLIER MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
        subtitle="Vendor directory &amp; wholesale trade terms"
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
              onClick={handleSubmit}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editingSupplier ? 'Update Supplier' : 'Save Supplier'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Contact Person Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aslam Butt"
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Company / Distributor Title *
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. National Foods Ltd"
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 321 9876543"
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
                placeholder="sales@company.com"
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Warehouse / Factory Address
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Warehouse address, industrial estate..."
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              <option value="active">Active Vendor</option>
              <option value="inactive">Inactive / Suspended</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRM DIALOG */}
      <ConfirmDialog
        isOpen={!!deletingSupplier}
        onClose={() => setDeletingSupplier(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Supplier Profile"
        message={`Are you sure you want to remove ${deletingSupplier?.name} (${deletingSupplier?.company})?`}
        confirmText="Yes, Delete Supplier"
      />
    </div>
  );
};
