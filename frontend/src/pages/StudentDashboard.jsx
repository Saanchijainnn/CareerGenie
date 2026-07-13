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
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-vanilla text-dark-text animate-fade-in">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bloodstone"></div>
          <p className="text-muted-text text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center">
        <div className="bg-white border border-sage/25 p-8 rounded-[20px] max-w-md space-y-4 shadow-sm animate-slide-up">
          <div className="text-bloodstone text-4xl">⚠</div>
          <h2 className="text-xl font-extrabold text-bloodstone">Failed to Load Dashboard</h2>
          <p className="text-muted-text text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-bloodstone hover:bg-bloodstone-hover text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors shadow"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const resumeScore = analysis?.score || 0;

  return (
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-sage/20 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-bloodstone">Student Dashboard</h1>
            <p className="text-muted-text text-sm">Welcome back, {user?.name}. Check your AI resume analysis and job matches.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/resume" className="bg-bloodstone hover:bg-bloodstone-hover text-white px-5 py-2.5 rounded-full text-xs font-semibold transition-all shadow hover:shadow-md hover:-translate-y-0.5 duration-200">
              {profile?.latestResumeAnalysisId ? 'Re-upload Resume' : 'Upload Resume'}
            </Link>
            <Link to="/jobs" className="bg-transparent hover:bg-sage/10 border border-bloodstone/35 text-bloodstone px-5 py-2.5 rounded-full text-xs font-semibold transition-all hover:-translate-y-0.5 duration-200">
              Search Jobs
            </Link>
          </div>
        </header>

        {/* Resume Score & Feedback Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Resume Score Card */}
          <div className="bg-white border border-sage/20 p-8 rounded-[20px] flex flex-col justify-between items-center gap-6 shadow-sm animate-slide-up">
            <div className="text-center">
              <h2 className="text-lg font-extrabold text-bloodstone mb-1">Resume Score</h2>
              <p className="text-muted-text text-xs">Based on AI parser models</p>
            </div>
            
            {profile?.latestResumeAnalysisId ? (
              <div className="relative flex items-center justify-center">
                <svg className="w-36 h-36 transform -rotate-90">
                  <circle cx="72" cy="72" r="56" className="stroke-vanilla fill-none" strokeWidth="8" />
                  <circle cx="72" cy="72" r="56" className="stroke-bloodstone fill-none" strokeWidth="8" 
                    strokeDasharray="351.8" strokeDashoffset={351.8 - (351.8 * resumeScore) / 100} />
                </svg>
                <span className="absolute text-4xl font-extrabold text-bloodstone font-mono">{resumeScore}%</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
                <span className="text-muted-text text-4xl">📄</span>
                <p className="text-muted-text text-xs max-w-[200px]">No resume uploaded yet. Get scored instantly.</p>
                <Link to="/resume" className="text-xs text-bloodstone hover:underline font-bold">Upload Now →</Link>
              </div>
            )}

            <div className="text-center">
              {profile?.latestResumeAnalysisId ? (
                <span className={`px-3.5 py-1 rounded-full text-xs font-bold border ${
                  resumeScore >= 80 
                    ? 'bg-sage/20 text-bloodstone border-sage/35' 
                    : resumeScore >= 60 
                      ? 'bg-vanilla text-bloodstone border-sage/30' 
                      : 'bg-bloodstone/10 text-bloodstone border-bloodstone/15'
                }`}>
                  {resumeScore >= 80 ? 'Excellent Match Fit' : resumeScore >= 60 ? 'Good Potential' : 'Needs Optimization'}
                </span>
              ) : (
                <span className="bg-vanilla text-muted-text border border-sage/25 text-xs px-3.5 py-1 rounded-full">
                  Not Scored
                </span>
              )}
            </div>
          </div>

          {/* Feedback Card */}
          <div className="lg:col-span-2 bg-white border border-sage/20 p-8 rounded-[20px] space-y-4 shadow-sm flex flex-col justify-between animate-slide-up">
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-bloodstone flex justify-between items-center">
                <span>AI Actionable Feedback</span>
                {profile?.latestResumeAnalysisId && analysis?.status === 'completed' && (
                  <a 
                    href={`http://localhost:5000/api/v1/resume/analysis/${profile.latestResumeAnalysisId}/report`} 
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-bloodstone hover:underline"
                  >
                    Download PDF Report
                  </a>
                )}
              </h2>
              
              {profile?.latestResumeAnalysisId ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-vanilla/25 p-5 rounded-xl border border-sage/20">
                    <h3 className="text-sm font-bold text-bloodstone mb-2 flex items-center gap-2">
                      <span className="text-base">✓</span> Strengths
                    </h3>
                    <ul className="text-xs text-dark-text space-y-1.5 list-disc pl-4">
                      {analysis?.strengths && analysis.strengths.length > 0 ? (
                        analysis.strengths.map((str, idx) => <li key={idx}>{str}</li>)
                      ) : (
                        <li>Strong profile structure.</li>
                      )}
                    </ul>
                  </div>

                  <div className="bg-vanilla/25 p-5 rounded-xl border border-sage/20">
                    <h3 className="text-sm font-bold text-bloodstone/80 mb-2 flex items-center gap-2">
                      <span className="text-base">⚠</span> Gaps & Suggestions
                    </h3>
                    <ul className="text-xs text-dark-text space-y-1.5 list-disc pl-4">
                      {analysis?.gaps && analysis.gaps.length > 0 ? (
                        analysis.gaps.map((gap, idx) => <li key={idx}>{gap}</li>)
                      ) : (
                        <li>Add certifications and project details.</li>
                      )}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-32 bg-vanilla/25 rounded-xl border border-sage/20 text-center p-4">
                  <p className="text-muted-text text-sm">Upload a PDF resume to unlock automated recommendations, extracted skill lists, and structured strengths/gaps breakdowns.</p>
                </div>
              )}
            </div>

            {analysis?.extractedSkills && analysis.extractedSkills.length > 0 && (
              <div className="border-t border-sage/10 pt-4 mt-4">
                <h4 className="text-[10px] font-bold text-muted-text tracking-wider uppercase font-mono mb-2">EXTRACTED SKILLS:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.extractedSkills.map((skill, index) => (
                    <span key={index} className="bg-vanilla text-bloodstone text-[10px] px-2.5 py-1 rounded border border-sage/25 font-mono font-semibold uppercase">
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
          <div className="bg-white border border-sage/20 p-8 rounded-[20px] space-y-4 shadow-sm animate-slide-up">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-extrabold text-bloodstone">Top Recommended Matches</h2>
              <Link to="/jobs" className="text-xs text-bloodstone font-bold hover:underline">Browse All</Link>
            </div>
            
            <div className="space-y-3">
              {recommendedJobs.length > 0 ? (
                recommendedJobs.map((job) => (
                  <div key={job.id || job._id} className="bg-vanilla/25 p-4 rounded-xl border border-sage/20 hover:border-sage/45 transition-all flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-extrabold text-bloodstone">{job.title}</h3>
                      <p className="text-muted-text text-xs">{job.companyName || 'Apex Systems'} • {job.type}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-bold bg-sage/20 text-bloodstone px-2.5 py-1 rounded-full font-mono">
                        {job.matchScore}% Match
                      </span>
                      <Link to={`/jobs/${job.id || job._id}`} className="bg-bloodstone hover:bg-bloodstone-hover text-white text-xs px-4 py-1.5 rounded-full font-semibold shadow hover:shadow-md transition-all">
                        View
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-vanilla/25 rounded-xl border border-sage/20 text-muted-text text-xs">
                  No matches scoring &ge; 50% found. Ensure your resume contains matching skills!
                </div>
              )}
            </div>
          </div>

          {/* Application Tracking */}
          <div className="bg-white border border-sage/20 p-8 rounded-[20px] space-y-4 shadow-sm animate-slide-up">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-extrabold text-bloodstone">Recent Application Statuses</h2>
              <Link to="/applications" className="text-xs text-bloodstone font-bold hover:underline">Detailed Tracker →</Link>
            </div>

            <div className="space-y-3">
              {applications.length > 0 ? (
                applications.slice(0, 4).map((app) => (
                  <div key={app.id} className="bg-vanilla/25 p-4 rounded-xl border border-sage/20 flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-extrabold text-bloodstone">{app.jobTitle}</h3>
                      <p className="text-muted-text text-xs">Applied on {app.appliedAt?.split('T')[0] || 'Recently'}</p>
                    </div>
                    <div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                        app.status === 'accepted' 
                          ? 'bg-sage/25 text-bloodstone border-none' 
                          : app.status === 'rejected'
                            ? 'bg-bloodstone/10 text-bloodstone border-none'
                            : app.status === 'reviewed'
                              ? 'bg-vanilla text-bloodstone border border-sage/25'
                              : 'bg-vanilla text-muted-text border border-sage/20'
                      }`}>
                        {app.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-vanilla/25 rounded-xl border border-sage/20 text-muted-text text-xs">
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
