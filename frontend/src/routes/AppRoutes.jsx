import React, { useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import LandingPage from '../pages/LandingPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import SignupPage from '../pages/SignupPage.jsx';
import StudentDashboard from '../pages/StudentDashboard.jsx';
import RecruiterDashboard from '../pages/RecruiterDashboard.jsx';
import ResumeUpload from '../pages/ResumeUpload.jsx';
import JobListings from '../pages/JobListings.jsx';
import JobDetails from '../pages/JobDetails.jsx';
import ApplicationTracker from '../pages/ApplicationTracker.jsx';
import AdminPanel from '../pages/AdminPanel.jsx';
import Navbar from '../components/Navbar.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { loginStart, loginSuccess, logout } from '../redux/authSlice.js';
import { apiFetch } from '../utils/api.js';

export default function AppRoutes() {
  const dispatch = useDispatch();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('careergenie_token');
      if (token) {
        dispatch(loginStart());
        try {
          const data = await apiFetch('/auth/me');
          dispatch(loginSuccess({ user: data.user, token }));
        } catch (err) {
          console.error('Session initialization failed:', err.message);
          dispatch(logout());
        }
      }
    };
    initAuth();
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-vanilla text-dark-text flex flex-col font-sans">
      <Navbar />
      <div className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/jobs" element={<JobListings />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          
          {/* Student Protected Routes */}
          <Route path="/dashboard/student" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/resume" element={
            <ProtectedRoute allowedRoles={['student']}>
              <ResumeUpload />
            </ProtectedRoute>
          } />
          <Route path="/applications" element={
            <ProtectedRoute allowedRoles={['student']}>
              <ApplicationTracker />
            </ProtectedRoute>
          } />

          {/* Recruiter Protected Routes */}
          <Route path="/dashboard/recruiter" element={
            <ProtectedRoute allowedRoles={['recruiter', 'faculty_coordinator']}>
              <RecruiterDashboard />
            </ProtectedRoute>
          } />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPanel />
            </ProtectedRoute>
          } />
          
          {/* Fallback route */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-center px-4 animate-slide-up">
              <span className="text-6xl mb-4">🍂</span>
              <h2 className="text-3xl font-extrabold text-bloodstone mb-2">404 - Page Not Found</h2>
              <p className="text-muted-text text-sm mb-6 max-w-sm">The page you are looking for doesn't exist or has been relocated.</p>
              <Link to="/" className="bg-bloodstone hover:bg-bloodstone-hover text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-all shadow hover:-translate-y-0.5">
                Go to Home
              </Link>
            </div>
          } />
        </Routes>
      </div>
    </div>
  );
}
