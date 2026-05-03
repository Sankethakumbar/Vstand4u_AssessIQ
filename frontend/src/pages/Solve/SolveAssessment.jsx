import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { 
  ChevronLeft, Play, Send, CheckCircle, 
  AlertCircle, Code, MessageSquare, Trophy, Clock,
  Terminal, Keyboard, Sparkles, X, ChevronUp, ChevronDown
} from 'lucide-react';

const SolveAssessment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // -- State Declarations --
  const [assessment, setAssessment] = useState(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [code, setCode] = useState('');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null); 
  const [showConsole, setShowConsole] = useState(true);
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hour in seconds
  const [submissionHistory, setSubmissionHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('output'); 
  const [completedQuestions, setCompletedQuestions] = useState(new Set());

  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : null;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchAssessment();
  }, [id]);

  const fetchAssessment = async () => {
    try {
      const response = await axios.get(`/api/assessments?t=${new Date().getTime()}`);
      const found = response.data.find(a => a.id === parseInt(id));
      if (found) {
        setAssessment(found);
        // Fetch completion status for all questions in this assessment
        const questions = found.questions || [];
        fetchCompletionStatus(questions);
        if (questions.length > 0) {
          fetchSubmissionHistory(questions[0].id, questions[0].starterCode);
        }
      }
    } catch (err) {
      console.error('Error fetching assessment:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletionStatus = async (questions) => {
    try {
       const completed = new Set();
       const qList = questions || [];
       for (const q of qList) {
         const res = await axios.get(`/api/submissions/latest`, {
           params: { userId: user.id, questionId: q.id }
         });
         if (res.data) completed.add(q.id);
       }
       setCompletedQuestions(completed);
    } catch (err) { console.error(err); }
  };

  const fetchSubmissionHistory = async (questionId, starterCode) => {
    try {
      const res = await axios.get(`/api/submissions/history`, {
        params: { userId: user.id, questionId }
      });
      if (res.data && res.data.length > 0) {
        setCode(res.data[0].code);
        setSubmissionHistory(res.data);
        setActiveTab('chat');
      } else {
        setCode(starterCode || '# Write your python code here...');
        setSubmissionHistory([]);
        setActiveTab('output');
      }
    } catch (err) {
      console.error('Error fetching submission history:', err);
    }
  };

  const handleQuestionSelect = (idx) => {
    setCurrentQuestionIdx(idx);
    const q = assessment.questions[idx];
    fetchSubmissionHistory(q.id, q.starterCode);
    setResult(null);
    setOutput('');
  };

  const handleRunCode = async () => {
    if (!code.trim()) return;
    setRunning(true);
    setOutput('');
    setActiveTab('output');
    try {
      const res = await axios.post('/api/submissions/run', {
        code,
        input
      });
      setOutput(`> Executing code...\n> Input: ${input || 'None'}\n\n[Output]\n${res.data}\n\nProcess finished with exit code 0`);
      setShowConsole(true);
    } catch (err) {
      console.error('Run error:', err);
      setOutput('> Error: Failed to execute code.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) return;
    setSubmitting(true);
    try {
      const question = assessment.questions[currentQuestionIdx];
      const response = await axios.post('/api/submissions', {
        userId: user.id,
        questionId: question.id,
        code: code
      });
      
      const newSubmission = {
        code: code,
        score: response.data.score,
        feedback: response.data.feedback,
        submittedAt: response.data.submittedAt
      };
      
      setSubmissionHistory(prev => [newSubmission, ...prev]);
      // Only mark completed if score >= 2 (some meaningful work done)
      if (response.data.score >= 2) {
        setCompletedQuestions(prev => new Set(prev).add(question.id));
      }
      setActiveTab('chat');
      setShowConsole(true);
    } catch (err) {
      console.error('Submission error:', err);
      alert('Failed to submit.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!assessment) return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <h2 className="text-2xl font-bold text-white mb-4">Assessment not found</h2>
      <button onClick={() => navigate('/dashboard')} className="px-6 py-2 bg-indigo-600 rounded-xl font-bold">Back to Dashboard</button>
    </div>
  );

  const currentQuestion = assessment.questions && assessment.questions.length > 0 
    ? assessment.questions[currentQuestionIdx] 
    : null;

  return (
    <div className="h-screen bg-slate-950 text-slate-50 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="h-6 w-px bg-slate-800"></div>
          <div>
            <h1 className="font-bold text-white flex items-center gap-2">
              {assessment.title}
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] text-emerald-400 font-black uppercase tracking-tighter">Live Session</span>
              </div>
              {submissionHistory.length > 0 && (
                <div className="flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500 text-slate-950 rounded-full text-[10px] font-black uppercase tracking-tight">
                  <CheckCircle className="w-3 h-3" />
                  Completed
                </div>
              )}
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className={`hidden lg:flex items-center gap-3 bg-slate-900 border px-4 py-1.5 rounded-2xl transition-colors ${timeLeft < 300 ? 'border-red-500/50 shadow-lg shadow-red-500/10' : 'border-slate-800'}`}>
             <Clock className={`w-4 h-4 ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-indigo-400'}`} />
             <span className={`font-mono text-xs tracking-widest ${timeLeft < 300 ? 'text-red-400' : 'text-slate-400'}`}>
               {formatTime(timeLeft)}
             </span>
           </div>
           <button 
            onClick={handleSubmit}
            disabled={submitting || !currentQuestion}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-black transition-all shadow-lg shadow-indigo-600/20"
           >
             {submitting ? 'Analyzing...' : 'Submit'}
             <Send className="w-4 h-4" />
           </button>
        </div>
      </header>

      {/* 3-Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Column 1: Problem Info */}
        <aside className="w-1/4 border-r border-slate-800 flex flex-col shrink-0 bg-slate-950">
          <div className="p-6 border-b border-slate-800">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">Question Set</h3>
            <div className="flex flex-wrap gap-2">
              {(assessment.questions || []).map((_, i) => {
                // Check if this specific question in the set is completed
                // We'd need a global 'completedQuestions' state for this ideally, 
                // but for now we check the current one.
                return (
                  <button
                    key={i}
                    onClick={() => handleQuestionSelect(i)}
                    className={`w-8 h-8 rounded-lg font-bold transition-all text-xs border relative ${
                      currentQuestionIdx === i 
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/30' 
                      : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    {i + 1}
                    {completedQuestions.has(assessment.questions[i].id) && (
                      <div className="absolute -top-1 -right-1 bg-emerald-500 text-slate-950 rounded-full p-0.5 shadow-lg">
                        <CheckCircle className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </button>
                );
              })}
              {(!assessment.questions || assessment.questions.length === 0) && (
                <div className="text-xs text-slate-500">No questions in this assessment yet.</div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-8">
            {currentQuestion && (
              <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                <div className="mb-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-400/10 px-2 py-1 rounded">Problem Statement</span>
                  <h2 className="text-xl font-bold text-white mt-4">{currentQuestion.title}</h2>
                </div>
                
                <div className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
                  {currentQuestion.description}
                </div>

                {currentQuestion.constraints && (
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 mt-8">Constraints</h4>
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 text-xs text-amber-200/60 font-mono leading-relaxed">
                      {currentQuestion.constraints}
                    </div>
                  </div>
                )}

                {currentQuestion.sampleInput1 && (
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 mt-8">Sample Case</h4>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-[11px] font-mono">
                      <div className="mb-2 text-slate-500">Input: <span className="text-emerald-400">{currentQuestion.sampleInput1}</span></div>
                      <div className="text-slate-500">Output: <span className="text-indigo-400">{currentQuestion.sampleOutput1}</span></div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Column 2: Editor */}
        <main className="flex-1 border-r border-slate-800 flex flex-col bg-[#0d1117]">
          <div className="h-10 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 tracking-widest uppercase">
              <Code className="w-3.5 h-3.5" />
              main.py
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              defaultLanguage="python"
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val)}
              options={{
                fontSize: 14,
                fontFamily: 'JetBrains Mono, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 20 }
              }}
            />
          </div>

          {/* Editor Footer: Run & Submit */}
          <div className="h-14 border-t border-slate-800 bg-slate-950 flex items-center justify-center gap-4 px-6 shrink-0">
             <button 
                onClick={handleRunCode}
                disabled={running}
                className="flex items-center gap-2 px-8 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-slate-900 border border-slate-800 text-emerald-500 hover:bg-slate-800 transition-all disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                Run
              </button>
              <button 
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 px-8 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-indigo-600 text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
          </div>
        </main>

        {/* Column 3: Chat / Output Panel */}
        <aside className="w-1/3 flex flex-col bg-slate-950">
          <div className="h-10 border-b border-slate-800 flex items-center px-4 gap-4 shrink-0">
            <button 
              onClick={() => setActiveTab('output')}
              className={`text-[10px] font-black uppercase tracking-widest h-full px-2 border-b-2 transition-all ${activeTab === 'output' ? 'text-white border-indigo-500' : 'text-slate-500 border-transparent'}`}
            >
              Console
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={`text-[10px] font-black uppercase tracking-widest h-full px-2 border-b-2 transition-all ${activeTab === 'chat' ? 'text-white border-indigo-500' : 'text-slate-500 border-transparent'}`}
            >
              Chat Feedback
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {activeTab === 'output' ? (
              <div className="font-mono text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                {output || <span className="text-slate-800 italic">No output yet. Click 'Run' to see results.</span>}
              </div>
            ) : (
              <div className="space-y-6">
                {submissionHistory.length === 0 ? (
                  <div className="text-center py-10">
                    <MessageSquare className="w-8 h-8 text-slate-800 mx-auto mb-2" />
                    <p className="text-xs text-slate-600 font-medium">No submissions yet.<br/>Your history will appear here.</p>
                  </div>
                ) : (
                  submissionHistory.map((sub, i) => (
                    <div key={i} className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                      {/* Code Bubble */}
                      <div className="flex justify-end">
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tr-none p-4 max-w-[90%]">
                          <div className="flex items-center gap-2 mb-2">
                            <Code className="w-3 h-3 text-slate-500" />
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">My Solution</span>
                          </div>
                          <pre className="text-[10px] font-mono text-indigo-300 bg-slate-950 p-3 rounded-xl border border-slate-800 overflow-x-auto">
                            {sub.code}
                          </pre>
                        </div>
                      </div>
                      
                      {/* AI Response */}
                      <div className="flex justify-start">
                        <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl rounded-tl-none p-4 max-w-[90%]">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-3 h-3 text-indigo-400" />
                              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">AI Tutor</span>
                            </div>
                            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black border ${
                              sub.score === 4 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                              sub.score === 3 ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                              sub.score === 2 ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                              'bg-red-500/20 text-red-400 border-red-500/30'
                            }`}>
                              <Trophy className="w-2.5 h-2.5" />
                              {sub.score}/4 &bull; {
                                sub.score === 4 ? 'Perfect' :
                                sub.score === 3 ? 'Good' :
                                sub.score === 2 ? 'Needs Work' : 'Incorrect'
                              }
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            {sub.feedback}
                          </p>
                          {sub.score < 2 && (
                            <div className="mt-2 text-[10px] text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-lg p-2">
                              ⚠️ Score too low to mark as Completed. Fix your logic and resubmit.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Console Input area at bottom of Column 3 if on Output tab */}
          {activeTab === 'output' && (
            <div className="p-4 border-t border-slate-800 bg-slate-900/20">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block">Standard Input</label>
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter input for your program..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-400 focus:outline-none resize-none h-24"
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default SolveAssessment;
