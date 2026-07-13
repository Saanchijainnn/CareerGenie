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
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-vanilla text-dark-text animate-fade-in">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bloodstone"></div>
          <p className="text-muted-text text-sm">Loading Administration Oversight Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-bloodstone">Admin Oversight Panel</h1>
          <p className="text-muted-text text-sm">Platform administration, user management, and job posting moderation queue.</p>
        </div>

        {error && (
          <div className="bg-bloodstone/10 border border-bloodstone/20 text-bloodstone px-4 py-2.5 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Platform Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white border border-sage/20 p-6 rounded-2xl shadow-sm animate-slide-up">
            <span className="text-[10px] text-muted-text font-mono font-bold tracking-wider uppercase">TOTAL USERS</span>
            <div className="text-3xl font-extrabold mt-1 text-bloodstone font-mono">{analytics.totalUsers}</div>
          </div>
          <div className="bg-white border border-sage/20 p-6 rounded-2xl shadow-sm animate-slide-up">
            <span className="text-[10px] text-muted-text font-mono font-bold tracking-wider uppercase">TOTAL JOBS POSTED</span>
            <div className="text-3xl font-extrabold mt-1 text-bloodstone font-mono">{analytics.totalJobs}</div>
          </div>
          <div className="bg-white border border-sage/20 p-6 rounded-2xl shadow-sm animate-slide-up">
            <span className="text-[10px] text-muted-text font-mono font-bold tracking-wider uppercase">PENDING APPROVALS</span>
            <div className={`text-3xl font-extrabold mt-1 font-mono ${pendingJobs.length > 0 ? 'text-bloodstone animate-pulse font-bold' : 'text-bloodstone/70'}`}>
              {pendingJobs.length}
            </div>
          </div>
          <div className="bg-white border border-sage/20 p-6 rounded-2xl shadow-sm animate-slide-up">
            <span className="text-[10px] text-muted-text font-mono font-bold tracking-wider uppercase">AVG MATCH SCORE</span>
            <div className="text-3xl font-extrabold mt-1 text-bloodstone font-mono">{analytics.avgMatchScore}%</div>
          </div>
        </div>

        {/* Main Grid: User Management and Approvals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* User Management Section */}
          <div className="lg:col-span-2 bg-white border border-sage/20 rounded-[20px] p-8 shadow-sm space-y-4 animate-slide-up">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-lg font-extrabold text-bloodstone">User Database Accounts</h2>
              
              <div className="flex flex-wrap gap-2">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-vanilla/30 border border-sage/40 text-xs rounded-xl px-3 py-2 outline-none text-dark-text focus:border-bloodstone transition-all"
                >
                  <option value="">All Roles</option>
                  <option value="student">Student</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="admin">Admin</option>
                </select>
                
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-vanilla/30 border border-sage/40 text-xs rounded-xl px-3 py-2 outline-none text-dark-text focus:border-bloodstone transition-all"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-dark-text">
                <thead className="bg-vanilla text-bloodstone font-mono font-bold uppercase">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage/10">
                  {users.length > 0 ? (
                    users.map((u) => (
                      <tr key={u.id || u._id} className="hover:bg-vanilla/20">
                        <td className="p-3 font-semibold text-bloodstone">{u.name}</td>
                        <td className="p-3 capitalize font-mono text-[10px] text-bloodstone/70 font-semibold">{u.role}</td>
                        <td className="p-3 text-muted-text font-mono">{u.email}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono ${
                            u.status === 'active' 
                              ? 'bg-sage/25 text-bloodstone' 
                              : 'bg-bloodstone/10 text-bloodstone'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            disabled={actionLoading || u.id === 'mock-admin-id'}
                            onClick={() => handleToggleUserStatus(u.id || u._id, u.status)}
                            className={`font-bold hover:underline text-[10px] ${
                              u.status === 'active' ? 'text-bloodstone/80' : 'text-bloodstone'
                            } ${u.id === 'mock-admin-id' ? 'opacity-30 cursor-not-allowed' : ''}`}
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-3 text-center text-muted-text/50 font-mono">
                        No user records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Job Approval Queue */}
          <div className="bg-white border border-sage/20 rounded-[20px] p-8 shadow-sm space-y-4 animate-slide-up">
            <h2 className="text-lg font-extrabold text-bloodstone">Moderation Queue</h2>
            <div className="space-y-4">
              {pendingJobs.length > 0 ? (
                pendingJobs.map((job) => (
                  <div key={job.id || job._id} className="bg-vanilla/25 p-5 rounded-xl border border-sage/20 shadow-sm hover:border-sage/45 transition-all space-y-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-bloodstone">{job.title}</h4>
                      <p className="text-[10px] text-muted-text font-mono font-semibold">{job.recruiter}</p>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        disabled={actionLoading}
                        onClick={() => handleApproveJob(job.id || job._id)}
                        className="bg-bloodstone hover:bg-bloodstone-hover text-white text-[10px] font-bold px-4 py-2 rounded-full shadow hover:shadow-md transition-all"
                      >
                        Approve
                      </button>
                      <button
                        disabled={actionLoading}
                        onClick={() => handleRejectJob(job.id || job._id)}
                        className="bg-transparent border border-sage/40 hover:bg-sage/10 text-bloodstone text-[10px] font-bold px-4 py-2 rounded-full transition-all"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-vanilla/25 rounded-xl border border-sage/20 text-muted-text text-xs font-mono">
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
