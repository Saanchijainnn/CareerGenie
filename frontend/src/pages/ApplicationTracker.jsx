import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api.js';
import { Link } from 'react-router-dom';

export default function ApplicationTracker() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch('/applications/me');
        setApplications(data.applications || []);
      } catch (err) {
        setError(err.message || 'Failed to fetch application history.');
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-vanilla text-dark-text animate-fade-in">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bloodstone"></div>
          <p className="text-muted-text text-sm">Loading your application pipeline...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center">
        <div className="bg-white border border-sage/25 p-8 rounded-[20px] max-w-md space-y-4 shadow-sm animate-slide-up">
          <div className="text-bloodstone text-4xl">⚠</div>
          <h2 className="text-xl font-extrabold text-bloodstone">Failed to Load Applications</h2>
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

  const columns = [
    { key: 'applied', label: 'Applied', colorClass: 'text-bloodstone' },
    { key: 'reviewed', label: 'Reviewed', colorClass: 'text-bloodstone/80' },
    { key: 'accepted', label: 'Accepted', colorClass: 'text-bloodstone/60' },
    { key: 'rejected', label: 'Rejected', colorClass: 'text-muted-text' }
  ];

  return (
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center pb-6 border-b border-sage/20">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-bloodstone">Application Tracker</h1>
            <p className="text-muted-text text-sm">Track your submission pipelines, feedback, and placement results.</p>
          </div>
          <Link to="/jobs" className="bg-bloodstone hover:bg-bloodstone-hover text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            Find More Jobs
          </Link>
        </div>

        {/* Board layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {columns.map((col) => {
            const colApps = applications.filter((app) => app.status === col.key);
            
            return (
              <div key={col.key} className="bg-white border border-sage/20 p-6 rounded-[20px] shadow-sm flex flex-col justify-between min-h-[450px] animate-slide-up">
                <div className="space-y-4">
                  {/* Column Header */}
                  <div className="flex justify-between items-center border-b border-sage/10 pb-3">
                    <span className={`text-sm font-extrabold ${col.colorClass}`}>{col.label}</span>
                    <span className="bg-vanilla px-2.5 py-1 rounded text-xs text-bloodstone font-bold font-mono">
                      {colApps.length}
                    </span>
                  </div>

                  {/* Column Items */}
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {colApps.length > 0 ? (
                      colApps.map((app) => (
                        <div 
                          key={app.id || app._id} 
                          className={`bg-vanilla/25 p-5 rounded-xl border hover:border-sage/45 transition-all space-y-2 shadow-sm ${
                            col.key === 'accepted' 
                              ? 'border-sage/40' 
                              : col.key === 'rejected'
                                ? 'opacity-60 border-sage/20'
                                : 'border-sage/20'
                          }`}
                        >
                          <h4 className="text-sm font-extrabold text-bloodstone hover:text-bloodstone-hover transition-colors">
                            <Link to={`/jobs/${app.jobId?._id || app.jobId}`}>{app.jobTitle}</Link>
                          </h4>
                          <p className="text-[11px] text-muted-text">{app.companyName || 'Apex Systems'}</p>
                          
                          <div className="flex justify-between items-center text-[10px] text-muted-text pt-2.5 border-t border-sage/10 font-mono font-medium">
                            <span>Score: {app.matchScore}%</span>
                            <span>{app.appliedAt?.split('T')[0] || 'Today'}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 text-xs text-muted-text/50 font-mono">
                        Empty column
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-center pt-4">
                  <span className="text-[9px] text-muted-text/60 uppercase tracking-widest font-mono font-semibold">
                    CareerGenie Pipeline
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
