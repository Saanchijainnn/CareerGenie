import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api.js';

export default function AdminPanel() {
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    avgMatchScore: 0
  });
  
  const [users, setUsers] = useState([]);
  const [pendingJobs, setPendingJobs] = useState([]);
  
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Analytics
      const analyticsData = await apiFetch('/admin/analytics');
      setAnalytics(analyticsData);

      // 2. Fetch Users (using current filters)
      let usersEndpoint = '/admin/users?limit=50';
      if (roleFilter) usersEndpoint += `&role=${roleFilter}`;
      if (statusFilter) usersEndpoint += `&status=${statusFilter}`;
      const usersData = await apiFetch(usersEndpoint);
      setUsers(usersData.users || []);

      // 3. Fetch Pending Jobs
      const pendingJobsData = await apiFetch('/admin/jobs/pending');
      setPendingJobs(pendingJobsData.jobs || []);
    } catch (err) {
      setError(err.message || 'Failed to load administrator records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [roleFilter, statusFilter]);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    setActionLoading(true);
    setError(null);
    try {
      const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
      await apiFetch(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      // Refresh
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update user status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveJob = async (jobId) => {
    setActionLoading(true);
    setError(null);
    try {
      await apiFetch(`/admin/jobs/${jobId}/approve`, {
        method: 'PATCH'
      });
      // Refresh
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to approve job vacancy.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectJob = async (jobId) => {
    setActionLoading(true);
    setError(null);
    try {
      await apiFetch(`/admin/jobs/${jobId}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ reason: 'Does not meet campus requirements standards' })
      });
      // Refresh
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to reject job vacancy.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 text-sm">Loading Administration Oversight Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Admin Oversight Panel</h1>
          <p className="text-slate-400 text-sm">Platform administration, user management, and job posting moderation queue.</p>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2.5 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Platform Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-md">
            <span className="text-[10px] text-slate-450 font-mono font-bold">TOTAL USERS</span>
            <div className="text-2xl font-bold mt-1">{analytics.totalUsers}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-md">
            <span className="text-[10px] text-slate-450 font-mono font-bold">TOTAL JOBS POSTED</span>
            <div className="text-2xl font-bold mt-1">{analytics.totalJobs}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-md">
            <span className="text-[10px] text-slate-455 font-mono font-bold">PENDING APPROVALS</span>
            <div className={`text-2xl font-bold mt-1 ${pendingJobs.length > 0 ? 'text-amber-400' : ''}`}>
              {pendingJobs.length}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-md">
            <span className="text-[10px] text-slate-450 font-mono font-bold">AVG PLACEMENT MATCH SCORE</span>
            <div className="text-2xl font-bold mt-1 text-teal-400">{analytics.avgMatchScore}%</div>
          </div>
        </div>

        {/* Main Grid: User Management and Approvals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* User Management Section */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-lg font-bold">User Database Accounts</h2>
              
              <div className="flex flex-wrap gap-2">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs rounded px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">All Roles</option>
                  <option value="student">Student</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="admin">Admin</option>
                </select>
                
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs rounded px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-350">
                <thead className="bg-slate-950 text-slate-400 font-mono uppercase">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.length > 0 ? (
                    users.map((u) => (
                      <tr key={u.id || u._id} className="hover:bg-slate-850/50">
                        <td className="p-3 font-semibold text-white">{u.name}</td>
                        <td className="p-3 capitalize font-mono text-[10px] text-blue-450">{u.role}</td>
                        <td className="p-3">{u.email}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            u.status === 'active' 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-red-500/10 text-red-400 border-red-500/20'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            disabled={actionLoading || u.id === 'mock-admin-id'}
                            onClick={() => handleToggleUserStatus(u.id || u._id, u.status)}
                            className={`font-semibold hover:underline text-[10px] ${
                              u.status === 'active' ? 'text-red-400' : 'text-emerald-400'
                            } ${u.id === 'mock-admin-id' ? 'opacity-30 cursor-not-allowed' : ''}`}
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-3 text-center text-slate-550 font-mono">
                        No user records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Job Approval Queue */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
            <h2 className="text-lg font-bold">Moderation Queue</h2>
            <div className="space-y-4">
              {pendingJobs.length > 0 ? (
                pendingJobs.map((job) => (
                  <div key={job.id || job._id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold">{job.title}</h4>
                      <p className="text-[10px] text-slate-400">{job.recruiter}</p>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        disabled={actionLoading}
                        onClick={() => handleApproveJob(job.id || job._id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-[10px] font-semibold transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        disabled={actionLoading}
                        onClick={() => handleRejectJob(job.id || job._id)}
                        className="bg-red-650 hover:bg-red-750 text-white px-3 py-1 rounded text-[10px] font-semibold transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-slate-950/40 rounded-xl border border-slate-855 text-slate-500 text-xs font-mono">
                  Moderation queue clean!
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
