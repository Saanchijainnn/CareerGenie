import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice.js';
import { apiFetch } from '../utils/api.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, loading } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      dispatch(loginSuccess(data));

      // Redirect based on returned user role
      const userRole = data.user.role;
      if (userRole === 'student') navigate('/dashboard/student');
      else if (userRole === 'recruiter' || userRole === 'faculty_coordinator') navigate('/dashboard/recruiter');
      else if (userRole === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      dispatch(loginFailure(err.message || 'Login failed'));
    }
  };

  const handleQuickLogin = async (selectedRole) => {
    dispatch(loginStart());
    try {
      // Direct credentials for quick developers log in
      const credentials = {
        student: { email: 'student@uni.edu', password: 'SecureStudentPass' },
        recruiter: { email: 'recruiter@tech.com', password: 'SecureRecruiterPass' },
        admin: { email: 'admin@careergenie.edu', password: 'SecureAdminPass' }
      };

      const { email: qEmail, password: qPassword } = credentials[selectedRole] || {};
      
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: qEmail, password: qPassword })
      });

      dispatch(loginSuccess(data));

      if (selectedRole === 'student') navigate('/dashboard/student');
      else if (selectedRole === 'recruiter') navigate('/dashboard/recruiter');
      else if (selectedRole === 'admin') navigate('/admin');
    } catch (err) {
      dispatch(loginFailure(err.message || 'Quick login failed'));
    }
  };

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-center text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            Log in to CareerGenie
          </h2>
          <p className="mt-2 text-center text-sm text-slate-400">
            Or{' '}
            <Link to="/signup" className="font-medium text-blue-400 hover:text-blue-300">
              create a new account
            </Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-900/50 border border-red-800 text-red-205 px-4 py-2.5 rounded-lg text-sm text-red-200">
              {error}
            </div>
          )}
          
          <div className="rounded-md space-y-4">
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-slate-300">Email Address</label>
              <input
                id="email-address"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="you@college.edu"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg shadow-lg hover:shadow-blue-500/20 transition-all text-sm flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div>
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </div>
        </form>

        <div className="border-t border-slate-800 pt-6">
          <p className="text-center text-xs text-slate-500 mb-4 font-mono">QUICK DEVELOPER LOGINS (SEED ACCOUNTS)</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('student')}
              className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded py-1.5 text-xs transition-colors"
            >
              Student
            </button>
            <button
              onClick={() => handleQuickLogin('recruiter')}
              className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded py-1.5 text-xs transition-colors"
            >
              Recruiter
            </button>
            <button
              onClick={() => handleQuickLogin('admin')}
              className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded py-1.5 text-xs transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
