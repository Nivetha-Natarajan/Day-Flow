import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { getLeaveRequests, approveLeave, rejectLeave } from '../services/api';
import { Search, Filter, CheckCircle, XCircle } from 'lucide-react';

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

const LeaveApproval = () => {
  const [requests, setRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal state
  const [actionModal, setActionModal] = useState({ isOpen: false, type: null, request: null, comment: '' });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const data = await getLeaveRequests();
    // Sort so Pending is at the top
    const sorted = data.sort((a, b) => (a.status === 'Pending' ? -1 : 1));
    setRequests(sorted);
  };

  const handleActionClick = (type, req) => {
    setActionModal({ isOpen: true, type, request: req, comment: '' });
  };

  const confirmAction = async () => {
    const { type, request, comment } = actionModal;
    if (!request) return;

    try {
      if (type === 'approve') {
        await approveLeave(request.id, comment);
      } else if (type === 'reject') {
        await rejectLeave(request.id, comment);
      }
      
      // Update UI and sync fresh state from DB
      await fetchRequests();
      setActionModal({ isOpen: false, type: null, request: null, comment: '' });
    } catch (err) {
      console.error("Error approving/rejecting leave:", err);
      alert("Error: " + (err.message || "Failed to update leave request"));
    }
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch = (req.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                          (req.leaveType?.toLowerCase().includes(searchTerm.toLowerCase()) || false);
    const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Leave Approvals" subtitle="Manage and approve employee leave requests" />
      
      <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
        
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by employee or leave type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 w-full"
            />
          </div>
          <div className="flex items-center">
            <Filter className="w-4 h-4 text-gray-500 mr-2" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Employee</th>
                  <th className="px-6 py-4 font-medium">Leave Type</th>
                  <th className="px-6 py-4 font-medium">Dates</th>
                  <th className="px-6 py-4 font-medium">Days</th>
                  <th className="px-6 py-4 font-medium">Reason</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{req.employeeName}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-700">{req.leaveType}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{req.startDate} to {req.endDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{req.days}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{req.reason}</td>
                    <td className="px-6 py-4"><StatusBadge status={req.status} /></td>
                    <td className="px-6 py-4 text-right">
                      {req.status === 'Pending' ? (
                        <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={() => handleActionClick('approve', req)}
                            className="p-1 text-green-600 hover:bg-green-50 rounded" title="Approve">
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleActionClick('reject', req)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded" title="Reject">
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                      No leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Action Modal */}
      {actionModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className={`text-xl font-bold mb-4 ${actionModal.type === 'approve' ? 'text-green-600' : 'text-red-600'}`}>
              {actionModal.type === 'approve' ? 'Approve Leave Request?' : 'Reject Leave Request?'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              You are about to {actionModal.type} the {actionModal.request?.leaveType} request for <span className="font-medium text-gray-900">{actionModal.request?.employeeName}</span> ({actionModal.request?.days} days).
            </p>
            
            {actionModal.type === 'reject' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Rejection Reason (Required)</label>
                <textarea 
                  rows="3" 
                  value={actionModal.comment}
                  onChange={(e) => setActionModal({...actionModal, comment: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Explain why this request is rejected..."
                ></textarea>
              </div>
            )}
            
            {actionModal.type === 'approve' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Comment (Optional)</label>
                <input 
                  type="text" 
                  value={actionModal.comment}
                  onChange={(e) => setActionModal({...actionModal, comment: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500"
                  placeholder="Add a note..."
                />
              </div>
            )}

            <div className="flex justify-end space-x-3 mt-6">
              <button 
                onClick={() => setActionModal({ isOpen: false, type: null, request: null, comment: '' })}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={confirmAction}
                disabled={actionModal.type === 'reject' && !actionModal.comment.trim()}
                className={`px-4 py-2 text-white rounded-md font-medium disabled:opacity-50 ${actionModal.type === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
              >
                Confirm {actionModal.type === 'approve' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveApproval;
