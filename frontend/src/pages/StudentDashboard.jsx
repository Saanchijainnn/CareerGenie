import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { apiFetch } from '../utils/api.js';

export default function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);
  
  const [profile, setProfile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        // 1. Fetch User Profile
        const profileData = await apiFetch('/auth/me');
        setProfile(profileData.profile);

        // 2. Fetch Latest Resume Analysis if exists
        if (profileData.profile?.latestResumeAnalysisId) {
          const analysisData = await apiFetch(`/resume/analysis/${profileData.profile.latestResumeAnalysisId}`);
          setAnalysis(analysisData);
        }

        // 3. Fetch Student Applications
        const appsData = await apiFetch('/applications/me');
        setApplications(appsData.applications || []);

        // 4. Fetch Recommended Jobs (with student match percentage)
        const jobsData = await apiFetch('/jobs?limit=50');
        const sortedMatchedJobs = (jobsData.jobs || [])
          .filter(job => job.matchScore !== undefined && job.matchScore >= 50)
          .sort((a, b) => b.matchScore - a.matchScore)
          .slice(0, 4);
        
        setRecommendedJobs(sortedMatchedJobs);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center bg-slate-950 text-white min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-md space-y-4">
          <div className="text-red-500 text-4xl">⚠</div>
          <h2 className="text-xl font-bold">Failed to Load Dashboard</h2>
          <p className="text-slate-400 text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const resumeScore = analysis?.score || 0;

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Student Dashboard</h1>
            <p className="text-slate-400 text-sm">Welcome back, {user?.name}. Check your AI resume analysis and job matches.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/resume" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md">
              {profile?.latestResumeAnalysisId ? 'Re-upload Resume' : 'Upload Resume'}
            </Link>
            <Link to="/jobs" className="bg-slate-900 border border-slate-800 hover:bg-slate-850 px-4 py-2 rounded-lg text-sm font-semibold transition-all">
              Search Jobs
            </Link>
          </div>
        </header>

        {/* Resume Score & Feedback Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Resume Score Card */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between items-center gap-6 shadow-lg">
            <div className="text-center">
              <h2 className="text-lg font-bold mb-1">Resume Score</h2>
              <p className="text-slate-400 text-xs">Based on AI parser models</p>
            </div>
            
            {profile?.latestResumeAnalysisId ? (
              <div className="relative flex items-center justify-center">
                <svg className="w-36 h-36 transform -rotate-90">
                  <circle cx="72" cy="72" r="56" className="stroke-slate-800 fill-none" strokeWidth="8" />
                  <circle cx="72" cy="72" r="56" className="stroke-teal-500 fill-none" strokeWidth="8" 
                    strokeDasharray="351.8" strokeDashoffset={351.8 - (351.8 * resumeScore) / 100} />
                </svg>
                <span className="absolute text-4xl font-extrabold">{resumeScore}%</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
                <span className="text-slate-500 text-4xl">📄</span>
                <p className="text-slate-400 text-xs max-w-[200px]">No resume uploaded yet. Get scored instantly.</p>
                <Link to="/resume" className="text-xs text-blue-400 hover:underline font-semibold">Upload Now →</Link>
              </div>
            )}

            <div className="text-center">
              {profile?.latestResumeAnalysisId ? (
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  resumeScore >= 80 
                    ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' 
                    : resumeScore >= 60 
                      ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' 
                      : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {resumeScore >= 80 ? 'Excellent Match Fit' : resumeScore >= 60 ? 'Good Potential' : 'Needs Optimization'}
                </span>
              ) : (
                <span className="bg-slate-800 text-slate-400 border border-slate-700 text-xs px-3 py-1 rounded-full">
                  Not Scored
                </span>
              )}
            </div>
          </div>

          {/* Feedback Card */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-lg font-bold flex justify-between items-center">
                <span>AI Actionable Feedback</span>
                {profile?.latestResumeAnalysisId && analysis?.status === 'completed' && (
                  <a 
                    href={`http://localhost:5000/api/v1/resume/analysis/${profile.latestResumeAnalysisId}/report`} 
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-blue-450 hover:underline"
                  >
                    Download PDF Report
                  </a>
                )}
              </h2>
              
              {profile?.latestResumeAnalysisId ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <h3 className="text-sm font-semibold text-teal-400 mb-2 flex items-center gap-2">
                      <span className="text-base">✓</span> Strengths
                    </h3>
                    <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                      {analysis?.strengths && analysis.strengths.length > 0 ? (
                        analysis.strengths.map((str, idx) => <li key={idx}>{str}</li>)
                      ) : (
                        <li>Strong profile structure.</li>
                      )}
                    </ul>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <h3 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2">
                      <span className="text-base">⚠</span> Gaps & Suggestions
                    </h3>
                    <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                      {analysis?.gaps && analysis.gaps.length > 0 ? (
                        analysis.gaps.map((gap, idx) => <li key={idx}>{gap}</li>)
                      ) : (
                        <li>Add certifications and project details.</li>
                      )}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-32 bg-slate-950/50 rounded-xl border border-slate-800 text-center p-4">
                  <p className="text-slate-400 text-sm">Upload a PDF resume to unlock automated recommendations, extracted skill lists, and structured strengths/gaps breakdowns.</p>
                </div>
              )}
            </div>

            {analysis?.extractedSkills && analysis.extractedSkills.length > 0 && (
              <div className="border-t border-slate-850 pt-4 mt-4">
                <h4 className="text-xs text-slate-450 font-mono mb-2">EXTRACTED SKILLS:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.extractedSkills.map((skill, index) => (
                    <span key={index} className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded border border-slate-700 font-mono">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Jobs & Applications Statuses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Job Recommendations */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-lg">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Top Recommended Matches</h2>
              <Link to="/jobs" className="text-xs text-blue-400 hover:underline">Browse All</Link>
            </div>
            
            <div className="space-y-3">
              {recommendedJobs.length > 0 ? (
                recommendedJobs.map((job) => (
                  <div key={job.id || job._id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold">{job.title}</h3>
                      <p className="text-slate-400 text-xs">{job.companyName || 'Apex Systems'} • {job.type}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/25 px-2.5 py-1 rounded-full">
                        {job.matchScore}% Match
                      </span>
                      <Link to={`/jobs/${job.id || job._id}`} className="bg-slate-900 border border-slate-850 text-xs px-3 py-1.5 rounded-lg hover:bg-slate-800 font-semibold transition-colors">
                        View
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-slate-950/50 rounded-xl border border-slate-800 text-slate-400 text-xs">
                  No matches scoring $\ge 50\%$ found. Ensure your resume contains matching skills!
                </div>
              )}
            </div>
          </div>

          {/* Application Tracking */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-lg">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Recent Application Statuses</h2>
              <Link to="/applications" className="text-xs text-blue-400 hover:underline font-semibold">Detailed Tracker →</Link>
            </div>

            <div className="space-y-3">
              {applications.length > 0 ? (
                applications.slice(0, 4).map((app) => (
                  <div key={app.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold">{app.jobTitle}</h3>
                      <p className="text-slate-400 text-xs">Applied on {app.appliedAt?.split('T')[0] || 'Recently'}</p>
                    </div>
                    <div>
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${
                        app.status === 'accepted' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : app.status === 'rejected'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : app.status === 'reviewed'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              : 'bg-slate-550/10 text-slate-400 border-slate-500/20'
                      }`}>
                        {app.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-slate-950/50 rounded-xl border border-slate-800 text-slate-400 text-xs">
                  You haven't submitted any job applications yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
