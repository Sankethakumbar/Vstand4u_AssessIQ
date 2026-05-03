import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, Search, Trophy, FileText, Download, Filter 
} from 'lucide-react';

const StudentScores = ({ showMessage }) => {
  const [data, setData] = useState({ assessments: [], submissions: [] });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assessmentsRes, submissionsRes] = await Promise.all([
        axios.get('/api/assessments'),
        axios.get('/api/submissions')
      ]);
      
      setData({
        assessments: assessmentsRes.data.filter(a => a.published),
        submissions: submissionsRes.data
      });
    } catch (err) {
      console.error('Error fetching score data:', err);
      showMessage('error', 'Failed to load scores.');
    } finally {
      setLoading(false);
    }
  };

  // Group submissions by user
  const studentRows = React.useMemo(() => {
    const userMap = {};
    
    data.submissions.forEach(sub => {
      const userId = sub.user?.id;
      if (!userId) return;
      
      if (!userMap[userId]) {
        userMap[userId] = {
          info: sub.user,
          scores: {} // assessmentId -> array of question scores
        };
      }
      
      const assessmentId = sub.question?.assessment?.id;
      if (assessmentId) {
        if (!userMap[userId].scores[assessmentId]) {
          userMap[userId].scores[assessmentId] = [];
        }
        userMap[userId].scores[assessmentId].push(sub.score);
      }
    });

    return Object.values(userMap).map(student => {
      const assessmentScores = {};
      data.assessments.forEach(a => {
        const scores = student.scores[a.id];
        if (scores && scores.length > 0) {
          // Calculate average for the assessment
          const avg = scores.reduce((acc, s) => acc + s, 0) / scores.length;
          assessmentScores[a.id] = Math.round(avg);
        } else {
          assessmentScores[a.id] = null; // Not attempted
        }
      });
      
      return {
        ...student.info,
        assessmentScores
      };
    });
  }, [data]);

  const filteredRows = studentRows.filter(row => 
    row.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.vsn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.batch?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-bold mb-2 text-white">Consolidated Scores</h2>
          <p className="text-slate-400 text-lg">Performance overview across all live assessments.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search Name, Batch or VSN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-2xl text-slate-300 transition-all border border-slate-700">
            <Download className="w-5 h-5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-800">
                <th className="px-8 py-6 text-xs font-bold uppercase tracking-wider text-slate-400">Student Info</th>
                <th className="px-6 py-6 text-xs font-bold uppercase tracking-wider text-slate-400">Batch</th>
                <th className="px-6 py-6 text-xs font-bold uppercase tracking-wider text-slate-400">VSN</th>
                {data.assessments.map(a => (
                  <th key={a.id} className="px-6 py-6 text-xs font-bold uppercase tracking-wider text-slate-400 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-indigo-400">{a.title}</span>
                      <span className="text-[10px] text-slate-600 normal-case">{a.questions?.length || 0} Qs</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr>
                  <td colSpan={3 + data.assessments.length} className="px-8 py-20 text-center text-slate-500 italic">
                    Calculating performance matrix...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={3 + data.assessments.length} className="px-8 py-20 text-center text-slate-500 italic">
                    No student submissions found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                          {student.name?.charAt(0) || 'S'}
                        </div>
                        <span className="font-bold text-slate-200">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-slate-800 rounded-lg text-xs font-semibold text-slate-400">
                        {student.batch || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-mono text-sm text-slate-500">
                      {student.vsn || student.email || 'N/A'}
                    </td>
                    {data.assessments.map(a => {
                      const score = student.assessmentScores[a.id];
                      return (
                        <td key={a.id} className="px-6 py-5 text-center">
                          {score !== null ? (
                            <div className={`inline-flex flex-col items-center justify-center w-12 h-12 rounded-2xl font-bold border ${
                              score >= 80 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
                              score >= 50 ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                            }`}>
                              {score}
                              <span className="text-[8px] opacity-60 mt-0.5">%</span>
                            </div>
                          ) : (
                            <span className="text-slate-700 text-xs">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      {!loading && filteredRows.length > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
            <p className="text-slate-500 text-sm font-medium mb-1">Total Students</p>
            <p className="text-2xl font-bold text-white">{filteredRows.length}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
            <p className="text-slate-500 text-sm font-medium mb-1">Active Assessments</p>
            <p className="text-2xl font-bold text-indigo-400">{data.assessments.length}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
            <p className="text-slate-500 text-sm font-medium mb-1">Completion Rate</p>
            <p className="text-2xl font-bold text-emerald-400">84%</p>
          </div>
        </div>
      )}
    </section>
  );
};

export default StudentScores;
