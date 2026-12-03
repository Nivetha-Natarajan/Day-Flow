import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { getEmployees, updateEmployee } from '../services/api';
import { DollarSign, Download, Search, Edit2, CheckCircle, FileText } from 'lucide-react';

const Payroll = () => {
  const { user, role } = useAuth();
  const isAdmin = role === 'ADMIN';

  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state for Admin editing
  const [editModal, setEditModal] = useState({ isOpen: false, employee: null });

  useEffect(() => {
    // In a real app, Admin fetches all payrolls, Employee fetches only theirs.
    // For this mock, we use the employees data.
    getEmployees().then(data => {
      setEmployees(data);
    });
  }, []);

  const handleSaveSalary = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        basicSalary: editModal.employee.basicSalary,
        allowances: editModal.employee.allowances,
        deductions: editModal.employee.deductions
      };
      const response = await updateEmployee(editModal.employee.id, updatedData);
      
      const updatedEmployees = employees.map(emp => 
        emp.id === response.user.id ? response.user : emp
      );
      setEmployees(updatedEmployees);
      setEditModal({ isOpen: false, employee: null });
    } catch (error) {
      alert("Error saving payroll: " + error.message);
    }
  };

  // ----------------------------------------------------
  // EMPLOYEE VIEW
  // ----------------------------------------------------
  if (!isAdmin) {
    const myData = employees.find(e => e.id === user?.id) || user || {};
    const netSalary = (myData.basicSalary || 0) + (myData.allowances || 0) - (myData.deductions || 0);

    const handleDownloadSlip = () => {
      const slipContent = `
DAYFLOW HRMS - SALARY SLIP
----------------------------------------
Name: ${myData.name || 'Employee'}
Employee ID: ${myData.id || 'EMP000'}
Department: ${myData.department || 'N/A'}
Date Generated: ${new Date().toLocaleDateString()}

EARNINGS & DEDUCTIONS
----------------------------------------
Basic Salary: ₹${(myData.basicSalary || 0).toLocaleString()}
Allowances:   + ₹${(myData.allowances || 0).toLocaleString()}
Deductions:   - ₹${(myData.deductions || 0).toLocaleString()}
----------------------------------------
NET SALARY:   ₹${netSalary.toLocaleString()}
----------------------------------------
This is a system generated document.
      `.trim();

      const blob = new Blob([slipContent], { type: 'text/plain;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `Salary_Slip_${myData.name?.replace(/\s+/g, '_')}_${new Date().toLocaleString('default', { month: 'short' })}.txt`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header title="My Payroll" subtitle="View your salary breakdown and download slips" />
        <div className="p-8 max-w-4xl mx-auto w-full space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-6 mb-6">
              <div className="flex items-center">
                <div className="p-3 bg-primary-50 rounded-lg text-primary-600 mr-4">
                  <DollarSign className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Salary Breakdown</h3>
                  <p className="text-sm text-gray-500">Current Month</p>
                </div>
              </div>
              <button 
                onClick={handleDownloadSlip}
                className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors shadow-sm"
              >
                <Download className="w-4 h-4 mr-2" /> Download Slip
              </button>
            </div>

            <div className="space-y-4 text-lg">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Basic Salary</span>
                <span className="font-medium text-gray-900">₹{(myData.basicSalary || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Allowances</span>
                <span className="font-medium text-green-600">+ ₹{(myData.allowances || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200 pb-6">
                <span className="text-gray-600">Deductions</span>
                <span className="font-medium text-red-600">- ₹{(myData.deductions || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-4 bg-gray-50 px-6 rounded-lg border border-gray-200 mt-4">
                <span className="font-bold text-gray-800 text-xl">Net Salary</span>
                <span className="font-bold text-primary-600 text-2xl">₹{netSalary.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="mt-8 flex items-start space-x-3 bg-blue-50 p-4 rounded-lg text-blue-800 text-sm">
              <FileText className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>Your payroll information is strictly read-only. For any discrepancies regarding your allowances or deductions, please contact the HR department.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // ADMIN VIEW
  // ----------------------------------------------------
  const filteredEmployees = employees.filter(emp => {
    const nameMatch = emp.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const deptMatch = emp.department?.toLowerCase().includes(searchTerm.toLowerCase());
    return nameMatch || deptMatch;
  });

  const handleExportCSV = () => {
    if (filteredEmployees.length === 0) return;
    
    // Create CSV headers
    const headers = ['Employee ID', 'Name', 'Department', 'Job Title', 'Basic Salary', 'Allowances', 'Deductions', 'Net Salary'];
    
    // Create CSV rows
    const rows = filteredEmployees.map(emp => {
      const basic = emp.basicSalary || 0;
      const allowances = emp.allowances || 0;
      const deductions = emp.deductions || 0;
      const net = basic + allowances - deductions;
      return [emp.id, emp.name, emp.department, emp.jobTitle, basic, allowances, deductions, net].join(',');
    });
    
    // Combine headers and rows
    const csvContent = [headers.join(','), ...rows].join('\n');
    
    // Create a Blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'payroll_report.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Payroll Management" subtitle="Manage and update employee salary structures" />
      
      <div className="p-8 max-w-7xl mx-auto w-full space-y-6">
        
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex justify-between items-center">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by employee or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 w-full"
            />
          </div>
          <button 
            onClick={handleExportCSV}
            className="flex items-center px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" /> Export Payroll
          </button>
        </div>

        {/* Payroll Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Employee</th>
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium text-right">Basic Salary</th>
                  <th className="px-6 py-4 font-medium text-right">Allowances</th>
                  <th className="px-6 py-4 font-medium text-right">Deductions</th>
                  <th className="px-6 py-4 font-medium text-right bg-gray-50">Net Salary</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.map((emp) => {
                  const net = (emp.basicSalary || 0) + (emp.allowances || 0) - (emp.deductions || 0);
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.id}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{emp.department}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-right font-medium">₹{(emp.basicSalary || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-green-600 text-right">+ ₹{(emp.allowances || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-red-600 text-right">- ₹{(emp.deductions || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-primary-700 font-bold text-right bg-gray-50">₹{net.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setEditModal({ isOpen: true, employee: { ...emp } })}
                          className="inline-flex items-center px-3 py-1 bg-white border border-gray-200 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Salary Modal */}
      {editModal.isOpen && editModal.employee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-gray-50">
              <h3 className="text-xl font-bold text-gray-800">Update Salary Structure</h3>
              <p className="text-sm text-gray-500 mt-1">Editing payroll for <span className="font-semibold text-gray-700">{editModal.employee.name}</span></p>
            </div>
            
            <form onSubmit={handleSaveSalary} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Basic Salary (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={editModal.employee.basicSalary || 0}
                    onChange={(e) => setEditModal({
                      ...editModal, 
                      employee: { ...editModal.employee, basicSalary: Number(e.target.value) }
                    })}
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Allowances (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={editModal.employee.allowances || 0}
                    onChange={(e) => setEditModal({
                      ...editModal, 
                      employee: { ...editModal.employee, allowances: Number(e.target.value) }
                    })}
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 font-medium text-green-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deductions (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={editModal.employee.deductions || 0}
                    onChange={(e) => setEditModal({
                      ...editModal, 
                      employee: { ...editModal.employee, deductions: Number(e.target.value) }
                    })}
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 font-medium text-red-700"
                  />
                </div>
              </div>

              <div className="mt-6 p-4 bg-primary-50 rounded-lg flex justify-between items-center border border-primary-100">
                <span className="font-semibold text-primary-800">Calculated Net Salary:</span>
                <span className="text-2xl font-bold text-primary-700">
                  ₹{((editModal.employee.basicSalary || 0) + (editModal.employee.allowances || 0) - (editModal.employee.deductions || 0)).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setEditModal({ isOpen: false, employee: null })}
                  className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium transition-colors shadow-sm flex items-center"
                >
                  <CheckCircle className="w-4 h-4 mr-2" /> Update Payroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payroll;
