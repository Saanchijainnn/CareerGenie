import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, loginStart, loginSuccess, loginFailure } from '../redux/authSlice.js';
import { apiFetch } from '../utils/api.js';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isAuthenticated, role, user } = useSelector((state) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const navLinks = [
    { to: '/jobs', label: 'Jobs', show: true },
    { to: '/resume', label: 'Resume Feedback', show: isAuthenticated && role === 'student' },
    { to: '/applications', label: 'My Applications', show: isAuthenticated && role === 'student' },
    { to: '/dashboard/student', label: 'Student Dashboard', show: isAuthenticated && role === 'student' },
    { to: '/dashboard/recruiter', label: 'Recruiter Dashboard', show: isAuthenticated && role === 'recruiter' },
    { to: '/admin', label: 'Admin Panel', show: isAuthenticated && role === 'admin' }
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-sage/20 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-xl font-extrabold tracking-tight text-bloodstone flex items-center gap-1">
                CareerGenie <span className="text-sm">🧬</span>
              </span>
            </Link>
            
            {/* Desktop Navigation Links */}
            <div className="hidden md:flex ml-10 items-center space-x-1">
              {navLinks.filter(link => link.show).map((link) => {
                const isActive = location.pathname === link.to || (link.to === '/jobs' && location.pathname.startsWith('/jobs'));
                return (
                  <Link 
                    key={link.to}
                    to={link.to} 
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 ${
                      isActive 
                        ? 'bg-sage/25 text-bloodstone' 
                        : 'text-muted-text hover:text-bloodstone hover:bg-sage/10'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* User Section & Role Switcher */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label htmlFor="role-selector" className="text-xs text-muted-text font-mono">Mock Role:</label>
              <select
                id="role-selector"
                value={isAuthenticated ? role : 'guest'}
                onChange={handleRoleChange}
                className="bg-vanilla text-dark-text text-xs rounded-full border border-sage/35 px-3 py-1.5 outline-none focus:border-bloodstone focus:ring-1 focus:ring-bloodstone transition-all"
              >
                <option value="guest">Guest (Logged Out)</option>
                <option value="student">Student</option>
                <option value="recruiter">Recruiter</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <span className="text-xs text-muted-text hidden lg:inline font-mono">
                  {user?.email}
                </span>
                <button
                  onClick={() => {
                    dispatch(logout());
                    navigate('/');
                  }}
                  className="bg-bloodstone hover:bg-bloodstone-hover text-white px-4 py-2 rounded-full text-xs font-semibold transition-all shadow hover:shadow-md hover:-translate-y-0.5"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-xs font-bold text-bloodstone hover:text-bloodstone-hover transition-colors">Log In</Link>
                <Link to="/signup" className="bg-bloodstone hover:bg-bloodstone-hover text-white px-4 py-2 rounded-full text-xs font-semibold transition-all shadow hover:shadow-md hover:-translate-y-0.5">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu button */}
          <div className="flex md:hidden items-center space-x-3">
            {/* Quick selector is handy even on mobile, let's keep it styled */}
            <select
              aria-label="Select role quick login"
              value={isAuthenticated ? role : 'guest'}
              onChange={handleRoleChange}
              className="bg-vanilla text-dark-text text-[10px] rounded-full border border-sage/35 px-2 py-1 outline-none"
            >
              <option value="guest">Guest</option>
              <option value="student">Student</option>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
            </select>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-dark-text hover:text-bloodstone focus:outline-none p-1"
              aria-label="Toggle Menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-sage/20 px-4 pt-2 pb-4 space-y-2 shadow-inner animate-fade-in">
          {navLinks.filter(link => link.show).map((link) => {
            const isActive = location.pathname === link.to || (link.to === '/jobs' && location.pathname.startsWith('/jobs'));
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive 
                    ? 'bg-sage/20 text-bloodstone' 
                    : 'text-muted-text hover:text-bloodstone hover:bg-sage/10'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          
          <div className="border-t border-sage/20 pt-3 mt-2 flex flex-col space-y-2">
            {isAuthenticated ? (
              <>
                <span className="text-[10px] text-muted-text font-mono px-3">
                  {user?.email}
                </span>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    dispatch(logout());
                    navigate('/');
                  }}
                  className="w-full bg-bloodstone hover:bg-bloodstone-hover text-white py-2 rounded-xl text-xs font-semibold text-center transition-all"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="flex items-center justify-between px-3">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-bloodstone hover:text-bloodstone-hover">Log In</Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="bg-bloodstone hover:bg-bloodstone-hover text-white px-4 py-2 rounded-full text-xs font-semibold transition-all">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

