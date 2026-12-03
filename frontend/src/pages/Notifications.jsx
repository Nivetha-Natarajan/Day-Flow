import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification, addNotification } from '../services/api';
import { Bell, Check, Trash2, CheckCircle, Info, Send } from 'lucide-react';

const Notifications = () => {
  const { user, role } = useAuth();
  const isAdmin = role === 'ADMIN';
  const [notifications, setNotifications] = useState([]);
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);

  const fetchNotifications = () => {
    // Both Admin and Employee get their notifications, and system 'ALL' notifications
    getNotifications(user?.id || 'EMP001').then(data => {
      // Add a virtual 'isRead' property for easier UI handling
      const mapped = data.map(n => ({
        ...n,
        isRead: n.userId === 'ALL' ? (n.readBy || []).includes(user?.id || 'EMP001') : n.read
      }));
      setNotifications(mapped);
    });
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const handleMarkAsRead = async (id) => {
    await markNotificationRead(id, user?.id || 'EMP001');
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllAsRead = async () => {
    await markAllNotificationsRead(user?.id || 'EMP001');
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = formData.get('title');
    const description = formData.get('description');
    
    try {
      await addNotification('ALL', title, description, 'info');
      setShowAnnounceModal(false);
      fetchNotifications();
    } catch (err) {
      alert("Error sending announcement");
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Notifications" subtitle="Stay updated with your latest alerts and announcements" />
      
      <div className="p-8 max-w-4xl mx-auto w-full space-y-6">
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg text-primary-600 mr-4 relative">
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                  {unreadCount}
                </span>
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Your Notifications</h3>
              <p className="text-sm text-gray-500">You have {unreadCount} unread messages</p>
            </div>
          </div>
          <div className="flex space-x-3">
            {isAdmin && (
              <button 
                onClick={() => setShowAnnounceModal(true)}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors shadow-sm"
              >
                <Send className="w-4 h-4 mr-2" /> Send Announcement
              </button>
            )}
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="flex items-center px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors"
              >
                <Check className="w-4 h-4 mr-2" /> Mark all as read
              </button>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {notifications.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`p-6 flex items-start transition-colors ${
                    notification.isRead 
                      ? 'bg-white dark:bg-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-800' 
                      : 'bg-indigo-50/40 dark:bg-slate-800/90 border-l-4 border-primary-500 hover:bg-indigo-50/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className={`mt-1 mr-4 flex-shrink-0 ${notification.type === 'success' ? 'text-green-500 dark:text-green-400' : 'text-primary-500 dark:text-primary-400'}`}>
                    {notification.type === 'success' ? <CheckCircle className="w-6 h-6" /> : <Info className="w-6 h-6" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <h4 className={`text-sm ${notification.isRead ? 'font-medium text-gray-800 dark:text-gray-200' : 'font-bold text-gray-900 dark:text-white'}`}>
                          {notification.title}
                        </h4>
                        {notification.userId === 'ALL' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
                            Company Wide
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 dark:text-gray-400 whitespace-nowrap ml-4">
                        {notification.time}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                      {notification.description}
                    </p>
                    
                    <div className="mt-4 flex items-center space-x-4">
                      {!notification.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                        >
                          Mark as read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="text-xs font-medium text-red-500 hover:text-red-700 flex items-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <Bell className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
              <p className="mt-1 text-sm text-gray-500">You have no new notifications right now.</p>
            </div>
          )}
        </div>

      </div>

      {/* Announce Modal */}
      {showAnnounceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Send Company Announcement</h3>
            <p className="text-sm text-gray-500 mb-4">This notification will be sent to all active employees.</p>
            <form onSubmit={handleSendAnnouncement} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" name="title" required placeholder="e.g. System Maintenance" className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea name="description" required rows="3" placeholder="Enter the announcement message..." className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500"></textarea>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setShowAnnounceModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-medium flex items-center"
                >
                  <Send className="w-4 h-4 mr-2" /> Send to All
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Notifications;
