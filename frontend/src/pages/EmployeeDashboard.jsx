import React from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Clock, Calendar as CalendarIcon, FileText, User, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
  </div>
);

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Dashboard" subtitle={`Good Morning, ${user?.name || 'Employee'}. Here's your work summary for today.`} />
      
      <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
        
        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/employee/profile" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
            <div className="p-3 rounded-lg bg-blue-500">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Profile</h3>
              <p className="text-sm text-gray-500 font-medium">View details</p>
            </div>
          </Link>
          
          <Link to="/employee/attendance" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
            <div className="p-3 rounded-lg bg-green-500">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Attendance</h3>
              <p className="text-sm text-gray-500 font-medium">Check in/out</p>
            </div>
          </Link>

          <Link to="/employee/leave" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
            <div className="p-3 rounded-lg bg-purple-500">
              <CalendarIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Leave Requests</h3>
              <p className="text-sm text-gray-500 font-medium">Apply for leave</p>
            </div>
          </Link>

          <button onClick={logout} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow text-left">
            <div className="p-3 rounded-lg bg-red-500">
              <LogOut className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Logout</h3>
              <p className="text-sm text-gray-500 font-medium">Sign out securely</p>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Attendance Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Today's Attendance</h3>
            <div className="flex flex-col sm:flex-row items-center justify-around p-6 bg-gray-50 rounded-lg">
              <div className="text-center mb-4 sm:mb-0">
                <p className="text-sm text-gray-500">Check In</p>
                <p className="text-xl font-bold text-gray-800">09:05 AM</p>
              </div>
              <div className="h-12 w-px bg-gray-300 hidden sm:block"></div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Check Out</p>
                <p className="text-xl font-bold text-gray-800">--:--</p>
              </div>
            </div>
            <div className="mt-6 flex justify-center space-x-4">
              <button disabled className="px-6 py-2 bg-gray-200 text-gray-500 rounded-lg font-medium cursor-not-allowed">Checked In</button>
              <button className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors shadow-sm">Check Out</button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[
                { title: 'Leave request submitted', time: '2 hours ago', type: 'leave' },
                { title: 'Attendance marked', time: 'Yesterday', type: 'attendance' },
                { title: 'Profile updated', time: '2 days ago', type: 'profile' }
              ].map((activity, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className="w-2 h-2 mt-2 rounded-full bg-primary-500"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{activity.title}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EmployeeDashboard;
