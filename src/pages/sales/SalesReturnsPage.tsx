import React, { useState } from 'react';
import {
  FiPlus,
  FiSearch,
  FiRotateCcw,
  FiPrinter,
  FiUser,
  FiDollarSign,
  FiShoppingBag,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { SalesReturn } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const SalesReturnsPage: React.FC = () => {
  const { salesReturns, addSalesReturn, sales, products, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingReturn, setViewingReturn] = useState<SalesReturn | null>(null);

  // Form State
  const [selectedInvoiceNo, setSelectedInvoiceNo] = useState(sales[0]?.invoiceNo || '');
  const [customerId, setCustomerId] = useState(sales[0]?.customerId || '');
  const [customerName, setCustomerName] = useState(sales[0]?.customerName || '');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [returnQty, setReturnQty] = useState(1);
  const [reason, setReason] = useState('Customer returned unopened item');
  const [refundMethod, setRefundMethod] = useState<'cash' | 'store_credit'>('cash');

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const openAddModal = () => {
    if (sales.length > 0) {
      setSelectedInvoiceNo(sales[0].invoiceNo);
      setCustomerId(sales[0].customerId);
      setCustomerName(sales[0].customerName);
    }
    setReturnQty(1);
    setReason('Customer returned unopened item');
    setRefundMethod('cash');
    setIsModalOpen(true);
  };

  const handleInvoiceChange = (invNo: string) => {
    setSelectedInvoiceNo(invNo);
    const matchedSale = sales.find((s) => s.invoiceNo === invNo);
    if (matchedSale) {
      setCustomerId(matchedSale.customerId);
      setCustomerName(matchedSale.customerName);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || returnQty <= 0) return;

    const unitPrice = selectedProduct.sellingPrice;
    const totalRefundAmount = unitPrice * returnQty;

    addSalesReturn({
      returnNo: `SR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      invoiceNo: selectedInvoiceNo,
      customerId,
      customerName,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      items: [
        {
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          quantity: returnQty,
          unitPrice,
          total: totalRefundAmount,
        },
      ],
      totalRefundAmount,
      reason,
      status: 'completed',
      refundMethod,
    });

    setIsModalOpen(false);
  };

  const filteredReturns = salesReturns.filter(
    (r) =>
      r.returnNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRefundsValue = salesReturns.reduce((sum, r) => sum + r.totalRefundAmount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Returns & Customer Refunds"
        subtitle="Process customer item returns, reverse POS transactions, and restock inventory"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Sales', link: '/sales' },
          { label: 'Returns' },
        ]}
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Process Return &amp; Refund</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Returns Processed</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{salesReturns.length}</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl text-lg">
            <FiRotateCcw />
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Refund Amount</p>
            <p className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1 font-mono">
              {settings.currencySymbol} {totalRefundsValue.toLocaleString()}
            </p>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950 text-rose-600 rounded-xl text-lg">
            <FiDollarSign />
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Restocked Return Status</p>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">100% Synced</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl text-lg">
            <FiShoppingBag />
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
              placeholder="Search by return #, invoice #, customer..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Return ID</th>
                <th className="py-3.5 px-4">Original Invoice</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Items Returned</th>
                <th className="py-3.5 px-4 text-right">Refund Amount</th>
                <th className="py-3.5 px-4 text-center">Payment Mode</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReturns.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    {r.returnNo}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {r.invoiceNo}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    <div className="flex items-center gap-1.5">
                      <FiUser className="text-slate-400 text-xs" />
                      <span>{r.customerName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {r.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                    {settings.currencySymbol} {r.totalRefundAmount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center uppercase font-bold text-[10px] text-slate-600 dark:text-slate-400">
                    {r.refundMethod === 'cash' ? 'Cash' : 'Store Credit'}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Badge variant="success">Completed</Badge>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => setViewingReturn(r)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"
                    >
                      View Note
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PROCESS RETURN MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Process Sales Return & Refund"
        subtitle="Select the customer's prior invoice and specify items for return"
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
              Confirm Return &amp; Refund
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Original Invoice
            </label>
            <select
              value={selectedInvoiceNo}
              onChange={(e) => handleInvoiceChange(e.target.value)}
              className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {sales.map((s) => (
                <option key={s.id} value={s.invoiceNo}>
                  {s.invoiceNo} — {s.customerName} ({settings.currencySymbol} {s.grandTotal.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Product Returned
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({settings.currencySymbol} {p.sellingPrice.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Return Quantity
              </label>
              <input
                type="number"
                min={1}
                value={returnQty}
                onChange={(e) => setReturnQty(Math.max(1, Number(e.target.value)))}
                className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Refund Method
              </label>
              <select
                value={refundMethod}
                onChange={(e) => setRefundMethod(e.target.value as any)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <option value="cash">Cash Handover</option>
                <option value="store_credit">Store Credit Voucher</option>
              </select>
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-950/60 rounded-xl border border-blue-200 dark:border-blue-900 flex justify-between items-center font-bold">
            <span className="text-blue-900 dark:text-blue-200">Total Refund Payable:</span>
            <span className="text-sm font-mono text-blue-700 dark:text-blue-400">
              {settings.currencySymbol} {(selectedProduct.sellingPrice * returnQty).toLocaleString()}
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Reason for Return
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Expired seal, customer changed mind, damaged pack"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            />
          </div>
        </form>
      </Modal>

      {/* VIEW RETURN DETAILS MODAL */}
      {viewingReturn && (
        <Modal
          isOpen={!!viewingReturn}
          onClose={() => setViewingReturn(null)}
          title={`Sales Return Note: ${viewingReturn.returnNo}`}
          size="sm"
          footer={
            <button
              type="button"
              onClick={() => setViewingReturn(null)}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Close
            </button>
          }
        >
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{viewingReturn.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{viewingReturn.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span>{viewingReturn.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Refund Method:</span>
                <span className="font-bold uppercase text-emerald-600">{viewingReturn.refundMethod}</span>
              </div>
            </div>

            <div>
              <p className="font-bold text-slate-700 dark:text-slate-300 mb-1">Returned Items:</p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border rounded-xl overflow-hidden">
                {viewingReturn.items.map((i, idx) => (
                  <div key={idx} className="p-2.5 flex justify-between bg-white dark:bg-slate-850">
                    <span>{i.quantity}x {i.productName}</span>
                    <span className="font-mono font-bold">
                      {settings.currencySymbol} {i.total.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t flex justify-between items-center font-bold text-sm">
              <span>Total Refunded:</span>
              <span className="text-rose-600 font-mono">
                {settings.currencySymbol} {viewingReturn.totalRefundAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
