import React, { useState } from 'react';
import {
  FiBox,
  FiDollarSign,
  FiAlertTriangle,
  FiPrinter,
  FiDownloadCloud,
  FiSearch,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';

export const InventoryReportsPage: React.FC = () => {
  const { products, categories, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const totalCostValuation = products.reduce((sum, p) => sum + p.purchasePrice * p.currentStock, 0);
  const totalRetailValuation = products.reduce((sum, p) => sum + p.sellingPrice * p.currentStock, 0);
  const expectedGrossProfit = totalRetailValuation - totalCostValuation;
  const lowStockCount = products.filter((p) => p.status === 'low-stock').length;
  const outOfStockCount = products.filter((p) => p.status === 'out-of-stock').length;

  const handlePrint = () => {
    window.print();
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Inventory Valuation &amp; Stock Audit Report"
          subtitle="Comprehensive balance sheet asset value of on-hand grocery warehouse stock"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Reports' },
            { label: 'Inventory Reports' },
          ]}
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl shadow-xs hover:bg-slate-50"
              >
                <FiPrinter />
                <span>Print Valuation</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                <FiDownloadCloud />
                <span>Export Audit CSV</span>
              </button>
            </div>
          }
        />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Stock Holding Cost"
          value={`${settings.currencySymbol} ${totalCostValuation.toLocaleString()}`}
          icon={<FiDollarSign />}
          change="Asset Value"
          isPositive={true}
          comparisonText="cost basis valuation"
        />
        <StatCard
          title="Total Retail Realizable Value"
          value={`${settings.currencySymbol} ${totalRetailValuation.toLocaleString()}`}
          icon={<FiBox />}
          change={`+${settings.currencySymbol} ${expectedGrossProfit.toLocaleString()} profit`}
          isPositive={true}
          comparisonText="at current shelf price"
        />
        <StatCard
          title="Low Stock Reorders Needed"
          value={lowStockCount}
          icon={<FiAlertTriangle />}
          change={`${lowStockCount} SKUs`}
          isPositive={false}
          comparisonText="below safety margin"
        />
        <StatCard
          title="Out of Stock Depletion"
          value={outOfStockCount}
          icon={<FiBox />}
          change="Immediate PO required"
          isPositive={false}
          comparisonText="zero balance"
        />
      </div>

      {/* Valuation Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inventory audit report..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Total Inventory Value: {settings.currencySymbol} {totalCostValuation.toLocaleString()}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Product Name</th>
                <th className="py-3.5 px-4">SKU / Code</th>
                <th className="py-3.5 px-4 text-center">On-Hand Quantity</th>
                <th className="py-3.5 px-4 text-right">Unit Cost</th>
                <th className="py-3.5 px-4 text-right">Total Cost Value</th>
                <th className="py-3.5 px-4 text-right">Total Retail Value</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.map((p) => {
                const totalCost = p.purchasePrice * p.currentStock;
                const totalRetail = p.sellingPrice * p.currentStock;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-7 h-7 rounded-md object-cover bg-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <span>{p.name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-600 dark:text-slate-400">
                      {p.sku}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold">
                      <span className={p.currentStock <= p.minStock ? 'text-amber-600' : 'text-slate-900 dark:text-white'}>
                        {p.currentStock} {p.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">
                      {settings.currencySymbol} {p.purchasePrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      {settings.currencySymbol} {totalCost.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-blue-600">
                      {settings.currencySymbol} {totalRetail.toLocaleString()}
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
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
