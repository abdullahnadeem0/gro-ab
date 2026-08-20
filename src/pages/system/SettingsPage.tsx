import React, { useState } from 'react';
import {
  FiSettings,
  FiSliders,
  FiMoon,
  FiSun,
  FiShoppingBag,
  FiDollarSign,
  FiSave,
  FiCheckCircle,
  FiRefreshCw,
  FiShield,
  FiDatabase,
  FiCheck,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ThemeMode } from '../../types';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, theme, setTheme } = useApp();

  const [shopName, setShopName] = useState(settings.shopName);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [currency, setCurrency] = useState(settings.currency);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [taxRate, setTaxRate] = useState(settings.taxRate);
  const [discountRate, setDiscountRate] = useState(settings.discountRate);
  const [lowStockThreshold, setLowStockThreshold] = useState(settings.lowStockThreshold);
  const [receiptFooter, setReceiptFooter] = useState(settings.receiptFooter);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const themeOptions: { id: ThemeMode; name: string; desc: string; color: string; bg: string }[] = [
    {
      id: 'blue',
      name: 'Blue & White (SaaS Default)',
      desc: 'Primary clean corporate dashboard with blue accents',
      color: '#2563eb',
      bg: '#eff6ff',
    },
    {
      id: 'dark',
      name: 'Dark Mode (Midnight)',
      desc: 'High-contrast dark theme optimized for low-light POS environments',
      color: '#38bdf8',
      bg: '#0f172a',
    },
    {
      id: 'light',
      name: 'Light Professional (Minimalist)',
      desc: 'Ultra clean neutral canvas with high contrast typography',
      color: '#475569',
      bg: '#f8fafc',
    },
    {
      id: 'green',
      name: 'Green Retail (Grocery & Fresh)',
      desc: 'Emerald green palette tailored for grocery supermarkets',
      color: '#10b981',
      bg: '#ecfdf5',
    },
    {
      id: 'purple',
      name: 'Purple Professional (Enterprise)',
      desc: 'Modern indigo and violet executive styling',
      color: '#8b5cf6',
      bg: '#f5f3ff',
    },
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      shopName,
      phone,
      email,
      address,
      currency,
      currencySymbol,
      taxRate: Number(taxRate),
      discountRate: Number(discountRate),
      lowStockThreshold: Number(lowStockThreshold),
      receiptFooter,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetData = () => {
    if (
      window.confirm(
        'Are you sure you want to reset all mock databases to default initial state? All unsaved test data will be refreshed.'
      )
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="System Configurations &amp; Store Settings"
        subtitle="Manage business profile, POS invoice parameters, taxes, themes, and data storage"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Settings' }]}
      />

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <FiCheckCircle className="text-base shrink-0" />
          <span>Store settings and preferences successfully updated and saved to local storage!</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* SECTION 1: THEME SYSTEM */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <FiSliders className="text-blue-500" />
              <span>Multi-Theme Visual Styling Engine</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select your preferred visual design scheme. All dashboard components, tables, buttons, and sidebars update instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {themeOptions.map((opt) => {
              const isSelected = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className={`p-4 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-black/10"
                          style={{ backgroundColor: opt.color }}
                        ></span>
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {opt.name}
                        </span>
                      </div>
                      {isSelected && <FiCheck className="text-blue-600 dark:text-blue-400 font-bold" />}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{opt.desc}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">
                      Live Active
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: STORE PROFILE */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <FiShoppingBag className="text-blue-500" />
              <span>Store Information &amp; Legal Identity</span>
            </h3>
            <p className="text-xs text-slate-500">
              Details printed on sales invoices, POS receipts, and vendor purchase documents
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Store / Shop Trading Name *
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Store Helpline / Phone *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Official Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Physical Shop Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: POS & FINANCIAL CONFIG */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <FiDollarSign className="text-blue-500" />
              <span>Currency &amp; Point of Sale Defaults</span>
            </h3>
            <p className="text-xs text-slate-500">Configure default tax, discount, currency, and receipt footer notes</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Currency Code
              </label>
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Currency Symbol
              </label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full p-2.5 font-bold font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Sales Tax Rate (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full p-2.5 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Low Stock Alert Threshold (Units)
              </label>
              <input
                type="number"
                min={1}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                className="w-full p-2.5 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Receipt Footer Message
              </label>
              <input
                type="text"
                value={receiptFooter}
                onChange={(e) => setReceiptFooter(e.target.value)}
                placeholder="e.g. Thank you for shopping with us! Fresh groceries daily."
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-colors text-xs"
          >
            <FiSave className="text-sm" />
            <span>Save All Configuration Changes</span>
          </button>

          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl transition-colors"
          >
            <FiRefreshCw />
            <span>Reset Demo Data to Factory Defaults</span>
          </button>
        </div>
      </form>
    </div>
  );
};
