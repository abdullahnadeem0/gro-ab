import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit,
  FiBox,
  FiTrendingUp,
  FiDollarSign,
  FiTruck,
  FiClock,
  FiPlus,
  FiMinus,
  FiFileText,
  FiTag,
  FiCheckCircle,
  FiAlertTriangle,
} from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    products,
    categories,
    suppliers,
    sales,
    stockHistories,
    adjustStock,
    settings,
    setActiveSaleReceipt,
  } = useApp();

  const product = products.find((p) => p.id === id);

  // Stock Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustType, setAdjustType] = useState<'add' | 'subtract'>('add');
  const [adjustQty, setAdjustQty] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState('New shipment delivery');

  if (!product) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <FiBox className="text-5xl text-slate-300 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Product Not Found</h2>
        <p className="text-xs text-slate-400 mt-1 mb-4">The requested product ID could not be located in records.</p>
        <Link
          to="/products"
          className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
        >
          Return to Products
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const supplier = suppliers.find((s) => s.id === product.supplierId);

  // Product specific stock history
  const productStockHistory = stockHistories.filter((sh) => sh.productId === product.id);

  // Product specific sales history
  const productSales = sales
    .filter((s) => s.items.some((item) => item.productId === product.id))
    .map((s) => {
      const lineItem = s.items.find((item) => item.productId === product.id);
      return {
        sale: s,
        quantity: lineItem?.quantity || 0,
        amount: lineItem?.total || 0,
      };
    });

  const profitPerUnit = product.sellingPrice - product.purchasePrice;
  const marginPercent =
    product.sellingPrice > 0 ? Math.round((profitPerUnit / product.sellingPrice) * 100) : 0;

  const handleStockAdjustmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalChange = adjustType === 'add' ? adjustQty : -adjustQty;
    adjustStock(product.id, finalChange, adjustReason);
    setIsAdjustModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={product.name}
        subtitle={`SKU: ${product.sku} | Barcode: ${product.barcode}`}
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Products', link: '/products' },
          { label: product.name },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50"
            >
              <FiArrowLeft />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAdjustModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
            >
              <FiPlus />
              <span>Adjust Stock</span>
            </button>
          </div>
        }
      />

      {/* Main Profile Info Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Product Image & Badges */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col items-center text-center">
          <div className="relative w-48 h-48 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mb-4">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <Badge
            variant={
              product.status === 'in-stock'
                ? 'success'
                : product.status === 'low-stock'
                ? 'warning'
                : 'danger'
            }
            size="md"
          >
            {product.status === 'in-stock'
              ? 'Active In Stock'
              : product.status === 'low-stock'
              ? 'Low Stock Warning'
              : 'Out of Stock'}
          </Badge>

          <h3 className="text-base font-bold text-slate-900 dark:text-white mt-3">{product.name}</h3>
          <p className="text-xs text-slate-500 font-medium">{product.brand} &bull; {category?.name}</p>

          <div className="w-full mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-left text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">CURRENT STOCK</span>
              <span className="text-base font-bold text-slate-900 dark:text-white font-mono">
                {product.currentStock} {product.unit}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">ALERT THRESHOLD</span>
              <span className="text-base font-bold text-amber-600 font-mono">
                &le; {product.minStock} {product.unit}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Commercial Financials & Specs (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Financial Metrics &amp; Pricing Structure
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-500 block">Purchase / Cost Price</span>
                <span className="text-lg font-bold font-mono text-slate-800 dark:text-slate-200">
                  {settings.currencySymbol} {product.purchasePrice.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Per {product.unit}</span>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                <span className="text-xs text-blue-700 dark:text-blue-300 block">Retail Selling Price</span>
                <span className="text-lg font-bold font-mono text-blue-600 dark:text-blue-400">
                  {settings.currencySymbol} {product.sellingPrice.toLocaleString()}
                </span>
                <span className="text-[10px] text-blue-500 block mt-1">MRP tag</span>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <span className="text-xs text-emerald-700 dark:text-emerald-300 block">Gross Profit Margin</span>
                <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  +{marginPercent}%
                </span>
                <span className="text-[10px] text-emerald-500 block mt-1">
                  +{settings.currencySymbol} {profitPerUnit.toLocaleString()} / unit
                </span>
              </div>
            </div>

            {/* Description & Technical Specs */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Description: </span>
                <span className="text-slate-600 dark:text-slate-400">{product.description || 'No specific description recorded for this catalogue SKU.'}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div>
                  <span className="text-slate-400 block text-[10px]">SUPPLIER</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{supplier?.name || 'Local'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">COMPANY</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{supplier?.company || 'Direct'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">TAX RATE</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{product.tax}%</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">MAX CAPACITY</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{product.maxStock} {product.unit}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stock History & Sales History Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock History Audit */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FiClock className="text-blue-500" />
              <span>Stock Adjustment Log</span>
            </h3>
            <span className="text-xs text-slate-400">{productStockHistory.length} audit entries</span>
          </div>

          <div className="overflow-x-auto">
            {productStockHistory.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No inventory changes recorded yet.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold">
                    <th className="pb-2">Date / Time</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2 text-center">Change</th>
                    <th className="pb-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {productStockHistory.map((sh) => (
                    <tr key={sh.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 text-slate-600 dark:text-slate-400 font-medium">
                        <p>{sh.date}</p>
                        <span className="text-[10px] text-slate-400">{sh.reason}</span>
                      </td>
                      <td className="py-2.5">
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
                      <td className="py-2.5 text-center font-mono font-bold">
                        <span className={sh.quantityChanged > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                          {sh.quantityChanged > 0 ? `+${sh.quantityChanged}` : sh.quantityChanged}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {sh.newStock} {product.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Product Sales History */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FiFileText className="text-purple-500" />
              <span>Customer Invoices</span>
            </h3>
            <span className="text-xs text-slate-400">{productSales.length} retail sales</span>
          </div>

          <div className="overflow-x-auto">
            {productSales.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No sales logged for this item yet.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold">
                    <th className="pb-2">Invoice #</th>
                    <th className="pb-2">Customer</th>
                    <th className="pb-2 text-center">Qty</th>
                    <th className="pb-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {productSales.map((ps, idx) => (
                    <tr
                      key={idx}
                      onClick={() => setActiveSaleReceipt(ps.sale)}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 cursor-pointer"
                    >
                      <td className="py-2.5 font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {ps.sale.invoiceNo}
                      </td>
                      <td className="py-2.5 text-slate-700 dark:text-slate-300 font-medium">
                        {ps.sale.customerName}
                      </td>
                      <td className="py-2.5 text-center font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {ps.quantity} {product.unit}
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {settings.currencySymbol} {ps.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* STOCK ADJUSTMENT MODAL */}
      <Modal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        title="Adjust Inventory Stock"
        subtitle={`Manually increment or decrement shelf stock for ${product.name}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsAdjustModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStockAdjustmentSubmit}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Commit Adjustment
            </button>
          </>
        }
      >
        <form onSubmit={handleStockAdjustmentSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Adjustment Type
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
                <span>Add / Restock</span>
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
                <span>Damage / Return</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Quantity ({product.unit}) *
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
              Adjustment Reason
            </label>
            <input
              type="text"
              required
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              placeholder="e.g. Received new shipment from supplier"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
