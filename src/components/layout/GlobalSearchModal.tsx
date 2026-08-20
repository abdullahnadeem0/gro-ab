import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiX,
  FiBox,
  FiUsers,
  FiTruck,
  FiFileText,
  FiDollarSign,
  FiArrowRight,
  FiShoppingCart,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';

export const GlobalSearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, products, customers, suppliers, sales, settings } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const cleanQuery = query.toLowerCase().trim();

  // Filtered results
  const matchedProducts = cleanQuery
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(cleanQuery) ||
          p.sku.toLowerCase().includes(cleanQuery) ||
          p.barcode.includes(cleanQuery) ||
          p.brand.toLowerCase().includes(cleanQuery)
      ).slice(0, 4)
    : [];

  const matchedCustomers = cleanQuery
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(cleanQuery) ||
          c.phone.includes(cleanQuery) ||
          c.email.toLowerCase().includes(cleanQuery)
      ).slice(0, 3)
    : [];

  const matchedSuppliers = cleanQuery
    ? suppliers.filter(
        (s) =>
          s.name.toLowerCase().includes(cleanQuery) ||
          s.company.toLowerCase().includes(cleanQuery)
      ).slice(0, 3)
    : [];

  const matchedSales = cleanQuery
    ? sales.filter(
        (s) =>
          s.invoiceNo.toLowerCase().includes(cleanQuery) ||
          s.customerName.toLowerCase().includes(cleanQuery)
      ).slice(0, 3)
    : [];

  const hasResults =
    matchedProducts.length > 0 ||
    matchedCustomers.length > 0 ||
    matchedSuppliers.length > 0 ||
    matchedSales.length > 0;

  const handleSelect = (path: string) => {
    setIsSearchOpen(false);
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsSearchOpen(false)}
      />

      <div className="flex min-h-full items-start justify-center p-4 pt-16 sm:pt-24">
        <div
          className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input Bar */}
          <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 gap-3">
            <FiSearch className="text-slate-400 text-lg shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, SKUs, customers, suppliers, invoices... (Esc to exit)"
              className="w-full bg-transparent text-sm sm:text-base text-slate-800 dark:text-white placeholder-slate-400 focus:outline-hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                <FiX />
              </button>
            )}
            <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 rounded border border-slate-200 dark:border-slate-700">
              ESC
            </span>
          </div>

          {/* Results Area */}
          <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
            {!cleanQuery && (
              <div>
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Quick Navigation
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { label: 'New POS Sale', path: '/pos', icon: <FiShoppingCart className="text-blue-500" /> },
                    { label: 'All Products', path: '/products', icon: <FiBox className="text-emerald-500" /> },
                    { label: 'Sales Invoices', path: '/sales', icon: <FiFileText className="text-purple-500" /> },
                    { label: 'Customers Ledger', path: '/customers', icon: <FiUsers className="text-amber-500" /> },
                    { label: 'Suppliers Directory', path: '/suppliers', icon: <FiTruck className="text-cyan-500" /> },
                    { label: 'Finance & P&L', path: '/finance/reports', icon: <FiDollarSign className="text-rose-500" /> },
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelect(item.path)}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-left text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
                    >
                      <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {cleanQuery && !hasResults && (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <FiSearch className="text-3xl mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-medium">No results found for &ldquo;{query}&rdquo;</p>
                <p className="text-xs text-slate-400 mt-1">Try searching by product name, SKU, barcode, or invoice #</p>
              </div>
            )}

            {/* Matched Products */}
            {matchedProducts.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <FiBox /> Products ({matchedProducts.length})
                  </span>
                  <button
                    onClick={() => handleSelect('/products')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    View All <FiArrowRight />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {matchedProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleSelect(`/products/${p.id}`)}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/50 dark:hover:bg-slate-800 cursor-pointer border border-transparent hover:border-blue-200 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">{p.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            SKU: {p.sku} | Stock: {p.currentStock} {p.unit}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                          {settings.currencySymbol} {p.sellingPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Matched Customers */}
            {matchedCustomers.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <FiUsers /> Customers ({matchedCustomers.length})
                  </span>
                  <button
                    onClick={() => handleSelect('/customers')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    View All <FiArrowRight />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {matchedCustomers.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleSelect('/customers')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">{c.name}</p>
                        <p className="text-[11px] text-slate-500">{c.phone}</p>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        Total: {settings.currencySymbol} {c.totalPurchases.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Matched Sales */}
            {matchedSales.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <FiFileText /> Invoices ({matchedSales.length})
                  </span>
                  <button
                    onClick={() => handleSelect('/sales')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    View All <FiArrowRight />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {matchedSales.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => handleSelect('/sales')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white font-mono">{s.invoiceNo}</p>
                        <p className="text-[11px] text-slate-500">{s.customerName} &bull; {s.date}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {settings.currencySymbol} {s.grandTotal.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
