import React, { useState, useEffect } from 'react';
import { Bell, Search, User as UserIcon, Moon, Sun, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { getEmployees, getNotifications } from '../services/api';

const Header = ({ title, subtitle }) => {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const outletContext = useOutletContext();
  const toggleSidebar = outletContext?.toggleSidebar;

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Theme state - persist in localStorage
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('dayflow_theme');
    if (saved !== null) return saved === 'dark';
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('dayflow_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('dayflow_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    if (user?.id) {
      getNotifications(user.id).then(data => {
        setUnreadCount(data.filter(n => !n.read).length);
      });
    }
  }, [user]);

  useEffect(() => {
    if (searchTerm.trim().length >= 1) {
      getEmployees().then(emps => {
        if (!Array.isArray(emps)) {
          setSearchResults([]);
          return;
        }
        const term = searchTerm.trim().toLowerCase();
        const results = emps.filter(e => 
          (e.name && e.name.toLowerCase().includes(term)) || 
          (e.jobTitle && e.jobTitle.toLowerCase().includes(term)) ||
          (e.department && e.department.toLowerCase().includes(term)) ||
          (e.id && e.id.toLowerCase().includes(term))
        ).slice(0, 5);
        setSearchResults(results);
      }).catch(err => {
        console.error("Search error:", err);
        setSearchResults([]);
      });
    } else {
      setSearchResults([]);
    }
  }, [searchTerm]);

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-100 dark:border-gray-700 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-40 transition-colors duration-200">
      <div className="flex items-center space-x-3">
        {toggleSidebar && (
          <button 
            onClick={toggleSidebar} 
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden text-gray-600 dark:text-gray-300"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white">{title}</h2>
          {subtitle && <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 hidden sm:block">{subtitle}</p>}
        </div>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="relative relative-search-container hidden md:block">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsSearching(true)}
            onBlur={() => setTimeout(() => setIsSearching(false), 200)}
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 bg-gray-50"
          />
          
          {isSearching && searchTerm.length > 1 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50 max-h-64 overflow-y-auto">
              {searchResults.length > 0 ? (
                searchResults.map(result => (
                  <div 
                    key={result.id} 
                    className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer flex flex-col transition-colors"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setIsSearching(false);
                      setSearchTerm('');
                      if (role === 'ADMIN') {
                        navigate(`/admin/employees?search=${encodeURIComponent(result.name)}`);
                      } else {
                        navigate(`/employee/attendance?search=${encodeURIComponent(result.name)}`);
                      }
                    }}
                  >
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{result.name}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{result.jobTitle} • {result.department}</span>
                  </div>
                ))
              ) : (
                <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">No employees found.</div>
              )}
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        
        <button 
          onClick={() => navigate(role === 'ADMIN' ? '/admin/notifications' : '/employee/notifications')}
          className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[9px] text-white font-bold">
              {unreadCount}
            </span>
          )}
        </button>

        <div 
          onClick={() => navigate(role === 'ADMIN' ? '/admin/profile' : '/employee/profile')}
          className="flex items-center space-x-3 border-l border-gray-200 pl-6 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold overflow-hidden border border-gray-200">
            {user?.profilePic ? (
              <img src={user.profilePic} alt="User" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || <UserIcon className="w-5 h-5" />
            )}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-700">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500">{user?.role === 'ADMIN' ? 'Admin' : user?.jobTitle || 'Employee'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
