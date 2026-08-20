import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { GlobalSearchModal } from './GlobalSearchModal';
import { ReceiptModal } from '../common/ReceiptModal';
import { useApp } from '../../context/AppContext';

interface LayoutProps {
  children?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { sidebarCollapsed, activeSaleReceipt, setActiveSaleReceipt } = useApp();
  const location = useLocation();

  // On POS page, we can give full width focus if desired or standard layout
  const isPOS = location.pathname === '/pos';

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-slate-950 text-[#1E293B] dark:text-slate-100 flex flex-col font-sans antialiased transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar mobileOpen={mobileSidebarOpen} onCloseMobile={() => setMobileSidebarOpen(false)} />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Header */}
        <Header onToggleMobileSidebar={() => setMobileSidebarOpen(true)} />

        {/* Dynamic Page Views */}
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${isPOS ? 'max-w-full' : 'max-w-7xl'} mx-auto w-full`}>
          {children || <Outlet />}
        </main>

        {/* Status Bar / Footer */}
        <footer className="h-8 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse"></span>
              Server Status: <span className="text-green-600 dark:text-green-400 font-bold">ONLINE</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block"></span>
              Database: <span className="text-blue-600 dark:text-blue-400 font-bold">SYNCED</span>
            </span>
          </div>
          <div>
            <span>GrocerPro Retail ERP v4.8.2 • Shift: Active</span>
          </div>
        </footer>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal />

      {/* Global Receipt Modal */}
      <ReceiptModal
        sale={activeSaleReceipt}
        isOpen={!!activeSaleReceipt}
        onClose={() => setActiveSaleReceipt(null)}
      />
    </div>
  );
};

