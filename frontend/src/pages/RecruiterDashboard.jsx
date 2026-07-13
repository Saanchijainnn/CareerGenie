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
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-vanilla text-dark-text animate-fade-in">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bloodstone"></div>
          <p className="text-muted-text text-sm">Loading Recruiter Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-sage/20 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-bloodstone">Recruiter Dashboard</h1>
            <p className="text-muted-text text-sm">Post job openings, track applicants, and review AI-ranked candidate scores.</p>
          </div>
          <div>
            <button 
              onClick={() => {
                setShowPostForm(!showPostForm);
                setSelectedJob(null);
              }}
              className="bg-bloodstone hover:bg-bloodstone-hover text-white px-5 py-2.5 rounded-full text-xs font-semibold transition-colors shadow hover:shadow-md hover:-translate-y-0.5"
            >
              {showPostForm ? 'Close Post Form' : '+ Post New Job'}
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-bloodstone/10 border border-bloodstone/20 text-bloodstone px-4 py-2.5 rounded-xl text-sm animate-fade-in">
            {error}
          </div>
        )}

        {/* Post Job Form */}
        {showPostForm && (
          <div className="bg-white border border-sage/20 rounded-[20px] p-8 shadow-sm max-w-2xl mx-auto space-y-4 animate-slide-up">
            <h2 className="text-xl font-extrabold text-bloodstone">Post a Campus Vacancy</h2>
            
            {formError && (
              <div className="bg-bloodstone/10 border border-bloodstone/20 text-bloodstone px-4 py-2 rounded-xl text-sm">
                {formError}
              </div>
            )}
            {successMsg && (
              <div className="bg-sage/20 border border-sage text-bloodstone px-4 py-2 rounded-xl text-sm font-semibold">
                {successMsg}
              </div>
            )}

            <form onSubmit={handlePostJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="job-title" className="block text-xs font-bold text-muted-text uppercase tracking-wider font-mono">Job Title</label>
                  <input
                    id="job-title"
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Software Dev Intern"
                    className="mt-1.5 w-full bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="job-type" className="block text-xs font-bold text-muted-text uppercase tracking-wider font-mono">Job Type</label>
                  <select
                    id="job-type"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="mt-1.5 w-full bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                  >
                    <option value="full-time">Full-time</option>
                    <option value="internship">Internship</option>
                    <option value="part-time">Part-time</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="job-desc" className="block text-xs font-bold text-muted-text uppercase tracking-wider font-mono">Job Description</label>
                <textarea
                  id="job-desc"
                  rows="4"
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Outline the responsibilities, project scopes, and tech requirements..."
                  className="mt-1.5 w-full bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="required-skills" className="block text-xs font-bold text-muted-text uppercase tracking-wider font-mono">Required Skills (Comma separated)</label>
                  <input
                    id="required-skills"
                    type="text"
                    required
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    placeholder="React, Node.js, SQL, Docker"
                    className="mt-1.5 w-full bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="deadline" className="block text-xs font-bold text-muted-text uppercase tracking-wider font-mono">Application Deadline</label>
                  <input
                    id="deadline"
                    type="date"
                    required
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="mt-1.5 w-full bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-bloodstone hover:bg-bloodstone-hover text-white font-semibold py-3 rounded-full transition-colors shadow hover:shadow-md hover:-translate-y-0.5 duration-200 text-sm"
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
            <div className="lg:col-span-1 bg-white border border-sage/20 rounded-[20px] p-6 space-y-4 shadow-sm animate-slide-up">
              <h2 className="text-lg font-extrabold text-bloodstone">Your Postings</h2>
              <div className="space-y-3">
                {jobs.length > 0 ? (
                  jobs.map((job) => (
                    <div 
                      key={job.id || job._id} 
                      onClick={() => handleViewApplicants(job)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 ${
                        selectedJob?.id === job.id || selectedJob?._id === job._id
                          ? 'bg-vanilla/45 border-bloodstone shadow-sm'
                          : 'bg-vanilla/15 border-sage/25 hover:border-sage/45'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-bloodstone">{job.title}</h4>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono ${
                          job.status === 'approved' 
                            ? 'bg-sage/25 text-bloodstone' 
                            : job.status === 'rejected'
                              ? 'bg-bloodstone/10 text-bloodstone'
                              : 'bg-vanilla text-muted-text border border-sage/25'
                        }`}>
                          {job.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-muted-text text-[10px] font-mono font-semibold">Type: <span className="capitalize">{job.type}</span></p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-xs text-muted-text font-mono">
                    No jobs posted yet.
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Ranked Applicant Queue */}
            <div className="lg:col-span-2 space-y-6">
              {selectedJob ? (
                <div className="bg-white border border-sage/20 rounded-[20px] p-8 space-y-6 shadow-sm animate-slide-up">
                  <div className="flex justify-between items-center border-b border-sage/10 pb-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-bloodstone">Applicants for {selectedJob.title}</h2>
                      <p className="text-xs text-muted-text">Ranked dynamically by AI vector match scores.</p>
                    </div>
                    <span className="bg-sage/20 text-bloodstone text-xs px-3 py-1 rounded-full font-bold font-mono">
                      {applicants.length} Total
                    </span>
                  </div>

                  {applicantsLoading ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-bloodstone"></div>
                    </div>
                  ) : applicants.length > 0 ? (
                    <div className="space-y-3">
                      {applicants.map((applicant) => (
                        <div key={applicant.id || applicant._id} className="bg-vanilla/25 p-5 rounded-xl border border-sage/20 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-sage/45 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 bg-sage/25 rounded-full flex items-center justify-center font-bold text-bloodstone">
                              {applicant.studentName?.charAt(0) || 'S'}
                            </div>
                            <div>
                              <h3 className="text-sm font-extrabold text-bloodstone">{applicant.studentName}</h3>
                              <p className="text-muted-text text-[11px] font-mono">Applied: {applicant.appliedAt?.split('T')[0]}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 justify-between sm:justify-end">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono ${
                              applicant.matchScore >= 80 
                                ? 'bg-bloodstone text-white' 
                                : applicant.matchScore >= 50
                                  ? 'bg-sage/20 text-bloodstone'
                                  : 'bg-vanilla text-muted-text border border-sage/20'
                            }`}>
                              {applicant.matchScore}% Match
                            </span>

                            <div className="flex items-center space-x-1.5">
                              <select
                                value={applicant.status}
                                disabled={actionLoading}
                                onChange={(e) => handleStatusChange(applicant.id || applicant._id, e.target.value)}
                                className="bg-white border border-sage/40 text-xs rounded-xl px-2.5 py-1.5 outline-none text-dark-text focus:border-bloodstone focus:ring-1 focus:ring-bloodstone transition-all"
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
                    <div className="text-center py-12 bg-vanilla/15 rounded-xl border border-sage/20 text-muted-text text-xs font-mono">
                      No applications submitted for this vacancy yet.
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white border border-sage/20 rounded-[20px] p-12 text-center text-muted-text text-sm h-full flex flex-col justify-center items-center space-y-2 shadow-sm">
                  <span className="text-3xl">📊</span>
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
