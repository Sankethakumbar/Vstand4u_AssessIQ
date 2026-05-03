import React, { useState } from 'react';
import axios from 'axios';
import { 
  FileText, PlusCircle, Trash2, Edit3, ChevronRight, Globe 
} from 'lucide-react';

const ManageAssessment = ({ assessment, onBack, onRefresh, showMessage }) => {
  const [loading, setLoading] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionData, setQuestionData] = useState({
    title: '',
    description: '',
    starterCode: '',
    correctAnswer: '',
    difficulty: 'Easy',
    constraints: '',
    sampleInput1: '',
    sampleOutput1: '',
    sampleInput2: '',
    sampleOutput2: '',
    assessmentId: assessment.id
  });

  const handleQuestionChange = (e) => {
    setQuestionData({ ...questionData, [e.target.name]: e.target.value });
  };

  const handleEditClick = (q) => {
    setEditingQuestion(q);
    setQuestionData({
      title: q.title,
      description: q.description,
      starterCode: q.starterCode,
      correctAnswer: q.correctAnswer,
      difficulty: q.difficulty,
      constraints: q.constraints || '',
      sampleInput1: q.sampleInput1 || '',
      sampleOutput1: q.sampleOutput1 || '',
      sampleInput2: q.sampleInput2 || '',
      sampleOutput2: q.sampleOutput2 || '',
      assessmentId: assessment.id
    });
  };

  const cancelEdit = () => {
    setEditingQuestion(null);
    setQuestionData({
      title: '',
      description: '',
      starterCode: '',
      correctAnswer: '',
      difficulty: 'Easy',
      constraints: '',
      sampleInput1: '',
      sampleOutput1: '',
      sampleInput2: '',
      sampleOutput2: '',
      assessmentId: assessment.id
    });
  };

  const handleAddOrUpdateQuestion = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingQuestion) {
        await axios.put(`/api/questions/${editingQuestion.id}`, questionData);
        showMessage('success', 'Question updated successfully!');
      } else {
        await axios.post('/api/questions', questionData);
        showMessage('success', 'Question added successfully!');
      }
      
      setQuestionData({
        title: '',
        description: '',
        starterCode: '',
        correctAnswer: '',
        difficulty: 'Easy',
        constraints: '',
        sampleInput1: '',
        sampleOutput1: '',
        sampleInput2: '',
        sampleOutput2: '',
        assessmentId: assessment.id
      });
      setEditingQuestion(null);
      onRefresh(); 
    } catch (err) {
      showMessage('error', editingQuestion ? 'Failed to update question.' : 'Failed to add question.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question? This will also remove any student submissions for it.')) return;
    try {
      await axios.delete(`/api/questions/${qId}`);
      showMessage('success', 'Question removed.');
      onRefresh();
    } catch (err) {
      showMessage('error', 'Failed to delete question.');
    }
  };

  const handlePublish = async () => {
    try {
      await axios.put(`/api/assessments/publish/${assessment.id}`);
      showMessage('success', 'Assessment published successfully! 🚀');
      onRefresh();
    } catch (err) {
      showMessage('error', 'Failed to publish assessment.');
    }
  };

  return (
    <section className="animate-in fade-in slide-in-from-right-4 duration-500">
      <button 
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors group"
      >
        <ChevronRight className="w-5 h-5 rotate-180 group-hover:-translate-x-1 transition-transform" />
        Back to Assessments
      </button>

      <div className="flex flex-col md:flex-row gap-8 pb-20">
        <div className="flex-1">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold">{assessment.title}</h2>
              <span className={`text-xs uppercase px-2 py-1 rounded-md font-bold ${
                assessment.published ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
              }`}>
                {assessment.published ? 'Live' : 'Draft'}
              </span>
            </div>
            <p className="text-slate-400">Subject: {assessment.subject}</p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                Question Set
              </h3>
              {!assessment.published && (
                <button 
                  onClick={handlePublish}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20"
                >
                  Publish Now
                </button>
              )}
            </div>

            <div className="space-y-4">
              {assessment.questions?.length === 0 ? (
                <p className="text-slate-500 italic py-4">No questions added yet.</p>
              ) : (
                assessment.questions?.map((q, idx) => (
                  <div key={q.id} className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <span className="text-slate-600 font-mono text-sm">{idx + 1}.</span>
                      <div>
                        <h4 className="font-bold text-slate-200">{q.title}</h4>
                        <p className="text-xs text-slate-500">{q.difficulty}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleEditClick(q)}
                        className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="w-full md:w-[28rem]">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              {editingQuestion ? <Edit3 className="w-5 h-5 text-indigo-400" /> : <PlusCircle className="w-5 h-5 text-indigo-400" />}
              {editingQuestion ? 'Edit Question' : 'Add Question'}
            </h3>
            <form onSubmit={handleAddOrUpdateQuestion} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    required
                    value={questionData.title}
                    onChange={handleQuestionChange}
                    placeholder="e.g. Array Sort"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">Difficulty</label>
                  <select
                    name="difficulty"
                    value={questionData.difficulty}
                    onChange={handleQuestionChange}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">Problem Statement</label>
                <textarea
                  name="description"
                  required
                  value={questionData.description}
                  onChange={handleQuestionChange}
                  placeholder="The main task for the student..."
                  rows="3"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">Constraints</label>
                <textarea
                  name="constraints"
                  value={questionData.constraints}
                  onChange={handleQuestionChange}
                  placeholder="e.g. n < 100, use only while loop..."
                  rows="2"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
                ></textarea>
              </div>

              <div className="space-y-4 p-4 bg-slate-950/30 rounded-2xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-600 tracking-widest">Sample Cases</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 ml-1">Sample Input 1</label>
                    <input name="sampleInput1" value={questionData.sampleInput1} onChange={handleQuestionChange} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 ml-1">Sample Output 1</label>
                    <input name="sampleOutput1" value={questionData.sampleOutput1} onChange={handleQuestionChange} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 ml-1">Sample Input 2</label>
                    <input name="sampleInput2" value={questionData.sampleInput2} onChange={handleQuestionChange} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 ml-1">Sample Output 2</label>
                    <input name="sampleOutput2" value={questionData.sampleOutput2} onChange={handleQuestionChange} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">Starter Code</label>
                <textarea
                  name="starterCode"
                  required
                  value={questionData.starterCode}
                  onChange={handleQuestionChange}
                  placeholder="Initial code structure..."
                  rows="3"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">Correct Logic (For AI)</label>
                <input
                  type="text"
                  name="correctAnswer"
                  required
                  value={questionData.correctAnswer}
                  onChange={handleQuestionChange}
                  placeholder="Verification keyword..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                />
              </div>
              
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-70 mt-2"
                >
                  {loading ? 'Processing...' : editingQuestion ? 'Update Question' : 'Add Question'}
                </button>
                {editingQuestion && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="py-3 px-4 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all mt-2"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ManageAssessment;
