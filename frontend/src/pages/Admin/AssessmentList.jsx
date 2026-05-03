import { 
  PlusCircle, Database, Globe, Edit3, Settings, Trash2 
} from 'lucide-react';

const AssessmentList = ({ assessments, onSelect, onPublish, onDelete, onCreateNew }) => {
  return (
    <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-4xl font-bold mb-2 text-white">Assessments</h2>
          <p className="text-slate-400 text-lg">Manage drafts, add questions, and publish to students.</p>
        </div>
        <button 
          onClick={onCreateNew}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20"
        >
          <PlusCircle className="w-5 h-5" />
          New Assessment
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {assessments.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
            <Database className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-500">No assessments found</h3>
            <p className="text-slate-600 mt-2">Create your first assessment to get started.</p>
          </div>
        ) : (
          assessments.map((a) => (
            <div key={a.id} className="group bg-slate-900/50 backdrop-blur-xl border border-slate-800 hover:border-indigo-500/50 p-6 rounded-2xl transition-all flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${a.published ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                  {a.published ? <Globe className="w-6 h-6" /> : <Edit3 className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold text-white">{a.title}</h3>
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-bold tracking-wider ${
                      a.published ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {a.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm mt-0.5">{a.subject} • {a.questions?.length || 0} Questions</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => onSelect(a)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Manage
                </button>
                {!a.published && (
                  <button 
                    onClick={() => onPublish(a.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-bold transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                    Publish
                  </button>
                )}
                <button 
                  onClick={() => onDelete(a.id)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default AssessmentList;
