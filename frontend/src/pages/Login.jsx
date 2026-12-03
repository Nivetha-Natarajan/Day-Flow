import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import { Users, Clock, ShieldCheck, DollarSign, ArrowRight, Sparkles } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-900 text-slate-100">
      {/* Left Side: Professional Corporate Showcase */}
      <div className="lg:w-1/2 bg-slate-950/80 border-r border-slate-800/80 p-8 lg:p-16 flex flex-col justify-between relative">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-blue-600/10 blur-[100px] pointer-events-none"></div>

        {/* Brand Header */}
        <div className="relative z-10">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-lg text-primary-400">
              D
            </div>
            <h1 className="text-xl font-bold tracking-wide text-white">DAYFLOW</h1>
          </div>
          <span className="inline-flex items-center gap-1.5 mt-3 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800/90 border border-slate-700/80 text-slate-300">
            <Sparkles className="w-3 h-3 text-primary-400" /> Enterprise HRMS Platform
          </span>
        </div>

        {/* Hero Content */}
        <div className="my-10 lg:my-0 relative z-10 space-y-5 max-w-lg">
          <h2 className="text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
            Every workday, <br />
            <span className="text-slate-300 font-semibold">
              perfectly aligned.
            </span>
          </h2>
          <p className="text-slate-400 text-sm lg:text-base leading-relaxed">
            A unified management system for employee records, automated attendance tracking, payroll calculation, and streamlined HR operations.
          </p>

          {/* Value Props Grid */}
          <div className="grid grid-cols-2 gap-3.5 pt-2">
            <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-start space-x-3">
              <div className="p-2 rounded-md bg-slate-800 text-slate-300">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-medium text-sm text-slate-200">Staff Directory</h4>
                <p className="text-xs text-slate-400">Centralized database</p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-start space-x-3">
              <div className="p-2 rounded-md bg-slate-800 text-slate-300">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-medium text-sm text-slate-200">Live Attendance</h4>
                <p className="text-xs text-slate-400">Accurate shift logging</p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-start space-x-3">
              <div className="p-2 rounded-md bg-slate-800 text-slate-300">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-medium text-sm text-slate-200">Smart Payroll</h4>
                <p className="text-xs text-slate-400">1-click salary slips</p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-start space-x-3">
              <div className="p-2 rounded-md bg-slate-800 text-slate-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-medium text-sm text-slate-200">Role Security</h4>
                <p className="text-xs text-slate-400">Spring Security & RBAC</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between pt-6 border-t border-slate-800/80">
          <span>© {new Date().getFullYear()} Dayflow HRMS Inc.</span>
          <span>Secured with MySQL & Spring Boot</span>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 lg:p-16 bg-slate-900">
        <div className="w-full max-w-md space-y-7 bg-slate-950/70 p-8 sm:p-10 rounded-2xl shadow-2xl border border-slate-800">
          <div>
            <h3 className="text-2xl font-bold text-white">Sign In</h3>
            <p className="text-sm text-slate-400 mt-1">
              Enter your corporate credentials to access the portal.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Work Email
              </label>
              <input 
                type="email" 
                required 
                placeholder="name@company.com"
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all" 
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-slate-300">
                  Password
                </label>
              </div>
              <input 
                type="password" 
                required 
                placeholder="••••••••"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all" 
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-950/50 border border-red-800/80 text-red-300 text-sm font-medium">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-50 group shadow-sm"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
            
            <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
              <p className="text-xs text-slate-400">
                New employee?
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Accounts are provisioned by HR. Contact your administrator for access.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
