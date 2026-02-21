import React, { useState, useEffect } from 'react';
import { Upload, FileText, Briefcase, Target, TrendingUp, Award, CheckCircle, XCircle, AlertCircle, Search, Plus, Eye, BarChart3, ArrowRight, Zap, Star, Brain, Sparkles, Gauge, PieChart, Users, BookOpen, Clock, MapPin, DollarSign, Menu, X, ChevronRight, Home, FileSearch, User, Settings, LogOut, Bell, Download, Share2, Filter, Calendar, Building, Mail, Phone, Globe, Linkedin, Twitter, Github, Instagram, Facebook, Youtube, Code, Database, Cloud, Shield, Cpu, HardDrive, Wifi, Server, Lock, Key, Fingerprint, EyeOff, ChevronDown, ChevronUp, Maximize2, Minimize2, RefreshCw, Save, Trash2, Edit, Copy, Clipboard, Check, Info, HelpCircle, MessageSquare, ThumbsUp, ThumbsDown, Heart, Bookmark, ExternalLink, MoreVertical } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [matches, setMatches] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [analysisType, setAnalysisType] = useState('general');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState(3);
  const [userProfile, setUserProfile] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face"
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs`);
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
    formData.append('analysis_type', analysisType);

    try {
      const url = selectedJob 
        ? `${API_BASE_URL}/api/v1/analyze?job_id=${selectedJob}&analysis_type=${analysisType}`
        : `${API_BASE_URL}/api/v1/analyze?analysis_type=${analysisType}`;
      
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail?.message || 'Analysis failed');
      }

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
      const response = await fetch(`${API_BASE_URL}/api/v1/match-jobs`, {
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
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-emerald-500/20';
    if (score >= 60) return 'bg-amber-500/20';
    return 'bg-rose-500/20';
  };

  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-emerald-500 to-emerald-400';
    if (score >= 60) return 'from-amber-500 to-amber-400';
    return 'from-rose-500 to-rose-400';
  };

  // Navigation Component
  const Navigation = () => (
    <nav className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                FitScore AI
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'home' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            <button
              onClick={() => setActiveTab('analyze')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'analyze' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileSearch className="w-4 h-4" />
              <span>Analyze</span>
            </button>
            <button
              onClick={() => setActiveTab('matches')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'matches' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Target className="w-4 h-4" />
              <span>Matches</span>
            </button>
            <button
              onClick={() => setActiveTab('results')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'results' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Results</span>
            </button>
          </div>

          {/* Right side items */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors">
              <Bell className="w-5 h-5" />
              {notifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>

            {/* User Profile */}
            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium text-gray-900">{userProfile.name}</div>
                <div className="text-xs text-gray-500">{userProfile.email}</div>
              </div>
              <img
                src={userProfile.avatar}
                alt="Profile"
                className="w-8 h-8 rounded-full border-2 border-gray-200"
              />
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <button
              onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
              className={`flex items-center space-x-2 w-full px-3 py-2 rounded-lg ${
                activeTab === 'home' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            <button
              onClick={() => { setActiveTab('analyze'); setMobileMenuOpen(false); }}
              className={`flex items-center space-x-2 w-full px-3 py-2 rounded-lg ${
                activeTab === 'analyze' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileSearch className="w-4 h-4" />
              <span>Analyze</span>
            </button>
            <button
              onClick={() => { setActiveTab('matches'); setMobileMenuOpen(false); }}
              className={`flex items-center space-x-2 w-full px-3 py-2 rounded-lg ${
                activeTab === 'matches' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Target className="w-4 h-4" />
              <span>Matches</span>
            </button>
            <button
              onClick={() => { setActiveTab('results'); setMobileMenuOpen(false); }}
              className={`flex items-center space-x-2 w-full px-3 py-2 rounded-lg ${
                activeTab === 'results' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Results</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );

  // Home Section
  const HomeSection = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center items-center space-x-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Brain className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                FitScore AI
              </h1>
            </div>
            <p className="text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Transform your career with AI-powered resume analysis and intelligent job matching
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setActiveTab('analyze')}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
              >
                <Upload className="w-5 h-5" />
                <span>Analyze Resume</span>
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => setActiveTab('matches')}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-all border border-gray-200"
              >
                <Target className="w-5 h-5" />
                <span>Find Jobs</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Powered by Advanced AI</h2>
          <p className="text-xl text-gray-600">Experience the future of career development</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
              <Brain className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Powered Analysis</h3>
            <p className="text-gray-600">Advanced semantic analysis using cutting-edge machine learning algorithms to understand your resume deeply.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Job Matching</h3>
            <p className="text-gray-600">Intelligent matching algorithm that connects you with the perfect opportunities based on your skills and experience.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Career Insights</h3>
            <p className="text-gray-600">Get personalized recommendations and insights to improve your resume and advance your career.</p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-white mb-2">10K+</div>
              <div className="text-blue-100">Resumes Analyzed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">95%</div>
              <div className="text-blue-100">Success Rate</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">500+</div>
              <div className="text-blue-100">Partner Companies</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">24/7</div>
              <div className="text-blue-100">AI Support</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Analyze Section
  const AnalyzeSection = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">AI Resume Analysis</h1>
          <p className="text-xl text-gray-600">Upload your resume for intelligent AI-powered analysis</p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Upload Your Resume</h2>
            <p className="text-gray-600">Get instant AI analysis with semantic similarity scoring</p>
          </div>

          <div
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
              dragActive
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                {file ? file.name : 'Drop your resume here or click to browse'}
              </p>
              <p className="text-gray-500 mb-4">PDF files up to 10MB</p>
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf"
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Choose File</span>
              </label>
            </div>
          </div>
        </div>

        {/* Analysis Options */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Analysis Options</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Analysis Type
              </label>
              <select
                value={analysisType}
                onChange={(e) => setAnalysisType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="general">General Analysis</option>
                <option value="job_specific">Job-Specific Analysis</option>
              </select>
            </div>

            {analysisType === 'job_specific' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Job (Optional)
                </label>
                <select
                  value={selectedJob || ''}
                  onChange={(e) => setSelectedJob(e.target.value || null)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={analyzeResume}
            disabled={!file || loading}
            className="flex-1 flex items-center justify-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Brain className="w-5 h-5" />
                <span>Analyze with AI</span>
              </>
            )}
          </button>

          <button
            onClick={matchJobs}
            disabled={!file || loading}
            className="flex-1 flex items-center justify-center space-x-2 px-8 py-4 bg-white text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all border border-gray-200 shadow-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                <span>Matching...</span>
              </>
            ) : (
              <>
                <Target className="w-5 h-5" />
                <span>Match Jobs</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  // Results Section
  const ResultsSection = () => {
    if (!analysis) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Analysis Results</h2>
            <p className="text-gray-600 mb-4">Upload and analyze your resume to see results</p>
            <button
              onClick={() => setActiveTab('analyze')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Analyze Resume
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">AI Analysis Results</h1>
            <p className="text-xl text-gray-600">Your comprehensive resume analysis powered by AI</p>
          </div>

          {/* Overall Score */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 text-white">
            <div className="text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Gauge className="w-12 h-12 text-white" />
              </div>
              <div className={`text-6xl font-bold mb-2 ${getScoreColor(analysis.overall_score)}`}>
                {analysis.overall_score}%
              </div>
              <p className="text-xl mb-4">Overall Fit Score</p>
              <div className="flex items-center justify-center space-x-2">
                <Sparkles className="w-5 h-5" />
                <span>{analysis.analysis_type === 'job_specific' ? 'Job-Specific' : 'General'} Analysis</span>
              </div>
            </div>
          </div>

          {/* Skills Analysis */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900">Skills Analysis</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Matched Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.skill_matches.map((skill, index) => (
                    <span key={index} className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Missing Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.missing_skills.map((skill, index) => (
                    <span key={index} className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900">AI Recommendations</h3>
            </div>
            
            <div className="space-y-3">
              {analysis.recommendations.map((rec, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />
                  <p className="text-gray-700">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Matches Section
  const MatchesSection = () => {
    if (matches.length === 0) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Job Matches</h2>
            <p className="text-gray-600 mb-4">Upload your resume to find matching jobs</p>
            <button
              onClick={() => setActiveTab('analyze')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Upload Resume
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">AI Job Matches</h1>
            <p className="text-xl text-gray-600">Discover your perfect career opportunities</p>
          </div>

          <div className="space-y-6">
            {matches.map((match, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">{match.job_title}</h3>
                    <p className="text-gray-600">{match.company}</p>
                  </div>
                  <div className={`text-3xl font-bold ${getScoreColor(match.score)}`}>
                    {match.score}%
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-xl font-semibold text-blue-600">{match.skill_match_percentage}%</div>
                    <div className="text-sm text-gray-500">Skill Match</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-semibold text-purple-600">{match.semantic_similarity}%</div>
                    <div className="text-sm text-gray-500">AI Match</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-semibold text-emerald-600">{match.matched_skills.length}</div>
                    <div className="text-sm text-gray-500">Matched Skills</div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Overall Compatibility</span>
                    <span className={getScoreColor(match.score)}>{match.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 bg-gradient-to-r ${getScoreGradient(match.score)}`}
                      style={{ width: `${match.score}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {match.matched_skills.map((skill, skillIndex) => (
                    <span key={skillIndex} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <p className="text-gray-700">{match.fit_summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {activeTab === 'home' && <HomeSection />}
      {activeTab === 'analyze' && <AnalyzeSection />}
      {activeTab === 'results' && <ResultsSection />}
      {activeTab === 'matches' && <MatchesSection />}
    </div>
  );
}

export default App;
