import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { getAttendance } from '../services/api';
import { Clock, Calendar as CalendarIcon, Filter, Search, Download } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const styles = {
    Present: 'bg-green-100 text-green-800',
    Absent: 'bg-red-100 text-red-800',
    'Half-day': 'bg-yellow-100 text-yellow-800',
    Leave: 'bg-purple-100 text-purple-800'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
};

const Attendance = () => {
  const { user, role } = useAuth();
  const isAdmin = role === 'ADMIN';
  
  const [attendanceData, setAttendanceData] = useState([]);
  const [view, setView] = useState('All'); // All, Daily, Weekly, Monthly
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [checkedIn, setCheckedIn] = useState(false);
  const [todayRecord, setTodayRecord] = useState(null);

  const fetchAttendanceRecords = async () => {
    try {
      const data = await getAttendance(isAdmin ? null : user?.id);
      const list = Array.isArray(data) ? data : [];
      setAttendanceData(list);

      // Check if logged in employee has checked in today
      const todayStr = new Date().toISOString().split('T')[0];
      const foundToday = list.find(r => r.employeeId === user?.id && r.date === todayStr);
      if (foundToday) {
        setTodayRecord(foundToday);
        setCheckedIn(foundToday.checkOut === '--:--' || !foundToday.checkOut);
      } else {
        setTodayRecord(null);
        setCheckedIn(false);
      }
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
      setAttendanceData([]);
    }
  };

  useEffect(() => {
    fetchAttendanceRecords();
  }, [isAdmin, user]);

  const handleCheckIn = async () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      const newRecord = await markAttendance({
        employeeId: user?.id || 'EMP001',
        employeeName: user?.name || 'Employee',
        date: todayStr,
        checkIn: timeStr,
        checkOut: '--:--',
        workingHours: 'In Progress',
        status: 'Present'
      });
      setTodayRecord(newRecord);
      setCheckedIn(true);
      fetchAttendanceRecords();
    } catch (err) {
      alert('Error marking check-in: ' + err.message);
    }
  };

  const handleCheckOut = async () => {
    if (!todayRecord) return;
    const now = new Date();
    
    // Shift ends at 05:00 PM (17:00)
    const shiftEndHour = 17; // 5:00 PM
    const currentHour = now.getHours();
    
    if (currentHour < shiftEndHour) {
      const confirmEarly = window.confirm(
        `Your regular shift ends at 05:00 PM (Current time: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).\n\nDo you want to proceed with Early Checkout?`
      );
      if (!confirmEarly) return;
    }

    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Calculate actual elapsed working time if checkIn is available
    let hoursText = '8h 00m';
    try {
      if (todayRecord.checkIn && todayRecord.checkIn !== '--:--') {
        const checkInTime = new Date();
        const [timePart, meridiem] = todayRecord.checkIn.split(' ');
        let [hrs, mins] = timePart.split(':').map(Number);
        if (meridiem === 'PM' && hrs < 12) hrs += 12;
        if (meridiem === 'AM' && hrs === 12) hrs = 0;
        checkInTime.setHours(hrs, mins, 0, 0);

        const diffMs = Math.max(0, now - checkInTime);
        const totalMinutes = Math.floor(diffMs / 60000);
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        hoursText = `${h}h ${m}m`;
      }
    } catch (e) {
      hoursText = 'In Progress';
    }

    try {
      await updateAttendance(todayRecord.id, {
        checkOut: timeStr,
        workingHours: hoursText,
        status: currentHour < 14 ? 'Half-day' : 'Present'
      });
      setCheckedIn(false);
      fetchAttendanceRecords();
    } catch (err) {
      alert('Error marking check-out: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await deleteAttendance(id);
        fetchAttendanceRecords();
      } catch (err) {
        alert('Failed to delete attendance: ' + err.message);
      }
    }
  };

  const handleExportCSV = () => {
    if (!filteredData || filteredData.length === 0) {
      alert("No attendance records to export.");
      return;
    }

    const headers = ["Employee ID", "Employee Name", "Date", "Check In", "Check Out", "Working Hours", "Status"];
    const rows = filteredData.map(r => [
      `"${r.employeeId || ''}"`,
      `"${r.employeeName || ''}"`,
      `"${r.date || ''}"`,
      `"${r.checkIn || ''}"`,
      `"${r.checkOut || ''}"`,
      `"${r.workingHours || ''}"`,
      `"${r.status || ''}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Dayflow_Attendance_${view}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredData = attendanceData.filter(record => {
    const matchesSearch = record.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.date?.includes(searchTerm);
    const matchesStatus = statusFilter === 'All' || record.status === statusFilter;
    
    let matchesView = true;
    const today = new Date().toISOString().split('T')[0];
    if (view === 'Daily') {
      matchesView = record.date === today;
    } else if (view === 'Weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      matchesView = record.date >= weekAgo.toISOString().split('T')[0];
    }
    
    return matchesSearch && matchesStatus && matchesView;
  });

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      <Header title="Attendance Management" subtitle={isAdmin ? "Monitor organization attendance" : "Track your working hours"} />
      
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        
        {/* Check In / Out Card (Employee Only) */}
        {!isAdmin && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between">
            <div className="flex items-center space-x-4 mb-4 sm:mb-0">
              <div className="p-3 bg-primary-50 rounded-lg text-primary-600">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Today's Shift</h3>
                <p className="text-sm text-gray-500">09:00 AM - 05:00 PM</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <button 
                className={`px-6 py-2 rounded-lg font-medium shadow-sm transition-colors ${checkedIn ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
                disabled={checkedIn}
                onClick={handleCheckIn}
              >
                Check In
              </button>
              <button 
                className={`px-6 py-2 rounded-lg font-medium shadow-sm transition-colors ${!checkedIn ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-red-500 text-white hover:bg-red-600'}`}
                disabled={!checkedIn}
                onClick={handleCheckOut}
              >
                Check Out
              </button>
            </div>
          </div>
        )}

        {/* Filters & Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex bg-gray-100 p-1 rounded-lg w-max">
            {['All', 'Daily', 'Weekly'].map(v => (
              <button 
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${view === v ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4 w-full lg:w-auto">
            {isAdmin && (
              <div className="relative flex-1 lg:flex-none lg:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search employee..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 w-full"
                />
              </div>
            )}
            
            <div className="flex items-center">
              <Filter className="w-4 h-4 text-gray-500 mr-2 hidden sm:block" />
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half-day">Half-day</option>
                <option value="Leave">Leave</option>
              </select>
            </div>
            
            {isAdmin && (
              <button 
                onClick={handleExportCSV}
                className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 shadow-sm whitespace-nowrap"
              >
                <Download className="w-4 h-4 mr-2" /> Export Report
              </button>
            )}
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  {isAdmin && <th className="px-6 py-4 font-medium">Employee</th>}
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Check In</th>
                  <th className="px-6 py-4 font-medium">Check Out</th>
                  <th className="px-6 py-4 font-medium">Working Hours</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  {isAdmin && <th className="px-6 py-4 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredData.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs mr-3">
                            {record.employeeName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{record.employeeName}</p>
                            <p className="text-xs text-gray-400">{record.employeeId}</p>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-sm text-gray-900 flex items-center">
                      <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" /> {record.date}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{record.checkIn || '--:--'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{record.checkOut || '--:--'}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-700">{record.workingHours || '0h 0m'}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={record.status || 'Present'} />
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(record.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6} className="px-6 py-12 text-center text-gray-400">
                      No attendance records found in database.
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

export default Attendance;
