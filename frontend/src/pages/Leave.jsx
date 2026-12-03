import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { getLeaveRequests, applyLeave } from '../services/api';
import { Calendar, Plus, Clock, CheckCircle, XCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const styles = {
    Approved: 'bg-green-100 text-green-800',
    Rejected: 'bg-red-100 text-red-800',
    Pending: 'bg-yellow-100 text-yellow-800',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
      {status}
    </span>
  );
};

const Leave = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    leaveType: 'Paid Leave',
    startDate: '',
    endDate: '',
    days: 1,
    reason: ''
  });

  useEffect(() => {
    getLeaveRequests(user?.id).then(setRequests);
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newRequest = await applyLeave({
      ...formData,
      employeeId: user?.id || 'EMP001',
      employeeName: user?.name || 'John Doe'
    });
    setRequests([newRequest, ...requests]);
    setShowForm(false);
    setFormData({ leaveType: 'Paid Leave', startDate: '', endDate: '', days: 1, reason: '' });
  };

  const stats = {
    available: 12,
    used: requests.filter(r => r.status === 'Approved').reduce((acc, curr) => acc + curr.days, 0),
    pending: requests.filter(r => r.status === 'Pending').length
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Leave Management" subtitle="Apply for and track your time off" />
      
      <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-green-500 text-white"><Calendar className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Available Leave</p>
              <h3 className="text-2xl font-bold text-gray-800">{stats.available - stats.used} days</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-blue-500 text-white"><CheckCircle className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Used Leave</p>
              <h3 className="text-2xl font-bold text-gray-800">{stats.used} days</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-yellow-500 text-white"><Clock className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Pending</p>
              <h3 className="text-2xl font-bold text-gray-800">{stats.pending} requests</h3>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-8">
          <h3 className="text-xl font-bold text-gray-800">Leave History</h3>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 shadow-sm transition-colors"
          >
            {showForm ? <XCircle className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            {showForm ? 'Cancel' : 'Apply for Leave'}
          </button>
        </div>

        {/* Apply Leave Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <h4 className="text-lg font-semibold mb-4 text-gray-800">New Leave Request</h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                  <select 
                    value={formData.leaveType}
                    onChange={(e) => setFormData({...formData, leaveType: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="Paid Leave">Paid Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Unpaid Leave">Unpaid Leave</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Days</label>
                  <input type="number" min="1" value={formData.days} onChange={(e) => setFormData({...formData, days: Number(e.target.value)})} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                  <textarea rows="3" value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"></textarea>
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-medium transition-colors shadow-sm">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        )}

        {/* History Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Leave Type</th>
                  <th className="px-6 py-4 font-medium">Dates</th>
                  <th className="px-6 py-4 font-medium">Days</th>
                  <th className="px-6 py-4 font-medium">Remarks</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Admin Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{req.leaveType}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{req.startDate} to {req.endDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{req.days}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{req.reason}</td>
                    <td className="px-6 py-4"><StatusBadge status={req.status} /></td>
                    <td className="px-6 py-4 text-sm text-gray-500 italic">{req.adminComment || '-'}</td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Leave;
