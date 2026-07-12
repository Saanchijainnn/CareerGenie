import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { apiFetch } from '../utils/api.js';

export default function JobDetails() {
  const { id } = useParams();
  const { isAuthenticated, role } = useSelector((state) => state.auth);
  
  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [matchScore, setMatchScore] = useState(null);
  const [applied, setApplied] = useState(false);
  const [studentSkills, setStudentSkills] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccessMsg, setApplySuccessMsg] = useState('');

  useEffect(() => {
    const fetchJobDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch(`/jobs/${id}`);
        setJob(data.job);
        setSimilarJobs(data.similarJobs || []);
        
        if (data.matchScore !== undefined) {
          setMatchScore(data.matchScore);
        }

        // Fetch student's profile to compute matching skills breakdown
        if (isAuthenticated && role === 'student') {
          const profileData = await apiFetch('/auth/me');
          setStudentSkills(profileData.profile?.skills || []);

          // Check if already applied
          const appsData = await apiFetch('/applications/me');
          const hasApplied = (appsData.applications || []).some(
            (app) => (app.jobId?._id || app.jobId) === id
          );
          setApplied(hasApplied);
        }
      } catch (err) {
        setError(err.message || 'Failed to load job details.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id, isAuthenticated, role]);

  const handleApply = async () => {
    if (!isAuthenticated) return;
    setApplyLoading(true);
    setApplySuccessMsg('');
    setError(null);
    try {
      const response = await apiFetch('/applications', {
        method: 'POST',
        body: JSON.stringify({ jobId: id })
      });
      setApplied(true);
      setApplySuccessMsg(`Application submitted successfully! Your match score was ${response.matchScore}%.`);
    } catch (err) {
      setError(err.message || 'Application submission failed.');
    } finally {
      setApplyLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 text-sm">Fetching job specification...</p>
        </div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center bg-slate-950 text-white min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-md space-y-4">
          <div className="text-red-500 text-4xl">⚠</div>
          <h2 className="text-xl font-bold">Failed to Load Job</h2>
          <p className="text-slate-400 text-sm">{error}</p>
          <Link to="/jobs" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            Back to Job Board
          </Link>
        </div>
      </div>
    );
  }

  // Calculate matching and missing skills for Match Summary
  const jobSkills = job?.requiredSkills || [];
  const matchedSkills = jobSkills.filter(skill => 
    studentSkills.some(s => s.toLowerCase() === skill.toLowerCase())
  );
  const missingSkills = jobSkills.filter(skill => 
    !studentSkills.some(s => s.toLowerCase() === skill.toLowerCase())
  );

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 shadow-lg">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold">{job?.title}</h1>
                <p className="text-blue-450 text-sm font-semibold mt-1">
                  {job?.company || 'Apex Systems'}
                </p>
                <p className="text-slate-400 text-xs mt-1">
                  Type: <span className="capitalize">{job?.type}</span> • Deadline: {job?.deadline?.split('T')[0] || 'Flexible'}
                </p>
              </div>
              {isAuthenticated && role === 'student' && matchScore !== null && (
                <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-4 py-2 rounded-xl text-center">
                  <span className="block text-2xl font-bold">{matchScore}%</span>
                  <span className="text-[10px] uppercase font-mono tracking-wider">AI Skill Match</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-4 border-t border-slate-850 pt-6">
              <h2 className="text-lg font-bold">About the Role</h2>
              <p className="text-slate-350 text-sm leading-relaxed whitespace-pre-line">{job?.description}</p>
            </div>

            {/* Required Skills */}
            <div className="space-y-3 border-t border-slate-850 pt-6">
              <h2 className="text-lg font-bold">Required Skillset</h2>
              <div className="flex flex-wrap gap-2">
                {jobSkills.map((skill, idx) => (
                  <span key={idx} className="bg-slate-950 text-slate-350 border border-slate-800 px-3 py-1 rounded-lg text-xs font-mono">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2.5 rounded-lg text-sm">
                {error}
              </div>
            )}

            {applySuccessMsg && (
              <div className="bg-green-900/50 border border-green-800 text-green-200 px-4 py-2.5 rounded-lg text-sm">
                {applySuccessMsg}
              </div>
            )}

            {/* Apply Button */}
            <div className="pt-4 border-t border-slate-850">
              {isAuthenticated ? (
                role === 'student' ? (
                  <button
                    onClick={handleApply}
                    disabled={applied || applyLoading}
                    className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg flex items-center justify-center space-x-2 ${
                      applied 
                        ? 'bg-emerald-900/40 text-emerald-350 border border-emerald-800 cursor-default'
                        : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-blue-500/20'
                    }`}
                  >
                    {applyLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div>
                        <span>Submitting Application...</span>
                      </>
                    ) : applied ? (
                      <span>✓ Application Submitted Successfully</span>
                    ) : (
                      <span>Apply for this Job</span>
                    )}
                  </button>
                ) : (
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center text-xs text-slate-400">
                    Only students can submit job applications. Log in as a student to apply.
                  </div>
                )
              ) : (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center text-xs text-slate-400">
                  Please{' '}
                  <Link to="/login" className="text-blue-450 hover:underline font-semibold">
                    log in
                  </Link>{' '}
                  to apply for campus openings.
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Sidebar recommendations */}
        <div className="space-y-6">
          {/* Similarity score analysis */}
          {isAuthenticated && role === 'student' && matchScore !== null && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-lg">
              <h2 className="text-lg font-bold">Match Summary</h2>
              <div className="text-xs text-slate-400 space-y-3 font-mono">
                <div className="flex justify-between">
                  <span>Matching Skills:</span>
                  <span className="text-teal-400">{matchedSkills.length} / {jobSkills.length}</span>
                </div>
                
                {matchedSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {matchedSkills.map((s, i) => (
                      <span key={i} className="bg-teal-500/10 text-teal-400 border border-teal-500/20 text-[10px] px-1.5 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {missingSkills.length > 0 && (
                  <>
                    <div className="flex justify-between border-t border-slate-850 pt-2">
                      <span>Missing Skills:</span>
                      <span className="text-amber-400">{missingSkills.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {missingSkills.map((s, i) => (
                        <span key={i} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] px-1.5 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                <div className="h-1.5 w-full bg-slate-800 rounded">
                  <div 
                    className="h-full bg-teal-500 rounded transition-all duration-500" 
                    style={{ width: `${matchScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Similar recommended jobs */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-lg">
            <h2 className="text-lg font-bold">Similar Recommendations</h2>
            <div className="space-y-3">
              {similarJobs.length > 0 ? (
                similarJobs.map((simJob) => (
                  <div key={simJob.id || simJob._id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center hover:border-slate-700 transition-all">
                    <div>
                      <h4 className="text-xs font-bold hover:text-blue-400">
                        <Link to={`/jobs/${simJob.id || simJob._id}`}>{simJob.title}</Link>
                      </h4>
                      <p className="text-slate-500 text-[10px] mt-0.5">{simJob.companyName || 'Apex Systems'}</p>
                    </div>
                    {isAuthenticated && role === 'student' && simJob.matchScore !== undefined && (
                      <span className="text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/25 px-2 py-0.5 rounded-full">
                        {simJob.matchScore}% match
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-xs text-slate-500">
                  No similar vacancies found.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
