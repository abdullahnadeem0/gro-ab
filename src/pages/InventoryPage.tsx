import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiLayers,
  FiAlertTriangle,
  FiDollarSign,
  FiCheckCircle,
  FiSearch,
  FiRefreshCw,
  FiClock,
  FiArrowUpRight,
  FiPlus,
  FiMinus,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Product } from '../types';

export const InventoryPage: React.FC = () => {
  const {
    products,
    categories,
    stockHistories,
    settings,
    quickRestock,
    adjustStock,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'inventory' | 'history'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Stock Adjustment Modal
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [adjustType, setAdjustType] = useState<'add' | 'subtract'>('add');
  const [adjustQty, setAdjustQty] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState('Warehouse audit count');

  // KPI calculations
  const totalCostValuation = products.reduce(
    (sum, p) => sum + p.purchasePrice * p.currentStock,
    0
  );
  const totalRetailValuation = products.reduce(
    (sum, p) => sum + p.sellingPrice * p.currentStock,
    0
  );
  const lowStockCount = products.filter((p) => p.status === 'low-stock').length;
  const outOfStockCount = products.filter((p) => p.status === 'out-of-stock').length;

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery);
    const matchCat = categoryFilter === 'all' || p.categoryId === categoryFilter;
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustProduct) return;
    const change = adjustType === 'add' ? adjustQty : -adjustQty;
    adjustStock(adjustProduct.id, change, adjustReason);
    setAdjustProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Inventory &amp; Stock Control"
        subtitle="Warehouse audit, shelf valuations, reorder alerts, and movement logs"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Inventory' }]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`px-3 py-2 text-xs font-bold rounded-xl transition-colors ${
                activeTab === 'inventory'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Stock Audit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3 py-2 text-xs font-bold rounded-xl transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Stock Movement History
            </button>
          </div>
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Stock Value (Cost)"
          value={`${settings.currencySymbol} ${totalCostValuation.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="blue"
          subtitle="Net wholesale warehouse assets"
        />

        <StatCard
          title="Retail Shelf Value"
          value={`${settings.currencySymbol} ${totalRetailValuation.toLocaleString()}`}
          icon={<FiLayers className="text-xl" />}
          color="emerald"
          subtitle={`Projected gross sales valuation`}
        />

        <StatCard
          title="Low Stock Items"
          value={lowStockCount}
          icon={<FiAlertTriangle className="text-xl" />}
          color={lowStockCount > 0 ? 'amber' : 'slate'}
          subtitle="Below reorder threshold"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStockCount}
          icon={<FiAlertTriangle className="text-xl" />}
          color={outOfStockCount > 0 ? 'rose' : 'slate'}
          subtitle="Shelf units depleted"
        />
      </div>

      {activeTab === 'inventory' ? (
        <div className="space-y-4">
          {/* Filter Bar */}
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
                placeholder="Search inventory items..."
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
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
              <option value="all">All Stock Statuses</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>

          {/* Inventory Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">Item &amp; Category</th>
                    <th className="py-3.5 px-4">SKU / Code</th>
                    <th className="py-3.5 px-4 text-center">Current Stock</th>
                    <th className="py-3.5 px-4 text-center">Min Threshold</th>
                    <th className="py-3.5 px-4 text-right">Cost Value</th>
                    <th className="py-3.5 px-4 text-right">Total Valuation</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center">Quick Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedProducts.map((p) => {
                    const cat = categories.find((c) => c.id === p.categoryId);
                    const lineValuation = p.purchasePrice * p.currentStock;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <Link
                            to={`/products/${p.id}`}
                            className="font-bold text-slate-900 dark:text-white hover:text-blue-600 line-clamp-1"
                          >
                            {p.name}
                          </Link>
                          <span className="text-[11px] text-slate-400">{cat?.name}</span>
                        </td>

                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                          {p.sku}
                        </td>

                        <td className="py-3 px-4 text-center font-mono font-bold">
                          <span
                            className={
                              p.currentStock === 0
                                ? 'text-rose-600'
                                : p.currentStock <= p.minStock
                                ? 'text-amber-600'
                                : 'text-slate-900 dark:text-white'
                            }
                          >
                            {p.currentStock} {p.unit}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-center font-mono text-slate-500">
                          {p.minStock} {p.unit}
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-slate-600 dark:text-slate-400">
                          {settings.currencySymbol} {p.purchasePrice.toLocaleString()}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                          {settings.currencySymbol} {lineValuation.toLocaleString()}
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
                            {p.status === 'in-stock'
                              ? 'In Stock'
                              : p.status === 'low-stock'
                              ? 'Low Stock'
                              : 'Out of Stock'}
                          </Badge>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => quickRestock(p.id, 20)}
                              className="px-2 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors inline-flex items-center gap-1"
                              title="1-Click Restock (+20)"
                            >
                              <FiPlus className="text-[10px]" />
                              <span>+20</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAdjustProduct(p);
                                setAdjustQty(10);
                                setAdjustReason('Physical shelf count adjustment');
                              }}
                              className="px-2 py-1 text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors"
                            >
                              Adjust
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filteredProducts.length}
              pageSize={pageSize}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        </div>
      ) : (
        /* Stock Movement History Table */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Inventory Movement &amp; Audit Trail
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-center">Change</th>
                  <th className="py-3 px-4 text-center">Prev Stock</th>
                  <th className="py-3 px-4 text-center">New Stock</th>
                  <th className="py-3 px-4">Reason / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stockHistories.map((sh) => (
                  <tr key={sh.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-mono">
                      {sh.date}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {sh.productName}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          sh.type === 'purchase' || sh.type === 'restock'
                            ? 'success'
                            : sh.type === 'sale'
                            ? 'info'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {sh.type.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold">
                      <span className={sh.quantityChanged > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                        {sh.quantityChanged > 0 ? `+${sh.quantityChanged}` : sh.quantityChanged}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-500">
                      {sh.previousStock}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 dark:text-white">
                      {sh.newStock}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{sh.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {adjustProduct && (
        <Modal
          isOpen={!!adjustProduct}
          onClose={() => setAdjustProduct(null)}
          title={`Adjust Stock: ${adjustProduct.name}`}
          subtitle={`Current balance: ${adjustProduct.currentStock} ${adjustProduct.unit}`}
          size="sm"
          footer={
            <>
              <button
                type="button"
                onClick={() => setAdjustProduct(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAdjustSubmit}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Apply Stock Adjustment
              </button>
            </>
          }
        >
          <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Action Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustType('add')}
                  className={`py-2 px-3 rounded-lg border font-semibold flex items-center justify-center gap-1.5 ${
                    adjustType === 'add'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700'
                  }`}
                >
                  <FiPlus />
                  <span>Add Stock</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustType('subtract')}
                  className={`py-2 px-3 rounded-lg border font-semibold flex items-center justify-center gap-1.5 ${
                    adjustType === 'subtract'
                      ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700'
                  }`}
                >
                  <FiMinus />
                  <span>Deduct / Damaged</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Quantity ({adjustProduct.unit}) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={adjustQty}
                onChange={(e) => setAdjustQty(Math.max(1, Number(e.target.value)))}
                className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Reason / Memo
              </label>
              <input
                type="text"
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
