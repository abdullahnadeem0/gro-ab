import React, { useState } from 'react';
import {
  FiShoppingBag,
  FiPlus,
  FiSearch,
  FiDollarSign,
  FiTruck,
  FiTrash2,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { Purchase, PurchaseItem } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';

export const PurchasesPage: React.FC = () => {
  const { purchases, suppliers, products, settings, addPurchase } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Add Purchase Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || '');
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItem[]>([
    {
      productId: products[0]?.id || '',
      productName: products[0]?.name || '',
      quantity: 50,
      unitCost: products[0]?.purchasePrice || 100,
      total: (products[0]?.purchasePrice || 100) * 50,
    },
  ]);
  const [paidAmount, setPaidAmount] = useState<number>(5000);
  const [notes, setNotes] = useState('Fresh inventory batch delivery');

  // KPI Calculations
  const totalPurchasesSum = purchases.reduce((acc, p) => acc + p.totalAmount, 0);
  const totalPaidSum = purchases.reduce((acc, p) => acc + p.paidAmount, 0);
  const totalDueSum = purchases.reduce((acc, p) => acc + p.remainingDue, 0);

  const filteredPurchases = purchases.filter((p) => {
    const matchSearch =
      p.purchaseNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.supplierName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSupplier = supplierFilter === 'all' || p.supplierId === supplierFilter;
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchSupplier && matchStatus;
  });

  const paginatedPurchases = filteredPurchases.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const addItemRow = () => {
    const defaultProd = products[0];
    setPurchaseItems((prev) => [
      ...prev,
      {
        productId: defaultProd.id,
        productName: defaultProd.name,
        quantity: 20,
        unitCost: defaultProd.purchasePrice,
        total: defaultProd.purchasePrice * 20,
      },
    ]);
  };

  const updateItemRow = (index: number, field: keyof PurchaseItem, val: any) => {
    setPurchaseItems((prev) => {
      const updated = [...prev];
      const current = { ...updated[index], [field]: val };

      if (field === 'productId') {
        const p = products.find((prod) => prod.id === val);
        if (p) {
          current.productName = p.name;
          current.unitCost = p.purchasePrice;
          current.total = current.quantity * p.purchasePrice;
        }
      } else if (field === 'quantity' || field === 'unitCost') {
        current.total = Number(current.quantity) * Number(current.unitCost);
      }

      updated[index] = current;
      return updated;
    });
  };

  const removeItemRow = (index: number) => {
    setPurchaseItems((prev) => prev.filter((_, i) => i !== index));
  };

  const modalTotal = purchaseItems.reduce((acc, i) => acc + i.total, 0);

  const handleCreatePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];

    const remainingDue = Math.max(0, modalTotal - paidAmount);
    let status: 'paid' | 'partial' | 'unpaid' = 'paid';
    if (paidAmount === 0) status = 'unpaid';
    else if (remainingDue > 0) status = 'partial';

    addPurchase({
      supplierId: sup.id,
      supplierName: sup.name,
      items: purchaseItems,
      totalAmount: modalTotal,
      paidAmount,
      remainingDue,
      status,
      notes,
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Supplier Purchases &amp; Orders"
        subtitle="Manage inventory procurement, batch purchase invoices, and vendor payables"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Purchases' }]}
        actions={
          <button
            type="button"
            onClick={() => {
              setPaidAmount(modalTotal);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Create Purchase Order</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Purchases"
          value={`${settings.currencySymbol} ${totalPurchasesSum.toLocaleString()}`}
          icon={<FiShoppingBag className="text-xl" />}
          color="purple"
          subtitle="Gross procurement value"
        />

        <StatCard
          title="Total Amount Paid"
          value={`${settings.currencySymbol} ${totalPaidSum.toLocaleString()}`}
          icon={<FiCheckCircle className="text-xl" />}
          color="emerald"
          subtitle="Settled vendor invoices"
        />

        <StatCard
          title="Outstanding Payable Due"
          value={`${settings.currencySymbol} ${totalDueSum.toLocaleString()}`}
          icon={<FiAlertCircle className="text-xl" />}
          color={totalDueSum > 0 ? 'rose' : 'slate'}
          subtitle="Pending supplier balances"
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
            placeholder="Search PO # or supplier..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>

        <select
          value={supplierFilter}
          onChange={(e) => {
            setSupplierFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Suppliers ({suppliers.length})</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.company})
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Payment Statuses</option>
          <option value="paid">Fully Paid</option>
          <option value="partial">Partial Payment</option>
          <option value="unpaid">Unpaid / On Credit</option>
        </select>
      </div>

      {/* Purchases Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">PO #</th>
                <th className="py-3.5 px-4">Supplier</th>
                <th className="py-3.5 px-4">Procured Items</th>
                <th className="py-3.5 px-4 text-right">Total Amount</th>
                <th className="py-3.5 px-4 text-right">Paid</th>
                <th className="py-3.5 px-4 text-right">Remaining Due</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedPurchases.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-purple-600 dark:text-purple-400">
                    {p.purchaseNo}
                  </td>

                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {p.supplierName}
                  </td>

                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    <p className="line-clamp-1">
                      {p.items.map((i) => `${i.productName} (${i.quantity})`).join(', ')}
                    </p>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {p.totalAmount.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                    {settings.currencySymbol} {p.paidAmount.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-rose-600 font-bold">
                    {p.remainingDue > 0 ? `${settings.currencySymbol} ${p.remainingDue.toLocaleString()}` : '-'}
                  </td>

                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{p.date}</td>

                  <td className="py-3 px-4 text-center">
                    <Badge
                      variant={
                        p.status === 'paid'
                          ? 'success'
                          : p.status === 'partial'
                          ? 'warning'
                          : 'danger'
                      }
                    >
                      {p.status.toUpperCase()}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filteredPurchases.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* CREATE PURCHASE ORDER MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record New Supplier Purchase"
        subtitle="Replenish warehouse products and update supplier ledger"
        size="lg"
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
              onClick={handleCreatePurchase}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Confirm &amp; Update Stocks
            </button>
          </>
        }
      >
        <form onSubmit={handleCreatePurchase} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Supplier *
            </label>
            <select
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} &bull; {s.company} ({s.phone})
                </option>
              ))}
            </select>
          </div>

          {/* Line items table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Purchased Line Items
              </label>
              <button
                type="button"
                onClick={addItemRow}
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1"
              >
                <FiPlus />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2 border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-800/40 max-h-48 overflow-y-auto">
              {purchaseItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={item.productId}
                    onChange={(e) => updateItemRow(idx, 'productId', e.target.value)}
                    className="flex-1 p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white truncate"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Stock: {p.currentStock})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItemRow(idx, 'quantity', Number(e.target.value))}
                    placeholder="Qty"
                    className="w-20 p-1.5 font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-center"
                  />

                  <input
                    type="number"
                    min={0}
                    value={item.unitCost}
                    onChange={(e) => updateItemRow(idx, 'unitCost', Number(e.target.value))}
                    placeholder="Cost"
                    className="w-24 p-1.5 font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-right"
                  />

                  <span className="w-28 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {settings.currencySymbol} {item.total.toLocaleString()}
                  </span>

                  {purchaseItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItemRow(idx)}
                      className="p-1 text-rose-500 hover:text-rose-700"
                    >
                      <FiTrash2 />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Pricing summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Amount Paid Upfront ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
                className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl flex flex-col justify-center">
              <div className="flex justify-between text-slate-600 dark:text-slate-300 font-semibold">
                <span>Total PO Cost:</span>
                <span className="font-mono">{settings.currencySymbol} {modalTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-bold mt-1">
                <span>Remaining Payable:</span>
                <span className="font-mono">
                  {settings.currencySymbol} {Math.max(0, modalTotal - paidAmount).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
