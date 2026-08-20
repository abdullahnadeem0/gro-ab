import React, { useState } from 'react';
import {
  FiPrinter,
  FiSearch,
  FiSliders,
  FiCheckSquare,
  FiSquare,
  FiTag,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';

export const BarcodesPage: React.FC = () => {
  const { products, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(
    products.slice(0, 8).map((p) => p.id)
  );
  const [copiesPerItem, setCopiesPerItem] = useState(2);
  const [labelSize, setLabelSize] = useState<'standard' | 'compact' | 'shelf'>('standard');
  const [includePrice, setIncludePrice] = useState(true);
  const [includeBarcodeNumber, setIncludeBarcodeNumber] = useState(true);
  const [includeStoreName, setIncludeStoreName] = useState(true);

  const toggleSelect = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedProductIds(products.map((p) => p.id));
  };

  const clearSelection = () => {
    setSelectedProductIds([]);
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery)
  );

  const selectedProducts = products.filter((p) => selectedProductIds.includes(p.id));

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Barcode & Shelf Label Generator"
          subtitle="Generate and print standardized EAN-13 / Code-128 retail shelf labels and price stickers"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Products', link: '/products' },
            { label: 'Barcode Print' },
          ]}
          actions={
            <button
              type="button"
              onClick={handlePrint}
              disabled={selectedProducts.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              <FiPrinter />
              <span>Print Barcode Sheet ({selectedProducts.length * copiesPerItem} Labels)</span>
            </button>
          }
        />
      </div>

      {/* Control Panel (Hidden during print) */}
      <div className="print:hidden grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Product Selection Box */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products to print labels..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={selectAll}
                className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={clearSelection}
                className="px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800">
            {filteredProducts.map((p) => {
              const isSelected = selectedProductIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => toggleSelect(p.id)}
                  className={`p-2.5 flex items-center justify-between rounded-xl cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-medium'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button type="button" className="text-base text-blue-600 dark:text-blue-400">
                      {isSelected ? <FiCheckSquare /> : <FiSquare className="text-slate-400" />}
                    </button>
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-8 h-8 rounded-lg object-cover bg-slate-100 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="text-xs font-semibold leading-tight line-clamp-1">{p.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {p.sku} • {p.barcode}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                      {settings.currencySymbol} {p.sellingPrice.toLocaleString()}
                    </p>
                    <span className="text-[10px] text-slate-400">{p.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Print Formatting Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <FiSliders className="text-blue-600 text-base" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Print Template Settings</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Sticker Label Format
              </label>
              <select
                value={labelSize}
                onChange={(e) => setLabelSize(e.target.value as any)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="standard">Standard Price Tag (50mm &times; 30mm)</option>
                <option value="compact">Compact Barcode (38mm &times; 25mm)</option>
                <option value="shelf">Shelf Talker Edge (70mm &times; 35mm)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Copies per Selected Item
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={copiesPerItem}
                onChange={(e) => setCopiesPerItem(Math.max(1, Number(e.target.value)))}
                className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePrice}
                  onChange={(e) => setIncludePrice(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span className="text-slate-700 dark:text-slate-300">Show Retail Selling Price</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBarcodeNumber}
                  onChange={(e) => setIncludeBarcodeNumber(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span className="text-slate-700 dark:text-slate-300">Display Human-Readable Barcode Digits</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeStoreName}
                  onChange={(e) => setIncludeStoreName(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span className="text-slate-700 dark:text-slate-300">Print Store Header Banner ({settings.shopName})</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Sheet View */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs print:p-0 print:border-none print:shadow-none">
        <div className="print:hidden flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Live Print Preview Sheet ({selectedProducts.length * copiesPerItem} items)
          </span>
          <span className="text-xs text-blue-600 font-medium">Standard A4 Thermal Grid</span>
        </div>

        {selectedProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <FiTag className="text-4xl mx-auto mb-2 text-slate-300" />
            <p className="text-xs">No items selected to print. Select items above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-4 gap-3 print:gap-2">
            {selectedProducts.flatMap((p) =>
              Array.from({ length: copiesPerItem }).map((_, idx) => (
                <div
                  key={`${p.id}-${idx}`}
                  className="p-3 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-white text-slate-900 flex flex-col items-center justify-between text-center print:border-black print:border-solid print:rounded-none"
                >
                  {includeStoreName && (
                    <p className="text-[9px] font-extrabold uppercase tracking-tight text-slate-600 print:text-black">
                      {settings.shopName}
                    </p>
                  )}
                  <p className="text-[11px] font-bold leading-tight line-clamp-2 my-1 text-black">
                    {p.name}
                  </p>

                  {/* Visual Barcode bars */}
                  <div className="my-1.5 flex flex-col items-center">
                    <div className="h-9 w-40 flex items-center justify-center gap-0.5 px-2 bg-white">
                      {[1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3].map(
                        (w, barIdx) => (
                          <div
                            key={barIdx}
                            className="h-full bg-black"
                            style={{ width: `${w * 1.5}px` }}
                          />
                        )
                      )}
                    </div>
                    {includeBarcodeNumber && (
                      <p className="text-[9px] font-mono font-bold tracking-widest text-black mt-0.5">
                        {p.barcode}
                      </p>
                    )}
                  </div>

                  {includePrice && (
                    <div className="mt-1 pt-1 border-t border-slate-200 w-full flex items-center justify-between px-1">
                      <span className="text-[9px] font-bold text-slate-500 font-mono">{p.sku}</span>
                      <span className="text-xs font-black text-black font-mono">
                        {settings.currencySymbol} {p.sellingPrice.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
