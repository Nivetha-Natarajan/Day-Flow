import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, Clock, DollarSign, Bell, LogOut, FileText, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { role, logout } = useAuth();

  const employeeLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/employee/dashboard' },
    { name: 'My Profile', icon: User, path: '/employee/profile' },
    { name: 'Attendance', icon: Clock, path: '/employee/attendance' },
    { name: 'Leave', icon: Calendar, path: '/employee/leave' },
    { name: 'Payroll', icon: DollarSign, path: '/employee/payroll' },
    { name: 'Notifications', icon: Bell, path: '/employee/notifications' },
  ];

  const adminLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Employees', icon: Users, path: '/admin/employees' },
    { name: 'Attendance', icon: Clock, path: '/admin/attendance' },
    { name: 'Leave Approvals', icon: Calendar, path: '/admin/leave-approvals' },
    { name: 'Payroll', icon: DollarSign, path: '/admin/payroll' },
    { name: 'Reports', icon: FileText, path: '/admin/reports' },
    { name: 'Notifications', icon: Bell, path: '/admin/notifications' },
  ];

  const links = role === 'ADMIN' ? adminLinks : employeeLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Drawer */}
      <aside className={`w-64 bg-white dark:bg-gray-800 h-screen shadow-lg flex flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out border-r border-gray-100 dark:border-gray-700 ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400 tracking-tight">DAYFLOW</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">HR Management</p>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden text-gray-500">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 mr-3" />
                {link.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={logout}
            className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
