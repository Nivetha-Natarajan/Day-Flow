const fs = require('fs');
const path = require('path');

const components = [
  'StatCard', 'Modal', 'DataTable', 'StatusBadge', 'Calendar', 'EmployeeCard', 'Charts'
];

const pages = [
  'Login', 'Signup', 'EmployeeDashboard', 'AdminDashboard', 'Profile', 'Employees', 
  'Attendance', 'Leave', 'LeaveApproval', 'Payroll', 'Notifications', 'Reports'
];

components.forEach(comp => {
  const filePath = path.join(__dirname, 'src', 'components', `${comp}.jsx`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, `import React from 'react';\n\nconst ${comp} = () => {\n  return <div>${comp} Component</div>;\n};\n\nexport default ${comp};\n`);
  }
});

pages.forEach(page => {
  const filePath = path.join(__dirname, 'src', 'pages', `${page}.jsx`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, `import React from 'react';\nimport Header from '../components/Header';\n\nconst ${page} = () => {\n  return (\n    <div className="p-6">\n      <Header title="${page}" />\n      <div className="mt-6 bg-white p-6 rounded-lg shadow-sm">\n        <h2 className="text-xl font-semibold mb-4">${page} Page Placeholder</h2>\n        <p className="text-gray-600">Content for ${page} goes here.</p>\n      </div>\n    </div>\n  );\n};\n\nexport default ${page};\n`);
  }
});

// Update Login to be a real login page
const loginContent = `import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('john.doe@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await loginUser(email, password);
      login(response.user);
      if (response.user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-primary-600">DAYFLOW</h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Every workday, perfectly aligned.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email address</label>
              <div className="mt-1">
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="mt-1">
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm" />
              </div>
            </div>

            {error && <div className="text-red-600 text-sm">{error}</div>}

            <div>
              <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
`;
fs.writeFileSync(path.join(__dirname, 'src', 'pages', 'Login.jsx'), loginContent);

console.log('Scaffolding complete!');
