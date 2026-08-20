import React, { useState } from 'react';
import {
  FiShield,
  FiCheck,
  FiX,
  FiUsers,
  FiLock,
  FiInfo,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { RolePermission } from '../../types';

export const StaffRolesPage: React.FC = () => {
  const { rolePermissions, togglePermission, employees } = useApp();
  const [selectedRole, setSelectedRole] = useState<RolePermission['role']>('Cashier');

  const activeRoleData =
    rolePermissions.find((r) => r.role === selectedRole) || rolePermissions[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Roles & Access Permissions Matrix"
        subtitle="Configure granular RBAC permissions across POS, inventory, finance, and settings"
        breadcrumbs={[
          { label: 'Dashboard', link: '/dashboard' },
          { label: 'Employees', link: '/employees' },
          { label: 'Roles & Permissions' },
        ]}
      />

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(['Owner', 'Admin', 'Manager', 'Cashier', 'Inventory Manager'] as const).map((r) => {
          const isSelected = selectedRole === r;
          const staffCount = employees.filter((e) => e.role === r).length;

          return (
            <button
              key={r}
              type="button"
              onClick={() => setSelectedRole(r)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <FiShield
                  className={`text-lg ${
                    isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                  }`}
                />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {staffCount} staff
                </span>
              </div>
              <p
                className={`font-bold text-xs ${
                  isSelected ? 'text-blue-900 dark:text-blue-200' : 'text-slate-900 dark:text-white'
                }`}
              >
                {r}
              </p>
            </button>
          );
        })}
      </div>

      {/* Permissions Breakdown Cards */}
      <div className="space-y-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              Editing Permissions for: <span className="text-blue-600 dark:text-blue-400">{selectedRole}</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{activeRoleData?.description}</p>
          </div>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline-flex items-center gap-1">
            <FiInfo /> Changes persist automatically to local state
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeRoleData?.permissions.map((cat) => (
            <div
              key={cat.category}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs"
            >
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-800 mb-3 flex items-center justify-between">
                <span>{cat.category}</span>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-full">
                  {cat.rights.filter((rt) => rt.granted).length} / {cat.rights.length} Allowed
                </span>
              </h4>

              <div className="space-y-2">
                {cat.rights.map((right) => (
                  <div
                    key={right.id}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors text-xs"
                  >
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {right.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePermission(selectedRole, cat.category, right.id)}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-all ${
                        right.granted
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {right.granted ? (
                        <>
                          <FiCheck className="text-xs" />
                          <span>Enabled</span>
                        </>
                      ) : (
                        <>
                          <FiX className="text-xs" />
                          <span>Disabled</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
