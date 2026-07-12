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
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 text-sm">Loading your application pipeline...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center bg-slate-950 text-white min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-md space-y-4 shadow-lg">
          <div className="text-red-500 text-4xl">⚠</div>
          <h2 className="text-xl font-bold">Failed to Load Applications</h2>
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

  const columns = [
    { key: 'applied', label: 'Applied', colorClass: 'text-slate-350' },
    { key: 'reviewed', label: 'Reviewed', colorClass: 'text-blue-400' },
    { key: 'accepted', label: 'Accepted', colorClass: 'text-green-400' },
    { key: 'rejected', label: 'Rejected', colorClass: 'text-red-405' }
  ];

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center pb-4 border-b border-slate-900">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Application Tracker</h1>
            <p className="text-slate-400 text-sm">Track your submission pipelines, feedback, and placement results.</p>
          </div>
          <Link to="/jobs" className="bg-blue-600 hover:bg-blue-750 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all">
            Find More Jobs
          </Link>
        </div>

        {/* Board layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {columns.map((col) => {
            const colApps = applications.filter((app) => app.status === col.key);
            
            return (
              <div key={col.key} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-4 shadow-md flex flex-col justify-between min-h-[400px]">
                <div className="space-y-4">
                  {/* Column Header */}
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className={`text-sm font-bold ${col.colorClass}`}>{col.label}</span>
                    <span className="bg-slate-950 px-2 py-0.5 rounded text-xs text-slate-400 font-mono font-bold">
                      {colApps.length}
                    </span>
                  </div>

                  {/* Column Items */}
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {colApps.length > 0 ? (
                      colApps.map((app) => (
                        <div 
                          key={app.id || app._id} 
                          className={`bg-slate-950 p-4 rounded-xl border hover:border-slate-700 transition-all space-y-2 shadow-sm ${
                            col.key === 'accepted' 
                              ? 'border-emerald-950/50 hover:border-emerald-900/60' 
                              : col.key === 'rejected'
                                ? 'opacity-60 border-slate-850'
                                : 'border-slate-850'
                          }`}
                        >
                          <h4 className="text-sm font-bold hover:text-blue-450 transition-colors">
                            <Link to={`/jobs/${app.jobId?._id || app.jobId}`}>{app.jobTitle}</Link>
                          </h4>
                          <p className="text-[11px] text-slate-400">{app.companyName || 'Apex Systems'}</p>
                          
                          <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-850 font-mono">
                            <span>Score: {app.matchScore}%</span>
                            <span>{app.appliedAt?.split('T')[0] || 'Today'}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-xs text-slate-650 font-mono">
                        Empty column
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-center pt-2">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">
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
