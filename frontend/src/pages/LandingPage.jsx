import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="bg-vanilla text-dark-text min-h-[calc(100vh-4rem)] flex flex-col justify-between animate-fade-in">
      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex-grow flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center space-x-2 bg-sage/15 border border-sage/30 rounded-full px-3 py-1 mb-8 animate-slide-up">
          <span className="flex h-2 w-2 rounded-full bg-bloodstone"></span>
          <span className="text-[11px] text-bloodstone font-semibold tracking-wide uppercase">Now live for campus placements</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-bloodstone animate-slide-up leading-tight max-w-4xl">
          Bridge the Gap Between <br />
          <span className="font-serif italic font-normal text-muted-text">
            Skills and Placements
          </span>
        </h1>
        
        <p className="text-base md:text-lg text-muted-text max-w-2xl mb-10 leading-relaxed animate-slide-up">
          CareerGenie is an intelligent campus recruitment system. Upload your resume to get instant, actionable feedback, and get automatically matched to job opportunities tailored for you.
        </p>

        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-20 animate-slide-up">
          <Link
            to="/signup"
            className="bg-bloodstone hover:bg-bloodstone-hover text-white text-sm font-semibold px-8 py-3.5 rounded-full shadow hover:shadow-md transition-all hover:-translate-y-0.5 duration-200"
          >
            Get Started (Free)
          </Link>
          <Link
            to="/jobs"
            className="bg-transparent hover:bg-sage/10 text-bloodstone text-sm font-semibold px-8 py-3.5 rounded-full border border-bloodstone/35 transition-all hover:-translate-y-0.5 duration-200"
          >
            Browse Campus Jobs
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl text-left animate-slide-up">
          <div className="bg-white p-8 rounded-[20px] border border-sage/20 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <div className="text-3xl mb-4">🧬</div>
            <h3 className="text-base font-extrabold text-bloodstone mb-2">Smart Resume Analyzer</h3>
            <p className="text-muted-text text-xs leading-relaxed">
              Get an instant score with a detailed breakdown of your strengths, resume gaps, and specific keyword recommendations.
            </p>
          </div>

          <div className="bg-white p-8 rounded-[20px] border border-sage/20 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <div className="text-3xl mb-4">🎯</div>
            <h3 className="text-base font-extrabold text-bloodstone mb-2">Vector Skill Matching</h3>
            <p className="text-muted-text text-xs leading-relaxed">
              Our NLP engine calculates a match percentage between your resume and job requirements, going beyond simple keyword matches.
            </p>
          </div>

          <div className="bg-white p-8 rounded-[20px] border border-sage/20 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-base font-extrabold text-bloodstone mb-2">Recruiter Dashboards</h3>
            <p className="text-muted-text text-xs leading-relaxed">
              Track applicant count, view ranked candidates by matching percentage, and manage placement pipelines.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-sage/20 py-8 text-center text-xs text-muted-text bg-white/40">
        &copy; 2026 CareerGenie. Made for campus success.
      </footer>
    </div>
  );
}

