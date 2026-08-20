import React, { useState } from 'react';
import {
  FiUsers,
  FiPlus,
  FiSearch,
  FiEdit,
  FiTrash2,
  FiPhone,
  FiMail,
  FiCalendar,
  FiShield,
  FiDollarSign,
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { Employee, EmployeeRole } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Pagination } from '../../components/common/Pagination';

export const EmployeesPage: React.FC = () => {
  const { employees, settings, addEmployee, updateEmployee, deleteEmployee } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<EmployeeRole>('Cashier');
  const [salary, setSalary] = useState<number>(35000);
  const [status, setStatus] = useState<'active' | 'inactive' | 'on_leave'>('active');
  const [avatar, setAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80');

  const totalPayroll = employees.reduce((acc, e) => acc + e.salary, 0);

  const openAddModal = () => {
    setEditingEmployee(null);
    setName('');
    setEmail('');
    setPhone('');
    setRole('Cashier');
    setSalary(35000);
    setStatus('active');
    setAvatar('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80');
    setIsModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setName(emp.name);
    setEmail(emp.email);
    setPhone(emp.phone);
    setRole(emp.role);
    setSalary(emp.salary);
    setStatus(emp.status);
    setAvatar(emp.avatar);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('Name and phone are required.');
      return;
    }

    if (editingEmployee) {
      updateEmployee(editingEmployee.id, { name, email, phone, role, salary, status, avatar });
    } else {
      addEmployee({
        name,
        email: email || `${name.toLowerCase().replace(/\s+/g, '')}@almadinagrocers.pk`,
        phone,
        role,
        salary,
        status,
        avatar,
        joiningDate: new Date().toISOString().split('T')[0],
      });
    }

    setIsModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (deletingEmployee) {
      deleteEmployee(deletingEmployee.id);
      setDeletingEmployee(null);
    }
  };

  const filteredEmployees = employees.filter((e) => {
    const matchSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.phone.includes(searchQuery);
    const matchRole = roleFilter === 'all' || e.role === roleFilter;
    return matchSearch && matchRole;
  });

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Staff &amp; Human Resource Management"
        subtitle="Manage store employees, assigned access roles, monthly compensation, and work status"
        breadcrumbs={[{ label: 'Dashboard', link: '/dashboard' }, { label: 'Employees' }]}
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <FiPlus />
            <span>Add New Staff Member</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Store Staff"
          value={employees.length}
          icon={<FiUsers className="text-xl" />}
          color="blue"
          subtitle={`${employees.filter((e) => e.status === 'active').length} on duty active`}
        />

        <StatCard
          title="Total Monthly Payroll"
          value={`${settings.currencySymbol} ${totalPayroll.toLocaleString()}`}
          icon={<FiDollarSign className="text-xl" />}
          color="emerald"
          subtitle="Fixed wage disbursement"
        />

        <StatCard
          title="Role Hierarchy"
          value="5 Role Tiers"
          icon={<FiShield className="text-xl" />}
          color="purple"
          subtitle="Owner, Admin, Manager, Cashier"
        />
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search staff by name, email, phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden text-slate-800 dark:text-white"
        >
          <option value="all">All Roles ({employees.length})</option>
          <option value="Owner">Owner</option>
          <option value="Admin">Admin</option>
          <option value="Manager">Manager</option>
          <option value="Cashier">Cashier</option>
          <option value="Inventory Manager">Inventory Manager</option>
        </select>
      </div>

      {/* Staff Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedEmployees.map((emp) => (
          <div
            key={emp.id}
            className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-all"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={emp.avatar}
                    alt={emp.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{emp.name}</h4>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-bold">
                      {emp.role}
                    </span>
                  </div>
                </div>

                <Badge
                  variant={
                    emp.status === 'active'
                      ? 'success'
                      : emp.status === 'on_leave'
                      ? 'warning'
                      : 'slate'
                  }
                  size="sm"
                >
                  {emp.status === 'on_leave' ? 'ON LEAVE' : emp.status.toUpperCase()}
                </Badge>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                <p className="flex items-center gap-2">
                  <FiPhone className="text-slate-400 text-[11px]" />
                  <span>{emp.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <FiMail className="text-slate-400 text-[11px]" />
                  <span className="truncate">{emp.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <FiCalendar className="text-slate-400 text-[11px]" />
                  <span>Joined: {emp.joiningDate}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Monthly Wage</span>
                <p className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                  {settings.currencySymbol} {emp.salary.toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(emp)}
                  className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title="Edit Staff Member"
                >
                  <FiEdit />
                </button>
                {emp.role !== 'Owner' && (
                  <button
                    type="button"
                    onClick={() => setDeletingEmployee(emp)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Delete Staff Member"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={filteredEmployees.length}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* ADD / EDIT EMPLOYEE MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEmployee ? 'Edit Staff Profile' : 'Register New Employee'}
        subtitle="Staff identity, operational role, and salary tier"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editingEmployee ? 'Update Profile' : 'Register Staff'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Usman Ghani"
              className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Work Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@almadina.pk"
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Designated Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Cashier">Cashier</option>
                <option value="Manager">Manager</option>
                <option value="Inventory Manager">Inventory Manager</option>
                <option value="Admin">Admin</option>
                <option value="Owner">Owner</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Monthly Salary ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={salary}
                onChange={(e) => setSalary(Number(e.target.value))}
                className="w-full p-2 font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Employment Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="active">Active On Duty</option>
                <option value="on_leave">On Approved Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Profile Photo URL
              </label>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://..."
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRM DIALOG */}
      <ConfirmDialog
        isOpen={!!deletingEmployee}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={handleDeleteConfirm}
        title="Remove Staff Member"
        message={`Are you sure you want to remove ${deletingEmployee?.name}?`}
        confirmText="Yes, Remove Staff"
      />
    </div>
  );
};
