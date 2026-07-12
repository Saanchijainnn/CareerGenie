import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api.js';
import { useSelector } from 'react-redux';

export default function RecruiterDashboard() {
  const { user } = useSelector((state) => state.auth);
  
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  
  // Post Job Form State
  const [showPostForm, setShowPostForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSkills, setNewSkills] = useState('');
  const [newType, setNewType] = useState('full-time');
  const [newDeadline, setNewDeadline] = useState('');

  const [loading, setLoading] = useState(true);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchRecruiterJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/jobs?limit=100');
      // Filter jobs posted by this recruiter
      const recruiterJobs = (data.jobs || []).filter(
        (job) => job.recruiterId === user?.id
      );
      setJobs(recruiterJobs);
    } catch (err) {
      setError(err.message || 'Failed to load recruiter postings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchRecruiterJobs();
    }
  }, [user]);

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setApplicantsLoading(true);
    setError(null);
    try {
      const data = await apiFetch(`/applications/job/${job.id || job._id}`);
      setApplicants(data.applicants || []);
    } catch (err) {
      setError(err.message || 'Failed to load applicants.');
    } finally {
      setApplicantsLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    setActionLoading(true);
    setError(null);
    try {
      await apiFetch(`/applications/${appId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      // Refresh applicants list
      if (selectedJob) {
        const data = await apiFetch(`/applications/job/${selectedJob.id || selectedJob._id}`);
        setApplicants(data.applicants || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to update applicant status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg('');

    if (!newTitle || !newDesc || !newSkills || !newDeadline) {
      setFormError('All fields are required.');
      return;
    }

    const skillsArray = newSkills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (skillsArray.length === 0) {
      setFormError('Please enter at least one skill.');
      return;
    }

    try {
      await apiFetch('/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          requiredSkills: skillsArray,
          type: newType,
          deadline: newDeadline
        })
      });

      setSuccessMsg('Job posting created successfully! Awaiting coordinator approval.');
      setNewTitle('');
      setNewDesc('');
      setNewSkills('');
      setNewDeadline('');
      
      // Refresh list
      fetchRecruiterJobs();
      
      // Close form after timeout
      setTimeout(() => {
        setShowPostForm(false);
        setSuccessMsg('');
      }, 2000);
    } catch (err) {
      setFormError(err.message || 'Failed to post job vacancy.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 text-sm">Loading Recruiter Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Recruiter Dashboard</h1>
            <p className="text-slate-400 text-sm">Post job openings, track applicants, and review AI-ranked candidate scores.</p>
          </div>
          <div>
            <button 
              onClick={() => {
                setShowPostForm(!showPostForm);
                setSelectedJob(null);
              }}
              className="bg-blue-600 hover:bg-blue-750 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-md"
            >
              {showPostForm ? 'Close Post Form' : '+ Post New Job'}
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2.5 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Post Job Form */}
        {showPostForm && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg max-w-2xl mx-auto space-y-4">
            <h2 className="text-xl font-bold">Post a Campus Vacancy</h2>
            
            {formError && (
              <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2 rounded text-sm">
                {formError}
              </div>
            )}
            {successMsg && (
              <div className="bg-green-900/50 border border-green-800 text-green-200 px-4 py-2 rounded text-sm">
                {successMsg}
              </div>
            )}

            <form onSubmit={handlePostJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="job-title" className="block text-xs font-semibold text-slate-400 uppercase font-mono">Job Title</label>
                  <input
                    id="job-title"
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Software Dev Intern"
                    className="mt-1 w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="job-type" className="block text-xs font-semibold text-slate-400 uppercase font-mono">Job Type</label>
                  <select
                    id="job-type"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="mt-1 w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="full-time">Full-time</option>
                    <option value="internship">Internship</option>
                    <option value="part-time">Part-time</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="job-desc" className="block text-xs font-semibold text-slate-400 uppercase font-mono">Job Description</label>
                <textarea
                  id="job-desc"
                  rows="4"
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Outline the responsibilities, project scopes, and tech requirements..."
                  className="mt-1 w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="required-skills" className="block text-xs font-semibold text-slate-400 uppercase font-mono">Required Skills (Comma separated)</label>
                  <input
                    id="required-skills"
                    type="text"
                    required
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    placeholder="React, Node.js, SQL, Docker"
                    className="mt-1 w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="deadline" className="block text-xs font-semibold text-slate-400 uppercase font-mono">Application Deadline</label>
                  <input
                    id="deadline"
                    type="date"
                    required
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="mt-1 w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-md text-sm"
              >
                Post Job Openings
              </button>
            </form>
          </div>
        )}

        {/* Postings Table */}
        {!showPostForm && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Col: Jobs List */}
            <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
              <h2 className="text-lg font-bold">Your Postings</h2>
              <div className="space-y-3">
                {jobs.length > 0 ? (
                  jobs.map((job) => (
                    <div 
                      key={job.id || job._id} 
                      onClick={() => handleViewApplicants(job)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 ${
                        selectedJob?.id === job.id || selectedJob?._id === job._id
                          ? 'bg-slate-950 border-blue-500'
                          : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold">{job.title}</h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                          job.status === 'approved' 
                            ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                            : job.status === 'rejected'
                              ? 'bg-red-500/10 text-red-400 border-red-500/20'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {job.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-450 text-[10px] font-mono">Type: <span className="capitalize">{job.type}</span></p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-xs text-slate-500 font-mono">
                    No jobs posted yet.
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Ranked Applicant Queue */}
            <div className="lg:col-span-2 space-y-6">
              {selectedJob ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <div>
                      <h2 className="text-lg font-bold">Applicants for {selectedJob.title}</h2>
                      <p className="text-xs text-slate-400">Ranked dynamically by AI vector match scores.</p>
                    </div>
                    <span className="bg-blue-600/10 text-blue-400 border border-blue-500/20 text-xs px-2.5 py-1 rounded-full font-mono font-bold">
                      {applicants.length} Total
                    </span>
                  </div>

                  {applicantsLoading ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  ) : applicants.length > 0 ? (
                    <div className="space-y-3">
                      {applicants.map((applicant) => (
                        <div key={applicant.id || applicant._id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-800 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 bg-slate-800 rounded-full flex items-center justify-center font-bold text-slate-200">
                              {applicant.studentName?.charAt(0) || 'S'}
                            </div>
                            <div>
                              <h3 className="text-sm font-semibold">{applicant.studentName}</h3>
                              <p className="text-slate-500 text-xs font-mono">Applied: {applicant.appliedAt?.split('T')[0]}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 justify-between sm:justify-end">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                              applicant.matchScore >= 80 
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                : applicant.matchScore >= 50
                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                  : 'bg-slate-800 text-slate-450 border-slate-700'
                            }`}>
                              {applicant.matchScore}% Match
                            </span>

                            <div className="flex items-center space-x-1.5">
                              <select
                                value={applicant.status}
                                disabled={actionLoading}
                                onChange={(e) => handleStatusChange(applicant.id || applicant._id, e.target.value)}
                                className="bg-slate-900 border border-slate-800 text-xs rounded px-2 py-1 outline-none text-slate-300 focus:ring-1 focus:ring-blue-500"
                              >
                                <option value="applied">Applied</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="accepted">Accept</option>
                                <option value="rejected">Reject</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-slate-950/40 rounded-xl border border-slate-850 text-slate-500 text-xs font-mono">
                      No applications submitted for this vacancy yet.
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-12 text-center text-slate-500 text-sm h-full flex flex-col justify-center items-center space-y-2">
                  <span>📊</span>
                  <span>Select a job posting from the left sidebar to view and rank candidates.</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
