import React from 'react';
import { FiCheck } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { ThemeOption } from '../../types';

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useApp();

  const themes: { id: ThemeOption; name: string; desc: string; colors: string[] }[] = [
    {
      id: 'blue-white',
      name: 'Blue & White',
      desc: 'Standard commercial SaaS enterprise theme',
      colors: ['#2563eb', '#3b82f6', '#eff6ff', '#ffffff'],
    },
    {
      id: 'dark',
      name: 'Dark Mode',
      desc: 'High contrast eye-safe night palette',
      colors: ['#0f172a', '#1e293b', '#38bdf8', '#334155'],
    },
    {
      id: 'light-pro',
      name: 'Light Professional',
      desc: 'Minimalist clean slate monochrome aesthetic',
      colors: ['#334155', '#475569', '#f8fafc', '#ffffff'],
    },
    {
      id: 'green-retail',
      name: 'Green Retail',
      desc: 'Fresh organic supermart & grocery theme',
      colors: ['#16a34a', '#22c55e', '#f0fdf4', '#ffffff'],
    },
    {
      id: 'purple-pro',
      name: 'Purple Professional',
      desc: 'Modern retail luxury ERP styling',
      colors: ['#9333ea', '#a855f7', '#faf5ff', '#ffffff'],
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {themes.map((t) => {
        const isSelected = theme === t.id;
        return (
          <div
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
              isSelected
                ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/20 dark:bg-blue-950/20 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1.5">
                  {t.colors.map((c, i) => (
                    <span
                      key={i}
                      className="w-5 h-5 rounded-full border border-white dark:border-slate-800 shadow-xs"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              {isSelected && (
                <span className="p-1 bg-blue-600 text-white rounded-full text-xs">
                  <FiCheck />
                </span>
              )}
            </div>

            <h4 className="font-bold text-slate-900 dark:text-white text-sm">{t.name}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.desc}</p>
          </div>
        );
      })}
    </div>
  );
};
