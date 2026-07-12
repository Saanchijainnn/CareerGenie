import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex-grow flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-full px-3 py-1 mb-8">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs text-slate-400 font-medium">Now live for campus placements</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
          Bridge the Gap Between <br />
          <span className="bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
            Skills and Placements
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-3xl mb-12 leading-relaxed">
          CareerGenie is an AI-powered campus recruitment system. Upload your resume to get instant, actionable feedback, and get automatically matched to job opportunities tailored for you.
        </p>

        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-16">
          <Link
            to="/signup"
            className="bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-blue-500/20 transition-all"
          >
            Get Started (Free)
          </Link>
          <Link
            to="/jobs"
            className="bg-slate-900 hover:bg-slate-850 text-white text-base font-semibold px-8 py-4 rounded-xl border border-slate-800 transition-all"
          >
            Browse Campus Jobs
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl text-left">
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800/80 backdrop-blur">
            <div className="text-3xl mb-4">🧬</div>
            <h3 className="text-lg font-bold mb-2">Smart Resume Analyzer</h3>
            <p className="text-slate-400 text-sm">
              Get an instant score with an breakdown of your strengths, resume gaps, and specific keyword recommendations.
            </p>
          </div>

          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800/80 backdrop-blur">
            <div className="text-3xl mb-4">🎯</div>
            <h3 className="text-lg font-bold mb-2">Vector Skill Matching</h3>
            <p className="text-slate-400 text-sm">
              Our NLP engine calculates a match percentage between your resume and job requirements, going beyond keyword matches.
            </p>
          </div>

          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800/80 backdrop-blur">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-lg font-bold mb-2">Recruiter Dashboards</h3>
            <p className="text-slate-400 text-sm">
              Track applicant count, view ranked candidates by matching percentage, and manage placement pipelines.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        &copy; 2026 CareerGenie. Made for campus success.
      </footer>
    </div>
  );
}
