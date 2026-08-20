import React, { useState } from 'react';
import {
  FiBox,
  FiTrendingUp,
  FiLayers,
  FiPrinter,
  FiDownloadCloud,
  FiSearch,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const ProductReportsPage: React.FC = () => {
  const { products, categories, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  // Top products chart
  const topProductsChart = products.slice(0, 7).map((p) => ({
    name: p.name.length > 15 ? p.name.slice(0, 15) + '...' : p.name,
    sellingPrice: p.sellingPrice,
    cost: p.purchasePrice,
    margin: p.sellingPrice - p.purchasePrice,
  }));

  const handlePrint = () => {
    window.print();
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Product Performance &amp; Margins Report"
          subtitle="Analyze high-margin grocery SKUs, velocity of inventory, and category contributions"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Reports' },
            { label: 'Product Reports' },
          ]}
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl shadow-xs hover:bg-slate-50"
              >
                <FiPrinter />
                <span>Print Report</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                <FiDownloadCloud />
                <span>Export CSV</span>
              </button>
            </div>
          }
        />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Active SKUs"
          value={products.length}
          icon={<FiBox />}
          change="+6 new"
          isPositive={true}
          comparisonText="catalog expansion"
        />
        <StatCard
          title="Active Categories"
          value={categories.length}
          icon={<FiLayers />}
          change="100% stocked"
          isPositive={true}
          comparisonText="aisle coverage"
        />
        <StatCard
          title="Average Product Margin"
          value="24.8%"
          icon={<FiTrendingUp />}
          change="+2.4%"
          isPositive={true}
          comparisonText="gross margin yield"
        />
      </div>

      {/* Margins Bar Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Top Products Margin Analysis</h3>
          <p className="text-xs text-slate-500">Retail price vs procurement cost spread</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProductsChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip />
              <Bar dataKey="sellingPrice" name="Selling Price" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cost" name="Cost Price" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Product Yield Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product report..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Product Name</th>
                <th className="py-3.5 px-4">Brand</th>
                <th className="py-3.5 px-4 text-right">Cost Price</th>
                <th className="py-3.5 px-4 text-right">Selling Price</th>
                <th className="py-3.5 px-4 text-right">Profit / Unit</th>
                <th className="py-3.5 px-4 text-center">Margin %</th>
                <th className="py-3.5 px-4 text-center">Current Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.map((p) => {
                const profit = p.sellingPrice - p.purchasePrice;
                const marginPct = p.sellingPrice > 0 ? Math.round((profit / p.sellingPrice) * 100) : 0;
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
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">{p.brand}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">
                      {settings.currencySymbol} {p.purchasePrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-blue-600">
                      {settings.currencySymbol} {p.sellingPrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                      +{settings.currencySymbol} {profit.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-mono">
                        {marginPct}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold">
                      {p.currentStock} {p.unit}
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
