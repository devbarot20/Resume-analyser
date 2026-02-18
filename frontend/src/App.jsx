import React, { useState, useEffect } from 'react';
import { Upload, FileText, Briefcase, Target, TrendingUp, Award, CheckCircle, XCircle, AlertCircle, Search, Plus, Eye, BarChart3, ArrowRight, Zap, Star } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [activeTab, setActiveTab] = useState('analyze');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [matches, setMatches] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/jobs`);
      const data = await response.json();
      setJobs(data.jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const analyzeResume = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/analyze${selectedJob ? `?job_id=${selectedJob}` : ''}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) throw new Error('Analysis failed');

      const data = await response.json();
      setAnalysis(data);
      setActiveTab('results');
    } catch (error) {
      alert('Error analyzing resume: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const matchJobs = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/match-jobs`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Matching failed');

      const data = await response.json();
      setMatches(data.matches);
      setActiveTab('matches');
    } catch (error) {
      alert('Error matching jobs: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'from-emerald-500 to-teal-500';
    if (score >= 60) return 'from-blue-500 to-cyan-500';
    if (score >= 40) return 'from-amber-500 to-orange-500';
    return 'from-rose-500 to-pink-500';
  };

  const getScoreGrade = (score) => {
    if (score >= 80) return 'A';
    if (score >= 60) return 'B';
    if (score >= 40) return 'C';
    return 'D';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Header */}
      <header className="relative border-b border-white/5 backdrop-blur-xl bg-white/5">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl blur-xl opacity-50"></div>
                <div className="relative bg-gradient-to-r from-purple-500 to-cyan-500 p-3 rounded-2xl">
                  <Target className="w-8 h-8 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
                  FitScore
                </h1>
                <p className="text-sm text-slate-400 mt-1">AI-Powered Resume Intelligence</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('analyze')}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'analyze'
                    ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg shadow-purple-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Analyze
                </div>
              </button>
              <button
                onClick={() => setActiveTab('browse')}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'browse'
                    ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg shadow-purple-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Jobs
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-6 py-12">
        {/* Upload Section */}
        {activeTab === 'analyze' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-300 text-sm font-medium">
                <Zap className="w-4 h-4" />
                Smart Resume Analysis
              </div>
              <h2 className="text-5xl font-bold text-white tracking-tight">
                Unlock Your Career Potential
              </h2>
              <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                Upload your resume and get instant AI-powered insights on how well you match your dream job
              </p>
            </div>

            {/* Job Selection */}
            {jobs.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Select Target Job (Optional)
                </label>
                <select
                  value={selectedJob || ''}
                  onChange={(e) => setSelectedJob(e.target.value || null)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="">General Analysis</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} - {job.company}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* File Upload */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all ${
                dragActive
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              }`}
            >
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.txt"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="file-upload"
              />
              
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl blur-2xl opacity-30"></div>
                    <div className="relative bg-gradient-to-r from-purple-500/20 to-cyan-500/20 p-6 rounded-2xl border border-white/10">
                      <Upload className="w-12 h-12 text-purple-400" />
                    </div>
                  </div>
                </div>
                
                {file ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2 text-green-400">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">{file.name}</span>
                    </div>
                    <p className="text-sm text-slate-400">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-lg font-medium text-white">
                        Drop your resume here or click to browse
                      </p>
                      <p className="text-sm text-slate-400 mt-2">
                        Supports PDF and TXT files
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {file && (
              <div className="flex gap-4 justify-center">
                <button
                  onClick={analyzeResume}
                  disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="w-5 h-5" />
                      Analyze Resume
                    </>
                  )}
                </button>
                
                <button
                  onClick={matchJobs}
                  disabled={loading}
                  className="px-8 py-4 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Matching...
                    </>
                  ) : (
                    <>
                      <Target className="w-5 h-5" />
                      Match All Jobs
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Results Section */}
        {activeTab === 'results' && analysis && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-white">Analysis Results</h2>
              <button
                onClick={() => setActiveTab('analyze')}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                ← Back
              </button>
            </div>

            {/* Score Card */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 rounded-full blur-3xl"></div>
              
              <div className="relative flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className={`text-7xl font-black bg-gradient-to-r ${getScoreColor(analysis.score)} bg-clip-text text-transparent`}>
                      {analysis.score}
                    </div>
                    <div className="text-4xl font-bold text-white/50">/100</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`px-4 py-1 rounded-full bg-gradient-to-r ${getScoreColor(analysis.score)} text-white font-bold text-sm`}>
                      Grade {getScoreGrade(analysis.score)}
                    </div>
                    {analysis.experience_match && (
                      <div className="flex items-center gap-1 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-green-400 text-sm">
                        <CheckCircle className="w-4 h-4" />
                        Experience Match
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400">{analysis.matched_skills.length}</div>
                    <div className="text-sm text-slate-400">Matched</div>
                  </div>
                  <div className="w-px h-16 bg-white/10"></div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-400">{analysis.missing_skills.length}</div>
                    <div className="text-sm text-slate-400">Missing</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Matched Skills */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <h3 className="text-lg font-semibold text-white">Matched Skills</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.matched_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-lg text-green-300 text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                  {analysis.matched_skills.length === 0 && (
                    <p className="text-slate-400 text-sm">No matched skills found</p>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="w-5 h-5 text-orange-400" />
                  <h3 className="text-lg font-semibold text-white">Skills to Develop</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.missing_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-orange-500/20 border border-orange-500/30 rounded-lg text-orange-300 text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                  {analysis.missing_skills.length === 0 && (
                    <p className="text-slate-400 text-sm">Great! No missing skills</p>
                  )}
                </div>
              </div>
            </div>

            {/* Resume Sections */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
              <h3 className="text-lg font-semibold text-white mb-4">Resume Completeness</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(analysis.sections_found).map(([section, found]) => (
                  <div
                    key={section}
                    className={`p-4 rounded-xl border ${
                      found
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-red-500/10 border-red-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {found ? (
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                      <span className={`text-sm font-medium ${found ? 'text-green-300' : 'text-red-300'}`}>
                        {section.charAt(0).toUpperCase() + section.slice(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            {analysis.recommendations.length > 0 && (
              <div className="bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/20 rounded-2xl p-6 backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-purple-400" />
                  <h3 className="text-lg font-semibold text-white">Recommendations</h3>
                </div>
                <ul className="space-y-3">
                  {analysis.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0"></div>
                      <span className="text-slate-300">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Job Matches */}
        {activeTab === 'matches' && matches.length > 0 && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white">Your Job Matches</h2>
                <p className="text-slate-400 mt-1">Found {matches.length} opportunities</p>
              </div>
              <button
                onClick={() => setActiveTab('analyze')}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                ← Back
              </button>
            </div>

            <div className="grid gap-6">
              {matches.map((match, idx) => (
                <div
                  key={idx}
                  className="group relative bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all backdrop-blur-xl"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${getScoreColor(match.score)} text-white font-bold text-sm`}>
                          {match.score}%
                        </div>
                        {idx === 0 && (
                          <div className="flex items-center gap-1 px-3 py-1 bg-yellow-500/20 border border-yellow-500/30 rounded-full text-yellow-400 text-sm">
                            <Star className="w-4 h-4 fill-current" />
                            Best Match
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">
                          {match.job_title}
                        </h3>
                        <p className="text-slate-400">{match.company}</p>
                      </div>

                      <p className="text-sm text-slate-300">{match.fit_summary}</p>

                      <div className="flex flex-wrap gap-2">
                        {match.matched_skills.slice(0, 6).map((skill, skillIdx) => (
                          <span
                            key={skillIdx}
                            className="px-2 py-1 bg-green-500/20 border border-green-500/30 rounded text-green-300 text-xs"
                          >
                            {skill}
                          </span>
                        ))}
                        {match.matched_skills.length > 6 && (
                          <span className="px-2 py-1 text-slate-400 text-xs">
                            +{match.matched_skills.length - 6} more
                          </span>
                        )}
                      </div>
                    </div>

                    <button className="px-4 py-2 bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-xl hover:bg-purple-500/30 transition-colors flex items-center gap-2">
                      View Details
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Browse Jobs */}
        {activeTab === 'browse' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white">Available Positions</h2>
                <p className="text-slate-400 mt-1">{jobs.length} opportunities waiting</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all backdrop-blur-xl"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-white">{job.title}</h3>
                        <p className="text-slate-400">{job.company}</p>
                      </div>
                      <Briefcase className="w-5 h-5 text-purple-400" />
                    </div>

                    <p className="text-sm text-slate-300 line-clamp-2">{job.description}</p>

                    {job.experience && (
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Award className="w-4 h-4" />
                        {job.experience}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {job.skills.slice(0, 5).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-purple-500/20 border border-purple-500/30 rounded text-purple-300 text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 5 && (
                        <span className="px-2 py-1 text-slate-400 text-xs">
                          +{job.skills.length - 5} more
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedJob(job.id);
                        setActiveTab('analyze');
                      }}
                      className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2"
                    >
                      Analyze Match
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative mt-20 border-t border-white/5 backdrop-blur-xl bg-white/5">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center text-slate-400 text-sm">
            <p>© 2026 FitScore. Empowering careers through AI-driven insights.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}

export default App;