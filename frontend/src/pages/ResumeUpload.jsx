import React, { useState } from 'react';
import { apiFetch } from '../utils/api.js';
import { Link } from 'react-router-dom';

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError('Only PDF files are supported.');
        setFile(null);
        setFileName('');
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB.');
        setFile(null);
        setFileName('');
        return;
      }
      setError(null);
      setFile(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  const pollAnalysisStatus = async (analysisId) => {
    const maxRetries = 15;
    let retries = 0;

    const checkStatus = async () => {
      try {
        const result = await apiFetch(`/resume/analysis/${analysisId}`);
        if (result.status === 'completed') {
          setAnalyzing(false);
          setAnalysisResult(result);
          return;
        } else if (result.status === 'failed') {
          throw new Error(result.error?.message || 'NLP analysis engine failed.');
        }

        retries++;
        if (retries >= maxRetries) {
          throw new Error('Analysis timed out. Please try again.');
        }

        setProgressMsg(`Running NLP matching models (polling state: ${result.status})...`);
        setTimeout(checkStatus, 2000);
      } catch (err) {
        setAnalyzing(false);
        setError(err.message || 'Status polling failed.');
      }
    };

    setTimeout(checkStatus, 2000);
  };

  const handleUpload = async () => {
    if (!file) return;
    setAnalyzing(true);
    setAnalysisResult(null);
    setError(null);
    setProgressMsg('Uploading PDF resume to server...');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await apiFetch('/resume/upload', {
        method: 'POST',
        body: formData
      });

      setProgressMsg('Resume uploaded. Initiating background parsing...');
      pollAnalysisStatus(response.analysisId);
    } catch (err) {
      setAnalyzing(false);
      setError(err.message || 'Upload failed.');
    }
  };

  return (
    <div className="bg-slate-950 text-white min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-3xl w-full space-y-8 bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
            AI Resume Analyzer & Feedback
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Upload your resume in PDF format to get actionable optimization tips and match scores.
          </p>
        </div>

        {/* Drag and Drop Zone */}
        <div className="border-2 border-dashed border-slate-800 rounded-xl p-8 text-center bg-slate-950/40 hover:bg-slate-950/60 transition-colors flex flex-col items-center">
          <div className="text-4xl mb-4">📄</div>
          <span className="text-sm font-semibold mb-2">Drag and drop your PDF here</span>
          <span className="text-xs text-slate-500 mb-4">Supporting PDF up to 5MB</span>
          
          <input
            id="file-upload"
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          <label
            htmlFor="file-upload"
            className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-850 cursor-pointer transition-colors"
          >
            Select PDF
          </label>
          
          {fileName && (
            <div className="mt-4 text-xs text-slate-350 bg-slate-950 px-3 py-1.5 rounded border border-slate-800 flex items-center gap-2">
              <span className="text-teal-400">✓</span> {fileName}
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2.5 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || analyzing}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition-all shadow-lg ${
            !file || analyzing
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850'
              : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-blue-500/20'
          }`}
        >
          {analyzing ? 'Analyzing Resume via NLP Models...' : 'Analyze Resume'}
        </button>

        {/* Processing State */}
        {analyzing && (
          <div className="space-y-4 py-4 text-center">
            <div className="h-2 w-full bg-slate-800 rounded overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-teal-500 rounded animate-[pulse_1.5s_infinite]" style={{ width: '80%' }}></div>
            </div>
            <p className="text-xs text-slate-400 font-mono animate-pulse">{progressMsg}</p>
          </div>
        )}

        {/* Results Presentation */}
        {analysisResult && (
          <div className="border-t border-slate-800 pt-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 justify-between bg-slate-950 p-6 rounded-xl border border-slate-800 shadow-md">
              <div>
                <h3 className="text-lg font-bold">Analysis Complete!</h3>
                <p className="text-xs text-slate-400 mt-1">
                  We parsed your profile. Your skills are now updated on CareerGenie.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-slate-450">AI Score:</span>
                <span className="text-3xl font-extrabold text-teal-400 bg-teal-500/10 border border-teal-500/25 px-4 py-2 rounded-xl">
                  {analysisResult.score}/100
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-teal-400 mb-2 flex items-center gap-2">
                  <span className="text-base">✓</span> Strengths Identified
                </h4>
                <ul className="text-xs text-slate-300 space-y-2 list-disc pl-5">
                  {analysisResult.strengths && analysisResult.strengths.length > 0 ? (
                    analysisResult.strengths.map((str, idx) => <li key={idx}>{str}</li>)
                  ) : (
                    <li>Strong layout, good structure.</li>
                  )}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2">
                  <span className="text-base">⚠</span> Gaps & Suggestions
                </h4>
                <ul className="text-xs text-slate-300 space-y-2 list-disc pl-5">
                  {analysisResult.gaps && analysisResult.gaps.length > 0 ? (
                    analysisResult.gaps.map((gap, idx) => <li key={idx}>{gap}</li>)
                  ) : (
                    <li>Ensure you quantify achievements.</li>
                  )}
                </ul>
              </div>

              {analysisResult.extractedSkills && analysisResult.extractedSkills.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-blue-400 mb-2">Parsed Skills Extracted</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.extractedSkills.map((skill, idx) => (
                      <span key={idx} className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded border border-slate-700 font-mono">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysisResult.keywordSuggestions && analysisResult.keywordSuggestions.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-blue-450 mb-2">Keyword Optimization Suggestions</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.keywordSuggestions.map((kw, idx) => (
                      <span key={idx} className="bg-slate-900 text-blue-400 border border-blue-900/30 text-xs px-2.5 py-1 rounded-full font-mono">
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-between gap-4 border-t border-slate-850">
                <Link to="/dashboard/student" className="text-xs text-blue-450 hover:underline">
                  ← Back to Dashboard
                </Link>
                {analysisResult.status === 'completed' && (
                  <a 
                    href={`http://localhost:5000/api/v1/resume/analysis/${analysisResult.analysisId || analysisResult.id || analysisResult._id}/report`}
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs font-semibold text-teal-400 hover:underline"
                  >
                    Download PDF Feedback Report
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
