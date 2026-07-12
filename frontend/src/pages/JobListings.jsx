import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { apiFetch } from '../utils/api.js';

export default function JobListings() {
  const { isAuthenticated, role } = useSelector((state) => state.auth);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        let endpoint = '/jobs?';
        const queryParams = [];
        if (searchTerm) {
          queryParams.push(`skill=${encodeURIComponent(searchTerm)}`);
        }
        if (typeFilter && typeFilter !== 'all') {
          queryParams.push(`type=${encodeURIComponent(typeFilter)}`);
        }
        
        endpoint += queryParams.join('&');
        const data = await apiFetch(endpoint);
        
        // Filter out rejected jobs for safety
        const activeJobs = (data.jobs || []).filter(j => j.status !== 'rejected');
        setJobs(activeJobs);
      } catch (err) {
        setError(err.message || 'Failed to load jobs listings.');
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchJobs, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, typeFilter]);

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Campus Placements & Openings</h1>
          <p className="text-slate-400 text-sm">Discover jobs aligned with your career interests and resume profile.</p>
        </div>

        {/* Filter Controls */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-md">
          <div className="w-full md:w-1/2">
            <label htmlFor="search-input" className="sr-only">Search jobs or skills</label>
            <input
              id="search-input"
              type="text"
              placeholder="Search by job title or skill keyword (e.g. React)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-4 w-full md:w-auto justify-end">
            <div className="flex items-center space-x-2">
              <label htmlFor="type-select" className="text-xs text-slate-400 font-mono">Job Type:</label>
              <select
                id="type-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="full-time">Full-time</option>
                <option value="internship">Internship</option>
                <option value="part-time">Part-time</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2.5 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Job Listings Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <div key={job.id || job._id} className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-6 rounded-2xl flex flex-col justify-between gap-6 transition-all shadow-lg hover:shadow-slate-900/40">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold hover:text-blue-400 transition-colors">
                      <Link to={`/jobs/${job.id || job._id}`}>{job.title}</Link>
                    </h3>
                    <p className="text-slate-400 text-xs mt-1">
                      {job.company || 'Apex Systems'} • <span className="capitalize">{job.type}</span>
                    </p>
                  </div>
                  
                  {/* Match Percentage Badge */}
                  {isAuthenticated && role === 'student' && job.matchScore !== undefined && (
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                      job.matchScore >= 80 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : job.matchScore >= 50 
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                          : 'bg-slate-800 text-slate-450 border-slate-700'
                    }`}>
                      {job.matchScore}% match
                    </span>
                  )}
                </div>

                {/* Required Skills */}
                <div className="flex flex-wrap gap-1.5">
                  {job.requiredSkills?.map((skill, idx) => (
                    <span key={idx} className="bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded text-xs font-mono">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="border-t border-slate-855 pt-4 flex justify-between items-center text-xs text-slate-500 font-mono">
                  <span>Deadline: {job.deadline?.split('T')[0] || 'Flexible'}</span>
                  <Link to={`/jobs/${job.id || job._id}`} className="bg-slate-950 hover:bg-slate-850 border border-slate-800 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800 text-slate-400 text-sm">
            No campus jobs match your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
