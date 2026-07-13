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
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-md w-full space-y-8 bg-white border border-sage/25 p-10 rounded-[20px] shadow-sm animate-slide-up">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-bloodstone">
            Log in to CareerGenie
          </h2>
          <p className="mt-2 text-center text-sm text-muted-text">
            Or{' '}
            <Link to="/signup" className="font-semibold text-bloodstone hover:underline">
              create a new account
            </Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-bloodstone/10 border border-bloodstone/20 text-bloodstone px-4 py-2.5 rounded-xl text-sm">
              {error}
            </div>
          )}
          
          <div className="rounded-md space-y-5">
            <div>
              <label htmlFor="email-address" className="block text-xs font-semibold text-muted-text uppercase tracking-wider font-mono">Email Address</label>
              <input
                id="email-address"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full bg-vanilla/30 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                placeholder="you@college.edu"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-muted-text uppercase tracking-wider font-mono">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full bg-vanilla/30 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-bloodstone hover:bg-bloodstone-hover text-white font-semibold py-3 rounded-full shadow hover:shadow-md transition-all hover:-translate-y-0.5 duration-200 text-sm flex items-center justify-center space-x-2"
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

        <div className="border-t border-sage/20 pt-8">
          <p className="text-center text-[10px] text-muted-text mb-4 font-mono font-bold tracking-wider">QUICK DEVELOPER LOGINS (SEED ACCOUNTS)</p>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => handleQuickLogin('student')}
              className="bg-transparent hover:bg-sage/10 border border-sage/45 text-bloodstone text-xs font-semibold rounded-full py-2 transition-all hover:-translate-y-0.5"
            >
              Student
            </button>
            <button
              onClick={() => handleQuickLogin('recruiter')}
              className="bg-transparent hover:bg-sage/10 border border-sage/45 text-bloodstone text-xs font-semibold rounded-full py-2 transition-all hover:-translate-y-0.5"
            >
              Recruiter
            </button>
            <button
              onClick={() => handleQuickLogin('admin')}
              className="bg-transparent hover:bg-sage/10 border border-sage/45 text-bloodstone text-xs font-semibold rounded-full py-2 transition-all hover:-translate-y-0.5"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
