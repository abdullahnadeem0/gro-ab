import React, { useState } from 'react';
import {
  FiPlus,
  FiSearch,
  FiRotateCw,
  FiTruck,
  FiDollarSign,
  FiLayers,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PurchaseReturn } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const PurchaseReturnsPage: React.FC = () => {
  const { purchaseReturns, addPurchaseReturn, purchases, suppliers, products, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [selectedPO, setSelectedPO] = useState(purchases[0]?.purchaseNo || 'PO-5011');
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || '');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [returnQty, setReturnQty] = useState(2);
  const [reason, setReason] = useState('Damaged cartons on delivery');

  const selectedSupplier = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];
  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const openAddModal = () => {
    setReturnQty(2);
    setReason('Damaged packaging / near expiry on delivery');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !selectedSupplier || returnQty <= 0) return;

    const costPrice = selectedProduct.purchasePrice;
    const totalDebitAmount = costPrice * returnQty;

    addPurchaseReturn({
      returnNo: `PR-${Math.floor(5000 + Math.random() * 5000)}`,
      purchaseNo: selectedPO,
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      items: [
        {
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          quantity: returnQty,
          costPrice,
          total: totalDebitAmount,
        },
      ],
      totalDebitAmount,
      reason,
      status: 'completed',
    });

    setIsModalOpen(false);
  };

  const filteredReturns = purchaseReturns.filter(
    (pr) =>
      pr.returnNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pr.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pr.purchaseNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalDebitValue = purchaseReturns.reduce((sum, pr) => sum + pr.totalDebitAmount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Returns &amp; Vendor Debit Notes"
        subtitle="Manage supplier returns, damaged cargo claims, and inventory deductions"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Purchases', link: '/purchases' },
          { label: 'Vendor Returns' },
        ]}
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Create Purchase Return</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Purchase Returns</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{purchaseReturns.length}</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl text-lg">
            <FiRotateCw />
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Debit Note Amount</p>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
              {settings.currencySymbol} {totalDebitValue.toLocaleString()}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl text-lg">
            <FiDollarSign />
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Inventory Deduction Status</p>
            <p className="text-xl font-black text-purple-600 dark:text-purple-400 mt-1">Reconciled</p>
          </div>
          <div className="p-3 bg-purple-50 dark:bg-purple-950 text-purple-600 rounded-xl text-lg">
            <FiLayers />
          </div>
        </div>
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
              placeholder="Search by debit return #, supplier or PO..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Return Debit #</th>
                <th className="py-3.5 px-4">PO Reference</th>
                <th className="py-3.5 px-4">Supplier</th>
                <th className="py-3.5 px-4">Returned Cargo Details</th>
                <th className="py-3.5 px-4 text-right">Debit Note Value</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReturns.map((pr) => (
                <tr key={pr.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    {pr.returnNo}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {pr.purchaseNo}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    <div className="flex items-center gap-1.5">
                      <FiTruck className="text-slate-400 text-xs" />
                      <span>{pr.supplierName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {pr.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                    {settings.currencySymbol} {pr.totalDebitAmount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Badge variant="success">Completed</Badge>
                  </td>
                  <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                    {pr.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD PURCHASE RETURN MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Supplier Purchase Return"
        subtitle="Issue vendor debit note and adjust warehouse inventory"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Issue Debit Note
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Supplier *
            </label>
            <select
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.company})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Purchase Order Reference
            </label>
            <input
              type="text"
              value={selectedPO}
              onChange={(e) => setSelectedPO(e.target.value)}
              placeholder="e.g. PO-5011"
              className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Product to Return
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Cost: {settings.currencySymbol} {p.purchasePrice.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Quantity to Return
            </label>
            <input
              type="number"
              min={1}
              value={returnQty}
              onChange={(e) => setReturnQty(Math.max(1, Number(e.target.value)))}
              className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>

          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-200 dark:border-emerald-900 flex justify-between items-center font-bold">
            <span className="text-emerald-900 dark:text-emerald-200">Debit Note Credit:</span>
            <span className="text-sm font-mono text-emerald-700 dark:text-emerald-400">
              {settings.currencySymbol} {(selectedProduct.purchasePrice * returnQty).toLocaleString()}
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Reason / Damaged Details
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Moisture damage, defective packaging..."
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
