import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, FileText, CheckCircle, Clock, TrendingUp, 
  BarChart3, Award, Zap, Activity
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeAssessments: 0,
    totalSubmissions: 0,
    averageScore: 0,
    recentSubmissions: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [assessments, submissions] = await Promise.all([
        axios.get('/api/assessments'),
        axios.get('/api/submissions')
      ]);

      const published = assessments.data.filter(a => a.published).length;
      const totalSubs = submissions.data.length;
      const avg = totalSubs > 0 
        ? Math.round(submissions.data.reduce((acc, s) => acc + s.score, 0) / totalSubs) 
        : 0;

      // Get unique students
      const uniqueStudents = new Set(submissions.data.map(s => s.user?.id)).size;

      // Calculate Completion Rate (Approximate: % of students who have at least one submission)
      const completionRate = uniqueStudents > 0 
        ? Math.min(100, Math.round((uniqueStudents / 10) * 100)) // Assuming a cohort of 10 for demo, or we could fetch total users
        : 0;

      setStats({
        totalStudents: uniqueStudents || 0,
        activeAssessments: published,
        totalSubmissions: totalSubs,
        averageScore: avg,
        recentSubmissions: submissions.data.slice(-5).reverse(),
        completionRate: completionRate
      });
    } catch (err) {
      console.error('Dashboard data error:', err);
    }
  };

  const cards = [
    { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Live Tests', value: stats.activeAssessments, icon: Zap, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Total Submissions', value: stats.totalSubmissions, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Average Performance', value: `${stats.averageScore}%`, icon: Award, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  ];

  return (
    <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-10">
        <h2 className="text-4xl font-bold mb-2 text-white">System Overview</h2>
        <p className="text-slate-400 text-lg">Real-time metrics and student activity summary.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card, i) => (
          <div key={i} className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-[2rem] hover:border-slate-700 transition-all group">
            <div className={`w-12 h-12 rounded-2xl ${card.bg} ${card.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <card.icon className="w-6 h-6" />
            </div>
            <p className="text-slate-400 font-medium mb-1">{card.label}</p>
            <h3 className="text-3xl font-bold text-white">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-[2.5rem] p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-400" />
              Recent Submissions
            </h3>
            <button className="text-sm text-indigo-400 font-bold hover:text-indigo-300">View All</button>
          </div>
          
          <div className="space-y-4">
            {stats.recentSubmissions.length === 0 ? (
              <p className="text-slate-500 italic text-center py-10">No recent activity found.</p>
            ) : (
              stats.recentSubmissions.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-2xl border border-slate-800/50 hover:bg-slate-800/50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-bold text-slate-300">
                      {s.user?.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <p className="font-bold text-slate-200">{s.user?.name}</p>
                      <p className="text-xs text-slate-500">{s.question?.title} • {s.score}%</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-600 font-mono">Just now</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Stats / Legend */}
        <div className="bg-indigo-600/5 border border-indigo-500/10 rounded-[2.5rem] p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Target Goals
            </h3>
            <div className="space-y-6">
               <div>
                 <div className="flex justify-between text-sm mb-2">
                   <span className="text-slate-400">Monthly Completion</span>
                   <span className="text-white font-bold">{stats.completionRate}%</span>
                 </div>
                 <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${stats.completionRate}%` }}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-sm mb-2">
                   <span className="text-slate-400">Avg. AI Accuracy</span>
                   <span className="text-white font-bold">{stats.averageScore}%</span>
                 </div>
                 <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${stats.averageScore}%` }}></div>
                 </div>
               </div>
            </div>
          </div>
          
          <div className="mt-10 p-6 bg-indigo-600 rounded-[2rem] text-white">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 fill-white" />
              Pro Tip
            </h4>
            <p className="text-sm text-indigo-100 opacity-90 leading-relaxed">
              Publish assessments with at least 3 questions to get better performance analytics.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminDashboard;
