import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import { Search, Plus, Filter, MoreVertical, Edit, Trash, Eye } from 'lucide-react';
import { getEmployees, registerUser, updateEmployee } from '../services/api';

const Employees = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalState, setModalState] = useState({ isOpen: false, mode: 'add', employee: null });

  useEffect(() => {
    const s = searchParams.get('search');
    if (s) setSearchTerm(s);
  }, [searchParams]);

  useEffect(() => {
    getEmployees().then(setEmployees);
  }, []);

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = (emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          emp.id?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    if (modalState.mode === 'add') {
      const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password') || 'password123',
        department: formData.get('department'),
        jobTitle: formData.get('role'),
        role: 'EMPLOYEE',
        basicSalary: Number(formData.get('basicSalary')) || 0,
        allowances: Number(formData.get('allowances')) || 0,
        deductions: Number(formData.get('deductions')) || 0,
      };
      
      try {
        const response = await registerUser(userData);
        setEmployees([...employees, response.user]);
        setModalState({ isOpen: false, mode: 'add', employee: null });
      } catch (error) {
        alert("Error adding employee: " + error.message);
      }
    } else if (modalState.mode === 'edit') {
      const updatedData = {
        name: formData.get('name'),
        email: formData.get('email'),
        department: formData.get('department'),
        jobTitle: formData.get('role'),
        basicSalary: Number(formData.get('basicSalary')) || 0,
        allowances: Number(formData.get('allowances')) || 0,
        deductions: Number(formData.get('deductions')) || 0,
      };
      try {
        const response = await updateEmployee(modalState.employee.id, updatedData);
        setEmployees(employees.map(emp => emp.id === response.user.id ? response.user : emp));
        setModalState({ isOpen: false, mode: 'add', employee: null });
      } catch (error) {
        alert("Error updating employee: " + error.message);
      }
    }
  };

  const handleDelete = (id) => {
    if(window.confirm("Are you sure you want to remove this employee?")) {
      setEmployees(employees.filter(emp => emp.id !== id));
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="Employees" subtitle="Manage your workforce" />
      
      <div className="p-8 max-w-7xl mx-auto w-full">
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          
          <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-64"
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
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            
            <button 
              onClick={() => setModalState({ isOpen: true, mode: 'add', employee: null })}
              className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Employee</th>
                  <th className="px-6 py-4 font-medium">ID</th>
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold mr-3">
                          {emp.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                          <p className="text-xs text-gray-500">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{emp.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{emp.department}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{emp.jobTitle}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        emp.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => setModalState({ isOpen: true, mode: 'view', employee: emp })} className="text-gray-400 hover:text-primary-600 p-1"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => setModalState({ isOpen: true, mode: 'edit', employee: emp })} className="text-gray-400 hover:text-blue-600 p-1"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(emp.id)} className="text-gray-400 hover:text-red-600 p-1"><Trash className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <p>Showing {filteredEmployees.length} of {employees.length} results</p>
            <div className="flex space-x-2">
              <button className="px-3 py-1 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50">Previous</button>
              <button className="px-3 py-1 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50">Next</button>
            </div>
          </div>
          
        </div>
      </div>

      {/* Modal */}
      {modalState.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-4 mt-20">
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              {modalState.mode === 'add' ? 'Add New Employee' : modalState.mode === 'edit' ? 'Edit Employee' : 'View Employee'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input type="text" name="name" defaultValue={modalState.employee?.name} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" name="email" defaultValue={modalState.employee?.email} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500" />
              </div>
              {modalState.mode === 'add' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Initial Password</label>
                  <input type="password" name="password" placeholder="Default: password123" className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <input type="text" name="department" defaultValue={modalState.employee?.department} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role / Job Title</label>
                  <input type="text" name="role" defaultValue={modalState.employee?.jobTitle} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary-500" />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mt-4">
                <h4 className="text-sm font-bold text-gray-800 mb-3">Salary & Payroll Allocation</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Basic Salary (₹)</label>
                    <input type="number" name="basicSalary" defaultValue={modalState.employee?.basicSalary} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Allowances (₹)</label>
                    <input type="number" name="allowances" defaultValue={modalState.employee?.allowances} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Deductions (₹)</label>
                    <input type="number" name="deductions" defaultValue={modalState.employee?.deductions} readOnly={modalState.mode === 'view'} required className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-primary-500" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6 pt-4">
                <button 
                  type="button" 
                  onClick={() => setModalState({ isOpen: false, mode: 'add', employee: null })}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 font-medium"
                >
                  {modalState.mode === 'view' ? 'Close' : 'Cancel'}
                </button>
                {modalState.mode !== 'view' && (
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-medium"
                  >
                    {modalState.mode === 'add' ? 'Save Employee' : 'Update Employee'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Employees;
