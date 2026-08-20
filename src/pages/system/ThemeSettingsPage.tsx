import React from 'react';
import {
  FiCheck,
  FiMoon,
  FiSun,
  FiLayout,
  FiDroplet,
  FiSliders,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { ThemeMode } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';

export const ThemeSettingsPage: React.FC = () => {
  const { theme, setTheme, settings } = useApp();

  const themes: {
    id: ThemeMode;
    name: string;
    description: string;
    primaryColor: string;
    bgPreview: string;
    cardBg: string;
    badge: string;
  }[] = [
    {
      id: 'theme-blue-white',
      name: 'Blue & White (Default SaaS)',
      description: 'Clean enterprise interface with rich royal blue accents and crisp white surfaces.',
      primaryColor: '#2563eb',
      bgPreview: '#f8fafc',
      cardBg: '#ffffff',
      badge: 'Recommended',
    },
    {
      id: 'theme-dark',
      name: 'Dark Midnight ERP',
      description: 'High-contrast midnight slate background engineered for cashier night shifts.',
      primaryColor: '#3b82f6',
      bgPreview: '#0f172a',
      cardBg: '#1e293b',
      badge: 'Eye Saver',
    },
    {
      id: 'theme-light-pro',
      name: 'Light Minimalist Professional',
      description: 'Neutral gray palette with high legibility and subdued border styling.',
      primaryColor: '#0284c7',
      bgPreview: '#f1f5f9',
      cardBg: '#ffffff',
      badge: 'Clean UI',
    },
    {
      id: 'theme-green-retail',
      name: 'Green Retail Organic',
      description: 'Fresh emerald and forest green accents tailored for organic grocery marts.',
      primaryColor: '#059669',
      bgPreview: '#f0fdf4',
      cardBg: '#ffffff',
      badge: 'Organic Mart',
    },
    {
      id: 'theme-purple-pro',
      name: 'Purple Supermarket Luxe',
      description: 'Modern violet palette with premium retail branding for hypermarkets.',
      primaryColor: '#7c3aed',
      bgPreview: '#faf5ff',
      cardBg: '#ffffff',
      badge: 'Supermarket',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Theme &amp; Appearance Customizer"
        subtitle="Select store styling, color archetypes, dark mode preferences, and workspace density"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'System' },
          { label: 'Theme Settings' },
        ]}
      />

      {/* Theme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {themes.map((t) => {
          const isSelected = theme === t.id;

          return (
            <div
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'border-blue-600 bg-white dark:bg-slate-900 shadow-md ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Visual Palette Preview Bar */}
                <div
                  className="h-20 rounded-xl p-3 mb-4 flex flex-col justify-between border border-slate-200/60 dark:border-slate-700/60 shadow-inner"
                  style={{ backgroundColor: t.bgPreview }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: t.primaryColor }}
                    />
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/80 dark:bg-black/60 text-slate-800 dark:text-slate-200">
                      {t.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="h-4 w-16 rounded-md shadow-xs"
                      style={{ backgroundColor: t.cardBg }}
                    />
                    <div
                      className="h-4 w-8 rounded-md"
                      style={{ backgroundColor: t.primaryColor }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.name}
                  </h3>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">
                      <FiCheck />
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  {t.description}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTheme(t.id);
                }}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {isSelected ? 'Active Theme' : 'Apply Theme'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Workspace Display Preferences */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FiLayout className="text-blue-600" />
          <span>Interface Display &amp; Density Preferences</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800 dark:text-white">Active Font Scaling</p>
              <p className="text-slate-500 mt-0.5">Optimized 14px/16px baseline for grocery barcode readability</p>
            </div>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">100% Standard</span>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800 dark:text-white">Local Currency Format</p>
              <p className="text-slate-500 mt-0.5">Pakistani Rupee (Rs. / PKR) accounting format</p>
            </div>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{settings.currencySymbol}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
