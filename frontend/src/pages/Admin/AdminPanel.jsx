import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, LayoutDashboard, Database, CheckCircle, 
  AlertCircle, LogOut, ExternalLink, Users, BarChart3 
} from 'lucide-react';

// Sub-components
import AssessmentList from './AssessmentList';
import ManageAssessment from './ManageAssessment';
import StudentScores from './StudentScores';
import AdminDashboard from './AdminDashboard';

const AdminPanel = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  // Admin Check
  const adminString = localStorage.getItem('admin');
  const admin = adminString ? JSON.parse(adminString) : null;

  useEffect(() => {
    if (!admin) {
      navigate('/admin-login');
      return;
    }
    fetchAssessments();
  }, [admin, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('admin');
    navigate('/admin-login');
  };

  // Assessment Creation Form State
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [assessmentSubject, setAssessmentSubject] = useState('');

  const fetchAssessments = async () => {
    try {
      const response = await axios.get(`/api/assessments?t=${new Date().getTime()}`);
      // Sort newest first
      const sorted = response.data.sort((a, b) => b.id - a.id);
      setAssessments(sorted);
      
      // Use callback to always get the most up-to-date state (avoids closure staleness overriding the Back button)
      setSelectedAssessment(currentSelected => {
        if (currentSelected) {
          const updated = sorted.find(a => a.id === currentSelected.id);
          return updated || currentSelected;
        }
        return null;
      });
    } catch (err) {
      console.error('Error fetching assessments:', err);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('/api/assessments', { 
        title: assessmentTitle,
        subject: assessmentSubject 
      });
      
      showMessage('success', 'Draft assessment created!');
      setAssessmentTitle('');
      setAssessmentSubject('');
      
      // Immediately update local state so it shows up at the top
      setAssessments(prev => [response.data, ...prev]);
      
      // Then fetch to stay in sync with everything (with small delay for DB consistency)
      setTimeout(() => fetchAssessments(), 500);
      
      setActiveTab('manage-assessments');
      setSelectedAssessment(null);
    } catch (err) {
      showMessage('error', 'Failed to create assessment.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishFromList = async (id) => {
    try {
      await axios.put(`/api/assessments/publish/${id}`);
      showMessage('success', 'Assessment published successfully! 🚀');
      fetchAssessments();
    } catch (err) {
      showMessage('error', 'Failed to publish assessment.');
    }
  };

  const handleDeleteAssessment = async (id) => {
    if (!window.confirm('Delete this entire assessment and all its questions?')) return;
    try {
      await axios.delete(`/api/assessments/${id}`);
      showMessage('success', 'Assessment deleted.');
      fetchAssessments();
    } catch (err) {
      showMessage('error', 'Failed to delete assessment.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-800 flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight block">AssessIQ</span>
              <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-semibold">Admin Panel</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 px-1 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            {admin?.name || 'Admin'} Connected
          </p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1.5 mt-4">
          <button
            onClick={() => { setActiveTab('overview'); setSelectedAssessment(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveTab('manage-assessments'); setSelectedAssessment(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'manage-assessments' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Manage Tests</span>
          </button>
          
          <button
            onClick={() => { setActiveTab('create-assessment'); setSelectedAssessment(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'create-assessment' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span className="font-medium">New Test</span>
          </button>

          <button
            onClick={() => { setActiveTab('scores'); setSelectedAssessment(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'scores' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="font-medium">Student Scores</span>
          </button>

          <div className="pt-4 mt-4 border-t border-slate-800 space-y-1.5">
             <a
              href="/dashboard"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
              <span className="font-medium">View as Student</span>
            </a>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {message.text && (
            <div className={`fixed top-8 right-8 z-50 flex items-center gap-3 p-4 rounded-2xl border shadow-2xl animate-in slide-in-from-right-8 duration-300 ${
              message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 backdrop-blur-md' : 'bg-red-500/10 border-red-500/20 text-red-400 backdrop-blur-md'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="font-medium">{message.text}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminDashboard />
          )}

          {activeTab === 'manage-assessments' && (
            !selectedAssessment ? (
              <AssessmentList 
                assessments={assessments} 
                onSelect={(a) => setSelectedAssessment(a)}
                onPublish={handlePublishFromList}
                onDelete={handleDeleteAssessment}
                onCreateNew={() => setActiveTab('create-assessment')}
              />
            ) : (
              <ManageAssessment 
                assessment={selectedAssessment}
                onBack={() => setSelectedAssessment(null)}
                onRefresh={fetchAssessments}
                showMessage={showMessage}
              />
            )
          )}

          {activeTab === 'scores' && (
            <StudentScores showMessage={showMessage} />
          )}

          {activeTab === 'create-assessment' && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-10">
                <h2 className="text-4xl font-bold mb-2">New Assessment</h2>
                <p className="text-slate-400 text-lg">Create a draft container for your questions.</p>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-10 rounded-3xl shadow-xl max-w-2xl">
                <form onSubmit={handleCreateAssessment} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2 ml-1">Assessment Title</label>
                    <input
                      type="text"
                      required
                      value={assessmentTitle}
                      onChange={(e) => setAssessmentTitle(e.target.value)}
                      placeholder="e.g. Advanced Java Concurrency"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2 ml-1">Subject / Category</label>
                    <input
                      type="text"
                      required
                      value={assessmentSubject}
                      onChange={(e) => setAssessmentSubject(e.target.value)}
                      placeholder="e.g. Backend Development"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-70 text-lg"
                  >
                    {loading ? 'Initializing...' : 'Create Draft'}
                  </button>
                </form>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;

