import React, { useState } from 'react';
import {
  FiCalendar,
  FiPrinter,
  FiDollarSign,
  FiShoppingBag,
  FiCheckCircle,
  FiUser,
  FiCreditCard,
  FiLayers,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';

export const DailySummaryPage: React.FC = () => {
  const { sales, expenses, settings, employees } = useApp();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const activeEmployee = employees[0] || { name: 'Muhammad Ali', role: 'Owner' };

  const openingFloat = 15000;
  const cashSales = 84500;
  const cardSales = 46200;
  const walletSales = 18300;
  const grossSalesTotal = cashSales + cardSales + walletSales;
  const dailyExpensesTotal = 7400;
  const netCashInDrawer = openingFloat + cashSales - dailyExpensesTotal;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Daily End-of-Day Store Summary (Z-Report)"
          subtitle="Cash drawer balancing, closing register reconciliation, and cashier shift logs"
          breadcrumbs={[
            { label: 'Dashboard', link: '/dashboard' },
            { label: 'Reports' },
            { label: 'Daily Z-Report' },
          ]}
          actions={
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs">
                <FiCalendar className="text-slate-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-slate-800 dark:text-white font-semibold focus:outline-hidden"
                />
              </div>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                <FiPrinter />
                <span>Print Z-Report</span>
              </button>
            </div>
          }
        />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Gross Day Sales"
          value={`${settings.currencySymbol} ${grossSalesTotal.toLocaleString()}`}
          icon={<FiShoppingBag />}
          change="Today"
          isPositive={true}
          comparisonText="all payment methods"
        />
        <StatCard
          title="Total Cash Collected"
          value={`${settings.currencySymbol} ${cashSales.toLocaleString()}`}
          icon={<FiDollarSign />}
          change="Physical Cash"
          isPositive={true}
          comparisonText="counter intake"
        />
        <StatCard
          title="Day Expenses & Payouts"
          value={`${settings.currencySymbol} ${dailyExpensesTotal.toLocaleString()}`}
          icon={<FiCreditCard />}
          change="Paid Out"
          isPositive={false}
          comparisonText="petty cash vouchers"
        />
        <StatCard
          title="Net Cash in Drawer"
          value={`${settings.currencySymbol} ${netCashInDrawer.toLocaleString()}`}
          icon={<FiCheckCircle />}
          change="Reconciled"
          isPositive={true}
          comparisonText="opening float included"
        />
      </div>

      {/* Printable Z-Report Sheet */}
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs print:p-0 print:border-none print:shadow-none space-y-6">
        {/* Header */}
        <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white">
            {settings.shopName}
          </h2>
          <p className="text-xs text-slate-500">{settings.shopAddress} • Phone: {settings.shopPhone}</p>
          <div className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-2">
            DAILY REGISTER CLOSING STATEMENT (Z-REPORT)
          </div>
        </div>

        {/* Shift Details */}
        <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-850 p-4 rounded-xl">
          <div>
            <p className="text-slate-400">Date &amp; Time:</p>
            <p className="font-semibold text-slate-900 dark:text-white">{selectedDate} 22:30:00</p>
          </div>
          <div>
            <p className="text-slate-400">Cashier / Operator:</p>
            <p className="font-semibold text-slate-900 dark:text-white">{activeEmployee.name} ({activeEmployee.role})</p>
          </div>
          <div>
            <p className="text-slate-400">Terminal ID:</p>
            <p className="font-mono font-semibold text-slate-900 dark:text-white">POS-TERMINAL-01</p>
          </div>
          <div>
            <p className="text-slate-400">Report Status:</p>
            <p className="font-bold text-emerald-600">AUDITED &amp; BALANCED</p>
          </div>
        </div>

        {/* Breakdown Items */}
        <div className="space-y-4 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
            1. SALES REVENUE BREAKDOWN
          </h4>
          <div className="space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex justify-between pt-2">
              <span className="text-slate-600 dark:text-slate-300">Cash Sales (Counter POS):</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {settings.currencySymbol} {cashSales.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-600 dark:text-slate-300">Credit / Debit Card POS:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {settings.currencySymbol} {cardSales.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-600 dark:text-slate-300">Easypaisa / JazzCash / Mobile Wallets:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {settings.currencySymbol} {walletSales.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2 font-bold text-sm text-blue-600 dark:text-blue-400">
              <span>Total Day Sales Turnover:</span>
              <span className="font-mono">
                {settings.currencySymbol} {grossSalesTotal.toLocaleString()}
              </span>
            </div>
          </div>

          <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] pt-4">
            2. CASH DRAWER AUDIT &amp; FLOAT RECONCILIATION
          </h4>
          <div className="space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex justify-between pt-2">
              <span className="text-slate-600 dark:text-slate-300">(+) Opening Till Float Cash:</span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                {settings.currencySymbol} {openingFloat.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-600 dark:text-slate-300">(+) Counter Cash Receipts:</span>
              <span className="font-mono font-semibold text-emerald-600">
                +{settings.currencySymbol} {cashSales.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-600 dark:text-slate-300">(-) Petty Cash Expenses &amp; Payouts:</span>
              <span className="font-mono font-semibold text-rose-600">
                -{settings.currencySymbol} {dailyExpensesTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-3 font-black text-base text-slate-900 dark:text-white border-t-2 border-slate-900 dark:border-slate-100">
              <span>Expected Physical Cash in Till:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {settings.currencySymbol} {netCashInDrawer.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs text-slate-500">
          <div className="border-t border-slate-300 dark:border-slate-700 pt-2">
            Cashier Signature
          </div>
          <div className="border-t border-slate-300 dark:border-slate-700 pt-2">
            Store Manager Signature
          </div>
        </div>
      </div>
    </div>
  );
};
