import React, { useState } from 'react';
import {
  FiBell,
  FiCheckCircle,
  FiAlertTriangle,
  FiShoppingBag,
  FiTruck,
  FiDollarSign,
  FiTrash2,
  FiCheck,
  FiInfo,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationAsRead, clearAllNotifications } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'stock' | 'sales' | 'finance'>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'stock') return n.type === 'stock_alert';
    if (filter === 'sales') return n.type === 'sale';
    if (filter === 'finance') return n.type === 'expense' || n.type === 'payment';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'stock_alert':
        return <FiAlertTriangle className="text-amber-500 text-lg" />;
      case 'sale':
        return <FiShoppingBag className="text-blue-500 text-lg" />;
      case 'purchase':
        return <FiTruck className="text-purple-500 text-lg" />;
      case 'expense':
      case 'payment':
        return <FiDollarSign className="text-rose-500 text-lg" />;
      default:
        return <FiInfo className="text-slate-500 text-lg" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Notification Center &amp; Alerts"
        subtitle="System alerts, low inventory warnings, POS transactions, and financial updates"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Notifications' }]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearAllNotifications}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl hover:bg-rose-100 transition-colors"
            >
              <FiTrash2 />
              <span>Clear All</span>
            </button>
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All ({notifications.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors ${
            filter === 'unread'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Unread ({unreadCount})
        </button>

        <button
          type="button"
          onClick={() => setFilter('stock')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors ${
            filter === 'stock'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Stock Warnings
        </button>

        <button
          type="button"
          onClick={() => setFilter('sales')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors ${
            filter === 'sales'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Sales Checkouts
        </button>

        <button
          type="button"
          onClick={() => setFilter('finance')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors ${
            filter === 'finance'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Finance &amp; Expenses
        </button>
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {filteredNotifications.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FiBell className="text-4xl mx-auto mb-2 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-semibold">No notifications in this category</p>
            <p className="text-xs text-slate-500 mt-1">You are completely up to date with store operations.</p>
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                !notif.read
                  ? 'bg-blue-50/40 dark:bg-blue-950/20'
                  : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs shrink-0 mt-0.5">
                  {getIcon(notif.type)}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">{notif.title}</h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                    {notif.timestamp}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationAsRead(notif.id)}
                    className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="Mark as read"
                  >
                    <FiCheck />
                    <span>Read</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
