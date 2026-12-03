import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { Users, UserCheck, Calendar, FileText } from 'lucide-react';
import { getEmployees, getLeaveRequests, getAttendance } from '../services/api';

const StatCard = ({ title, value, icon: Icon, color, link }) => (
  <Link to={link} className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-slate-200/80 p-6 flex items-center space-x-4 hover:shadow-md hover:border-primary-300 transition-all cursor-pointer">
    <div className={`p-3.5 rounded-xl ${color} bg-opacity-15 text-white flex items-center justify-center`}>
      <Icon className={`w-7 h-7 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{value}</h3>
    </div>
  </Link>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    onLeave: 0,
    pendingLeaves: 0
  });

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [emps, leaves, att] = await Promise.all([
          getEmployees().catch(() => []),
          getLeaveRequests().catch(() => []),
          getAttendance().catch(() => [])
        ]);

        const todayStr = new Date().toISOString().split('T')[0];

        setEmployees(Array.isArray(emps) ? emps : []);
        setLeaveRequests(Array.isArray(leaves) ? leaves : []);
        setAttendance(Array.isArray(att) ? att.filter(a => a.date === todayStr) : []);

        const todayAttendance = Array.isArray(att) ? att.filter(a => a.date === todayStr) : [];

        setStats({
          totalEmployees: Array.isArray(emps) ? emps.length : 0,
          presentToday: todayAttendance.filter(a => a.status === 'Present').length,
          onLeave: todayAttendance.filter(a => a.status === 'Leave').length,
          pendingLeaves: Array.isArray(leaves) ? leaves.filter(l => l.status === 'Pending').length : 0,
        });
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Dashboard" subtitle="Good Morning, Admin. Here's your organization's HR overview." />
      
      <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Employees" value={stats.totalEmployees} icon={Users} color="bg-blue-500" link="/admin/employees" />
          <StatCard title="Present Today" value={stats.presentToday} icon={UserCheck} color="bg-green-500" link="/admin/attendance" />
          <StatCard title="On Leave" value={stats.onLeave} icon={Calendar} color="bg-purple-500" link="/admin/leave-approvals" />
          <StatCard title="Pending Leave Requests" value={stats.pendingLeaves} icon={FileText} color="bg-yellow-500" link="/admin/leave-approvals" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Employee List */}
          <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-slate-200/80 p-6 min-h-[300px] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Employee List</h3>
              <Link to="/admin/employees" className="text-sm text-primary-600 font-medium hover:underline">View All</Link>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-500 text-xs font-semibold uppercase bg-slate-50 border-b border-slate-100">
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.slice(0, 5).map(emp => (
                  <tr key={emp.id || emp.email} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-2.5 font-medium text-slate-900">{emp.name || 'Unnamed'}</td>
                    <td className="p-2.5 text-sm text-slate-500">{emp.jobTitle || emp.department || emp.role}</td>
                    <td className="p-2.5 text-sm">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-slate-100 text-slate-700'}`}>
                        {emp.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-4 text-center text-sm text-slate-400">
                      {loading ? 'Loading...' : 'No employees in database'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Attendance Records */}
          <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-slate-200/80 p-6 min-h-[300px] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Attendance Records</h3>
              <Link to="/admin/attendance" className="text-sm text-primary-600 font-medium hover:underline">View All</Link>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-500 text-xs font-semibold uppercase bg-slate-50 border-b border-slate-100">
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Check In</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.slice(0, 5).map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-2.5 font-medium text-slate-900">{record.employeeName}</td>
                    <td className="p-2.5 text-sm text-slate-500">{record.checkIn || '--:--'}</td>
                    <td className="p-2.5 text-sm">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${record.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-rose-50 text-rose-700 border border-rose-200/60'}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-4 text-center text-sm text-slate-400">
                      {loading ? 'Loading...' : 'No attendance records today'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Leave Approvals */}
          <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-slate-200/80 p-6 min-h-[300px] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Leave Approvals</h3>
              <Link to="/admin/leave-approvals" className="text-sm text-primary-600 font-medium hover:underline">View All</Link>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-500 text-xs font-semibold uppercase bg-slate-50 border-b border-slate-100">
                  <th className="p-2">Employee</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaveRequests.slice(0, 5).map(leave => (
                  <tr key={leave.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-2.5 font-medium text-slate-900">{leave.employeeName}</td>
                    <td className="p-2.5 text-sm text-slate-500">{leave.leaveType}</td>
                    <td className="p-2.5 text-sm">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' :
                        leave.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border border-rose-200/60' :
                        'bg-amber-50 text-amber-700 border border-amber-200/60'
                      }`}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {leaveRequests.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-4 text-center text-sm text-slate-400">
                      {loading ? 'Loading...' : 'No leave requests'}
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

export default AdminDashboard;
