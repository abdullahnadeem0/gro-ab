import React, { useState } from 'react';
import {
  FiPlus,
  FiSearch,
  FiCheckCircle,
  FiAlertTriangle,
  FiSliders,
  FiBox,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const StockAdjustmentsPage: React.FC = () => {
  const { products, updateProduct, logActivity, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract'>('subtract');
  const [quantity, setQuantity] = useState(5);
  const [reason, setReason] = useState('Damaged packaging / Expiry write-off');

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || quantity <= 0) return;

    const oldStock = selectedProduct.currentStock;
    const newStock =
      adjustmentType === 'add'
        ? oldStock + quantity
        : Math.max(0, oldStock - quantity);

    updateProduct(selectedProduct.id, {
      currentStock: newStock,
      status: newStock === 0 ? 'out-of-stock' : newStock <= selectedProduct.minStock ? 'low-stock' : 'in-stock',
    });

    logActivity({
      user: 'Manager (Admin)',
      action: 'Stock Adjustment Audited',
      module: 'Inventory',
      details: `${adjustmentType === 'add' ? 'Added' : 'Subtracted'} ${quantity} units of ${selectedProduct.name} (${reason})`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      ip: '192.168.1.10',
      status: 'success',
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Adjustments &amp; Auditing Log"
        subtitle="Record inventory write-offs, physical stock counts, and spoilage reconciling"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Inventory', link: '/inventory' },
          { label: 'Stock Adjustments' },
        ]}
        actions={
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Create Stock Adjustment</span>
          </button>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Tracked SKUs</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{products.length}</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl text-lg">
            <FiBox />
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Low Stock SKUs</p>
            <p className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
              {products.filter((p) => p.status === 'low-stock').length}
            </p>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl text-lg">
            <FiAlertTriangle />
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Auditing Sync</p>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">Active</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl text-lg">
            <FiCheckCircle />
          </div>
        </div>
      </div>

      {/* Adjustments Quick Action Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter products to audit..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">SKU / Code</th>
                <th className="py-3.5 px-4 text-center">Current Stock</th>
                <th className="py-3.5 px-4 text-center">Safety Reorder Point</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {products
                .filter(
                  (p) =>
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-8 h-8 rounded-lg object-cover bg-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <span>{p.name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-600 dark:text-slate-400">
                      {p.sku}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 dark:text-white">
                      {p.currentStock} {p.unit}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-500">
                      {p.minStock} {p.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        variant={
                          p.status === 'in-stock'
                            ? 'success'
                            : p.status === 'low-stock'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProductId(p.id);
                          setIsModalOpen(true);
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"
                      >
                        Audit Stock
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADJUSTMENT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Stock Adjustment Entry"
        subtitle="Manually increase or decrease shelf stock with audit reason"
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
              Apply Adjustment
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Product *
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Current: {p.currentStock} {p.unit})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Adjustment Type
              </label>
              <select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value as any)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <option value="subtract">Deduct Stock (-) [Loss/Damage/Theft]</option>
                <option value="add">Add Stock (+) [Physical Count Surplus]</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Adjustment Quantity
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Reason for Auditing Adjustment
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option value="Damaged packaging / Expiry write-off">Damaged packaging / Expiry write-off</option>
              <option value="Physical stock count discrepancy">Physical stock count discrepancy</option>
              <option value="Customer sample / promotional display">Customer sample / promotional display</option>
              <option value="Vendor return replacement">Vendor return replacement</option>
              <option value="Theft or unknown inventory shrinkage">Theft or unknown inventory shrinkage</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
};
