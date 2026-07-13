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
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-bloodstone">Campus Placements & Openings</h1>
          <p className="text-muted-text text-sm">Discover jobs aligned with your career interests and resume profile.</p>
        </div>

        {/* Filter Controls */}
        <div className="bg-white border border-sage/20 p-6 rounded-[20px] flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
          <div className="w-full md:w-1/2">
            <label htmlFor="search-input" className="sr-only">Search jobs or skills</label>
            <input
              id="search-input"
              type="text"
              placeholder="Search by job title or skill keyword (e.g. React)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-bloodstone/20 focus:border-bloodstone focus:outline-none transition-all"
            />
          </div>

          <div className="flex gap-4 w-full md:w-auto justify-end">
            <div className="flex items-center space-x-2.5">
              <label htmlFor="type-select" className="text-xs font-semibold text-muted-text uppercase tracking-wider font-mono">Job Type:</label>
              <select
                id="type-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-vanilla/25 border border-sage/40 text-dark-text rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-bloodstone focus:outline-none transition-all"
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
          <div className="bg-bloodstone/10 border border-bloodstone/20 text-bloodstone px-4 py-2.5 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Job Listings Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-bloodstone"></div>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {jobs.map((job) => (
              <div key={job.id || job._id} className="bg-white border border-sage/20 p-8 rounded-[20px] flex flex-col justify-between gap-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300 animate-slide-up">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-extrabold text-bloodstone hover:text-bloodstone-hover transition-colors">
                      <Link to={`/jobs/${job.id || job._id}`}>{job.title}</Link>
                    </h3>
                    <p className="text-muted-text text-xs mt-1">
                      {job.company || 'Apex Systems'} • <span className="capitalize">{job.type}</span>
                    </p>
                  </div>
                  
                  {/* Match Percentage Badge */}
                  {isAuthenticated && role === 'student' && job.matchScore !== undefined && (
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono ${
                      job.matchScore >= 80 
                        ? 'bg-bloodstone text-white' 
                        : job.matchScore >= 50 
                          ? 'bg-sage/25 text-bloodstone' 
                          : 'bg-vanilla text-muted-text border border-sage/30'
                    }`}>
                      {job.matchScore}% match
                    </span>
                  )}
                </div>

                {/* Required Skills */}
                <div className="flex flex-wrap gap-1.5">
                  {job.requiredSkills?.map((skill, idx) => (
                    <span key={idx} className="bg-vanilla text-bloodstone border border-sage/25 px-2.5 py-1 rounded-md text-[10px] font-semibold tracking-wide uppercase font-mono">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="border-t border-sage/10 pt-4 flex justify-between items-center text-xs text-muted-text font-mono">
                  <span>Deadline: {job.deadline?.split('T')[0] || 'Flexible'}</span>
                  <Link to={`/jobs/${job.id || job._id}`} className="bg-bloodstone hover:bg-bloodstone-hover text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-[20px] border border-sage/20 text-muted-text text-sm">
            No campus jobs match your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
