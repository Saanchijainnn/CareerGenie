import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice.js';
import { apiFetch } from '../utils/api.js';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    dispatch(loginStart());

    try {
      const data = await apiFetch('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role })
      });

      dispatch(loginSuccess(data));

      if (role === 'student') navigate('/dashboard/student');
      else if (role === 'recruiter') navigate('/dashboard/recruiter');
      else navigate('/');
    } catch (err) {
      setError(err.message || 'Signup failed');
      dispatch(loginFailure(err.message || 'Signup failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-md w-full space-y-8 bg-white border border-sage/25 p-10 rounded-[20px] shadow-sm animate-slide-up">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-bloodstone">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-muted-text">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-bloodstone hover:underline">
              Log in instead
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
              <label htmlFor="fullname" className="block text-xs font-semibold text-muted-text uppercase tracking-wider font-mono">Full Name</label>
              <input
                id="fullname"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full bg-vanilla/30 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                placeholder="Alex Mercer"
              />
            </div>

            <div>
              <label htmlFor="email-address" className="block text-xs font-semibold text-muted-text uppercase tracking-wider font-mono">Email Address</label>
              <input
                id="email-address"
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
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full bg-vanilla/30 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label htmlFor="role-select" className="block text-xs font-semibold text-muted-text uppercase tracking-wider font-mono">Register As</label>
              <select
                id="role-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1.5 w-full bg-vanilla/30 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
              >
                <option value="student">Student (Job Seeker)</option>
                <option value="recruiter">Recruiter (Post Jobs)</option>
              </select>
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
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Sign Up</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
