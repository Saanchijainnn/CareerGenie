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
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-vanilla text-dark-text animate-fade-in">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bloodstone"></div>
          <p className="text-muted-text text-sm">Fetching job specification...</p>
        </div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center">
        <div className="bg-white border border-sage/25 p-8 rounded-[20px] max-w-md space-y-4 shadow-sm animate-slide-up">
          <div className="text-bloodstone text-4xl">⚠</div>
          <h2 className="text-xl font-extrabold text-bloodstone">Failed to Load Job</h2>
          <p className="text-muted-text text-sm">{error}</p>
          <Link to="/jobs" className="inline-block bg-bloodstone hover:bg-bloodstone-hover text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors shadow">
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
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-sage/20 p-8 rounded-[20px] space-y-6 shadow-sm">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-bloodstone">{job?.title}</h1>
                <p className="text-bloodstone text-sm font-bold mt-1">
                  {job?.company || 'Apex Systems'}
                </p>
                <p className="text-muted-text text-xs mt-1">
                  Type: <span className="capitalize">{job?.type}</span> • Deadline: {job?.deadline?.split('T')[0] || 'Flexible'}
                </p>
              </div>
              {isAuthenticated && role === 'student' && matchScore !== null && (
                <div className="bg-sage/20 text-bloodstone border border-sage/35 px-4 py-2.5 rounded-xl text-center">
                  <span className="block text-2xl font-bold font-mono">{matchScore}%</span>
                  <span className="text-[9px] uppercase font-mono tracking-wider font-bold">AI Skill Match</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-4 border-t border-sage/10 pt-6">
              <h2 className="text-lg font-extrabold text-bloodstone">About the Role</h2>
              <p className="text-dark-text text-sm leading-relaxed whitespace-pre-line">{job?.description}</p>
            </div>

            {/* Required Skills */}
            <div className="space-y-3 border-t border-sage/10 pt-6">
              <h2 className="text-lg font-extrabold text-bloodstone">Required Skillset</h2>
              <div className="flex flex-wrap gap-2">
                {jobSkills.map((skill, idx) => (
                  <span key={idx} className="bg-vanilla text-bloodstone border border-sage/25 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold uppercase">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-bloodstone/10 border border-bloodstone/20 text-bloodstone px-4 py-2.5 rounded-xl text-sm">
                {error}
              </div>
            )}

            {applySuccessMsg && (
              <div className="bg-sage/20 border border-sage text-bloodstone px-4 py-2.5 rounded-xl text-sm font-semibold">
                {applySuccessMsg}
              </div>
            )}

            {/* Apply Button */}
            <div className="pt-4 border-t border-sage/10">
              {isAuthenticated ? (
                role === 'student' ? (
                  <button
                    onClick={handleApply}
                    disabled={applied || applyLoading}
                    className={`w-full py-3.5 rounded-full font-semibold text-sm transition-all shadow flex items-center justify-center space-x-2 ${
                      applied 
                        ? 'bg-sage/15 text-bloodstone border border-sage/30 cursor-default shadow-none'
                        : 'bg-bloodstone hover:bg-bloodstone-hover text-white hover:shadow-md hover:-translate-y-0.5 duration-200'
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
                  <div className="bg-vanilla/40 p-4 rounded-xl border border-sage/30 text-center text-xs text-muted-text">
                    Only students can submit job applications. Log in as a student to apply.
                  </div>
                )
              ) : (
                <div className="bg-vanilla/40 p-4 rounded-xl border border-sage/30 text-center text-xs text-muted-text">
                  Please{' '}
                  <Link to="/login" className="text-bloodstone hover:underline font-bold">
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
            <div className="bg-white border border-sage/20 p-8 rounded-[20px] space-y-4 shadow-sm">
              <h2 className="text-lg font-extrabold text-bloodstone">Match Summary</h2>
              <div className="text-xs text-muted-text space-y-3 font-mono">
                <div className="flex justify-between font-semibold">
                  <span>Matching Skills:</span>
                  <span className="text-bloodstone">{matchedSkills.length} / {jobSkills.length}</span>
                </div>
                
                {matchedSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {matchedSkills.map((s, i) => (
                      <span key={i} className="bg-sage/20 text-bloodstone border border-sage/25 text-[10px] px-2 py-0.5 rounded font-sans font-semibold">
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {missingSkills.length > 0 && (
                  <>
                    <div className="flex justify-between border-t border-sage/10 pt-2 font-semibold">
                      <span>Missing Skills:</span>
                      <span className="text-bloodstone/70">{missingSkills.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {missingSkills.map((s, i) => (
                        <span key={i} className="bg-bloodstone/10 text-bloodstone border border-bloodstone/15 text-[10px] px-2 py-0.5 rounded font-sans font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                <div className="h-2 w-full bg-vanilla rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-bloodstone rounded-full transition-all duration-500" 
                    style={{ width: `${matchScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Similar recommended jobs */}
          <div className="bg-white border border-sage/20 p-8 rounded-[20px] space-y-4 shadow-sm">
            <h2 className="text-lg font-extrabold text-bloodstone">Similar Recommendations</h2>
            <div className="space-y-3">
              {similarJobs.length > 0 ? (
                similarJobs.map((simJob) => (
                  <div key={simJob.id || simJob._id} className="bg-vanilla/30 p-4 rounded-xl border border-sage/20 flex justify-between items-center hover:border-sage/45 transition-all">
                    <div>
                      <h4 className="text-xs font-extrabold text-bloodstone hover:text-bloodstone-hover">
                        <Link to={`/jobs/${simJob.id || simJob._id}`}>{simJob.title}</Link>
                      </h4>
                      <p className="text-muted-text text-[10px] mt-0.5">{simJob.companyName || 'Apex Systems'}</p>
                    </div>
                    {isAuthenticated && role === 'student' && simJob.matchScore !== undefined && (
                      <span className="text-[10px] font-bold bg-sage/20 text-bloodstone px-2.5 py-0.5 rounded-full font-mono">
                        {simJob.matchScore}% match
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-xs text-muted-text">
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
