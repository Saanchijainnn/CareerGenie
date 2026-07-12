import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, loginStart, loginSuccess, loginFailure } from '../redux/authSlice.js';
import { apiFetch } from '../utils/api.js';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isAuthenticated, role, user } = useSelector((state) => state.auth);

  const handleRoleChange = async (e) => {
    const selectedRole = e.target.value;
    if (selectedRole === 'guest') {
      dispatch(logout());
      navigate('/');
    } else {
      dispatch(loginStart());
      try {
        const credentials = {
          student: { email: 'student@uni.edu', password: 'SecureStudentPass' },
          recruiter: { email: 'recruiter@tech.com', password: 'SecureRecruiterPass' },
          admin: { email: 'admin@careergenie.edu', password: 'SecureAdminPass' }
        };

        const { email, password } = credentials[selectedRole] || {};
        const data = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        dispatch(loginSuccess(data));

        if (selectedRole === 'student') navigate('/dashboard/student');
        if (selectedRole === 'recruiter') navigate('/dashboard/recruiter');
        if (selectedRole === 'admin') navigate('/admin');
      } catch (err) {
        console.error('Navbar quick login failed:', err.message);
        dispatch(loginFailure(err.message || 'Quick login failed'));
      }
    }
  };

  return (
    <nav className="bg-slate-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
                CareerGenie 🧬
              </span>
            </Link>
            
            {/* Common Navigation Links */}
            <div className="hidden md:block ml-10 flex items-baseline space-x-4">
              <Link 
                to="/jobs" 
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname.startsWith('/jobs') ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Jobs
              </Link>
              {isAuthenticated && role === 'student' && (
                <>
                  <Link 
                    to="/resume" 
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === '/resume' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                  >
                    Resume Feedback
                  </Link>
                  <Link 
                    to="/applications" 
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === '/applications' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                  >
                    My Applications
                  </Link>
                  <Link 
                    to="/dashboard/student" 
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === '/dashboard/student' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                  >
                    Student Dashboard
                  </Link>
                </>
              )}
              {isAuthenticated && role === 'recruiter' && (
                <Link 
                  to="/dashboard/recruiter" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === '/dashboard/recruiter' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  Recruiter Dashboard
                </Link>
              )}
              {isAuthenticated && role === 'admin' && (
                <Link 
                  to="/admin" 
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === '/admin' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>

          {/* User Section & Role Switcher */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label htmlFor="role-selector" className="text-xs text-slate-400 font-mono hidden sm:inline">Mock Role:</label>
              <select
                id="role-selector"
                value={isAuthenticated ? role : 'guest'}
                onChange={handleRoleChange}
                className="bg-slate-800 text-white text-xs rounded border border-slate-700 px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="guest">Guest (Logged Out)</option>
                <option value="student">Student</option>
                <option value="recruiter">Recruiter</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <span className="text-xs text-slate-300 hidden lg:inline font-mono">
                  {user?.email}
                </span>
                <button
                  onClick={() => {
                    dispatch(logout());
                    navigate('/');
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs transition-colors"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="text-sm font-medium hover:text-blue-400">Log In</Link>
                <Link to="/signup" className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm transition-colors">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
