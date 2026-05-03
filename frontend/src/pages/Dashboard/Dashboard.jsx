import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  CheckCircle, Clock, BarChart3, Globe, Code, 
  ArrowRight, BookOpen, Layers 
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [userStats, setUserStats] = useState({ completed: 0, avgScore: 0 });
  const [loading, setLoading] = useState(true);
  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : null;

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user?.id, navigate]);

  const fetchData = async () => {
    try {
      const [assessmentsRes, submissionsRes] = await Promise.all([
        axios.get(`/api/assessments/published?t=${new Date().getTime()}`),
        axios.get(`/api/submissions?t=${new Date().getTime()}`)
      ]);
      
      setAssessments(assessmentsRes.data);
      
      // Calculate user specific stats
      const userSubs = submissionsRes.data.filter(s => s.user?.id === user.id);
      const totalScore = userSubs.reduce((acc, s) => acc + s.score, 0);
      
      setUserStats({
        completed: userSubs.length,
        avgScore: userSubs.length > 0 ? (totalScore / userSubs.length).toFixed(1) : 0
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-blue-500/30">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Code className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">AssessIQ</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end mr-2">
                <span className="text-sm font-bold text-slate-200">{user?.name || 'Student'}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">{user?.batch || 'Standard'}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border border-blue-500/10 p-8 sm:p-12 mb-12 shadow-2xl">
          <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-blue-600/20 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              Live Assessments Available
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-6 leading-tight">
              Master the art of <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">coding.</span>
            </h1>
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              Select an assessment below to start solving real-world challenges. Your solutions are evaluated by AI to give you instant feedback.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => document.getElementById('assessments-grid')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
              >
                Start Solving
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Assessments Grid */}
        <section id="assessments-grid" className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-indigo-400" />
              Available Assessments
            </h2>
            <div className="text-sm text-slate-500 font-medium">{assessments.length} Programs</div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 bg-slate-900/50 rounded-3xl border border-slate-800 animate-pulse"></div>
              ))}
            </div>
          ) : assessments.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/30 rounded-[2.5rem] border border-dashed border-slate-800">
              <Layers className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-400">No live assessments yet</h3>
              <p className="text-slate-500 mt-2">Check back soon for new challenges from your admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assessments.map((a) => (
                <div key={a.id} className="group bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-blue-500/50 p-8 rounded-[2.5rem] transition-all flex flex-col justify-between shadow-lg">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                        <Globe className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 bg-slate-800 rounded-lg text-slate-400">
                        {a.questions?.length || 0} Questions
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">{a.title}</h3>
                    <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                      Subject: <span className="text-slate-200 font-medium">{a.subject}</span>
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => navigate(`/solve/${a.id}`)}
                    className="w-full py-4 bg-slate-800 group-hover:bg-blue-600 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 text-slate-300 group-hover:text-white"
                  >
                    Start Challenge
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Stats Grid (Real-time) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Completed', value: userStats.completed, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
            { label: 'Pending', value: Math.max(0, assessments.length - userStats.completed), icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
            { label: 'Avg Score', value: `${userStats.avgScore}/4`, icon: BarChart3, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-8 rounded-[2rem]">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className="text-3xl font-black">{stat.value}</span>
              </div>
              <h3 className="text-slate-400 font-medium uppercase tracking-widest text-xs">{stat.label}</h3>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
