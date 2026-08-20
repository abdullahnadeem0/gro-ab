import React from 'react';
import { FiPrinter, FiX, FiCheckCircle } from 'react-icons/fi';
import { Sale } from '../../types';
import { useApp } from '../../context/AppContext';

interface ReceiptModalProps {
  sale: Sale | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ sale, isOpen, onClose }) => {
  const { settings } = useApp();

  if (!isOpen || !sale) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar with actions */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
              <FiCheckCircle className="text-base" />
              <span>Sales Receipt Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                <FiPrinter className="text-sm" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 dark:hover:text-white dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <FiX className="text-base" />
              </button>
            </div>
          </div>

          {/* Printable Receipt Body */}
          <div id="printable-receipt" className="p-6 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans text-xs">
            {/* Store Header */}
            <div className="text-center pb-4 border-b border-dashed border-slate-300 dark:border-slate-700 space-y-1">
              <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white uppercase">
                {settings.shopName}
              </h2>
              <p className="text-slate-500 dark:text-slate-400">{settings.address}</p>
              <p className="text-slate-500 dark:text-slate-400 font-mono">Tel: {settings.phone}</p>
              <div className="inline-block px-2 py-0.5 mt-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded font-semibold text-[11px]">
                POS TAX INVOICE
              </div>
            </div>

            {/* Invoice Meta */}
            <div className="py-3 border-b border-dashed border-slate-300 dark:border-slate-700 grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">Invoice: </span>
                <span className="font-mono">{sale.invoiceNo}</span>
              </div>
              <div className="text-right">
                <span className="font-semibold text-slate-900 dark:text-white">Date: </span>
                <span>{sale.date}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">Customer: </span>
                <span>{sale.customerName}</span>
              </div>
              <div className="text-right">
                <span className="font-semibold text-slate-900 dark:text-white">Cashier: </span>
                <span>{sale.cashierName.split(' ')[0]}</span>
              </div>
            </div>

            {/* Items Table */}
            <div className="py-3 border-b border-dashed border-slate-300 dark:border-slate-700">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <th className="pb-1.5">Item</th>
                    <th className="pb-1.5 text-center">Qty</th>
                    <th className="pb-1.5 text-right">Price</th>
                    <th className="pb-1.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {sale.items.map((item, idx) => (
                    <tr key={idx} className="py-1.5">
                      <td className="py-1.5 pr-2 font-medium text-slate-800 dark:text-slate-200">
                        {item.productName}
                      </td>
                      <td className="py-1.5 text-center font-mono">{item.quantity}</td>
                      <td className="py-1.5 text-right font-mono">{item.unitPrice.toLocaleString()}</td>
                      <td className="py-1.5 text-right font-mono font-semibold text-slate-900 dark:text-white">
                        {item.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Calculation Totals */}
            <div className="py-3 border-b border-dashed border-slate-300 dark:border-slate-700 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal:</span>
                <span className="font-mono">{settings.currencySymbol} {sale.subtotal.toLocaleString()}</span>
              </div>
              {sale.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount:</span>
                  <span className="font-mono">- {settings.currencySymbol} {sale.discountAmount.toLocaleString()}</span>
                </div>
              )}
              {sale.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Sales Tax ({settings.taxRate}%):</span>
                  <span className="font-mono">{settings.currencySymbol} {sale.taxAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
                <span>Grand Total:</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">
                  {settings.currencySymbol} {sale.grandTotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 pt-1">
                <span>Payment Method:</span>
                <span className="uppercase font-semibold text-slate-700 dark:text-slate-300">
                  {sale.paymentMethod.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Barcode & Footer */}
            <div className="pt-4 text-center space-y-2">
              <div className="flex flex-col items-center justify-center">
                <div className="font-mono tracking-widest text-lg font-bold py-1 px-4 bg-slate-100 dark:bg-slate-800 rounded">
                  * {sale.invoiceNo} *
                </div>
                <div className="flex gap-0.5 mt-1 h-8 items-center justify-center">
                  {[4,2,3,1,4,2,1,3,2,4,1,2,3,1,2,4,2,3,1,2,4,1,3,2,1,4].map((w, i) => (
                    <div
                      key={i}
                      className="bg-slate-800 dark:bg-slate-300 h-full"
                      style={{ width: `${w}px` }}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                {settings.invoiceFooterText}
              </p>
              <p className="text-[10px] text-slate-400">
                Powered by GroceryMaster Pro Retail Software
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
