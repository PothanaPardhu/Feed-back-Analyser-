import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, 
  PieChart, Pie, Cell as PieCell 
} from 'recharts';
import { 
  ArrowLeft, Download, Activity, ThumbsUp, ThumbsDown, MessageCircle, ChevronRight, BarChart2 
} from 'lucide-react';
import { unparse } from 'papaparse';
import api from '../services/api';
import Button from '../components/ui/Button';

const COLORS = { Positive: '#10B981', Neutral: '#F59E0B', Negative: '#EF4444' };

const Analytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [allForms, setAllForms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // SCENARIO 1: ID Present -> Fetch Report
    if (id && id !== 'undefined') {
      const fetchAnalytics = async () => {
        try {
          const res = await api.get(`/forms/${id}/analytics`);
          setData(res.data.data);
        } catch (error) {
          console.error("Error fetching analytics", error);
        } finally {
          setLoading(false);
        }
      };
      fetchAnalytics();
    } 
    // SCENARIO 2: No ID -> Fetch List for Table
    else {
      const fetchForms = async () => {
        try {
           const res = await api.get('/forms'); 
           setAllForms(res.data.data);
        } catch (error) {
           console.error("Error fetching form list", error);
        } finally {
           setLoading(false);
        }
      };
      fetchForms();
    }
  }, [id]);

  // CSV Export Logic
  const handleExport = () => {
    if (!data || !data.responses.length) return;
    const csvData = data.responses.map(r => {
      const row = { 
        'Submitted At': new Date(r.submittedAt).toLocaleString(),
        'AI Sentiment': r.sentiment || 'Neutral'
      };
      r.answers.forEach(ans => {
        const question = data.form.questions.find(q => q._id === ans.questionId);
        const header = question ? question.text : 'Unknown Question';
        row[header] = ans.answer;
      });
      return row;
    });
    const csv = unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${data.form.title}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // =========================================================
  // VIEW 1: THE ANALYTICS DIRECTORY (Table UI)
  // =========================================================
  if (!id || id === 'undefined') {
    if (loading) return <div className="p-10 text-center">Loading Directory...</div>;
    
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Analytics Hub</h1>
          <p className="text-slate-500 mt-1">Select a form to view its performance report.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {allForms.length === 0 ? (
             <div className="text-center py-20">
               <p className="text-slate-500">No forms found.</p>
             </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="p-5 font-semibold text-slate-600 text-sm">Form Title</th>
                    <th className="p-5 font-semibold text-slate-600 text-sm">Status</th>
                    <th className="p-5 font-semibold text-slate-600 text-sm">Created</th>
                    <th className="p-5 font-semibold text-slate-600 text-sm text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allForms.map((form) => (
                    <tr 
                      key={form._id} 
                      onClick={() => navigate(`/dashboard/forms/${form._id}/analytics`)}
                      className="group hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="p-5">
                        <div className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                          {form.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                          {form.description || "No description"}
                        </div>
                      </td>
                      <td className="p-5">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${form.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                          {form.isActive ? 'Active' : 'Closed'}
                        </span>
                      </td>
                      <td className="p-5 text-sm text-slate-500">
                        {new Date(form.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-5 text-right">
                        <div className="inline-flex items-center gap-2 text-primary-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          View Report <ChevronRight size={16} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW 2: THE REPORT DASHBOARD (ID is present)
  // =========================================================
  if (loading) return <div className="p-10 text-center">Loading AI Insights...</div>;
  if (!data) return <div className="p-10 text-center">No data found.</div>;

  const { form, responses } = data;

  const sentimentCounts = responses.reduce((acc, curr) => {
    const sentiment = curr.sentiment || 'Neutral';
    acc[sentiment] = (acc[sentiment] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(sentimentCounts).map(key => ({
    name: key,
    value: sentimentCounts[key]
  }));

  const positiveCount = sentimentCounts['Positive'] || 0;
  const happinessScore = responses.length ? Math.round((positiveCount / responses.length) * 100) : 0;

  const getChartData = (questionId) => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    responses.forEach(r => {
      const ans = r.answers.find(a => a.questionId === questionId);
      if (ans) counts[ans.answer] = (counts[ans.answer] || 0) + 1;
    });
    return [
      { name: '1 ★', count: counts[1] },
      { name: '2 ★', count: counts[2] },
      { name: '3 ★', count: counts[3] },
      { name: '4 ★', count: counts[4] },
      { name: '5 ★', count: counts[5] },
    ];
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard/analytics')} className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Back to List">
            <ArrowLeft size={24} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{form.title}</h1>
            <p className="text-slate-500">AI Analytics Report • {responses.length} Responses</p>
          </div>
        </div>
        <Button onClick={handleExport} variant="outline" className="w-auto gap-2">
          <Download size={18} /> Export CSV
        </Button>
      </div>

      {/* --- AI METRICS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
           <StatCard title="Total Responses" value={responses.length} icon={MessageCircle} color="bg-blue-500" />
           <StatCard title="Happiness Score" value={`${happinessScore}%`} icon={Activity} color="bg-emerald-500" />
        </div>
        <div className="space-y-6">
           <StatCard title="Positive Feedback" value={sentimentCounts['Positive'] || 0} icon={ThumbsUp} color="bg-green-500" />
           <StatCard title="Critical Issues" value={sentimentCounts['Negative'] || 0} icon={ThumbsDown} color="bg-red-500" />
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[250px]">
          <h3 className="text-lg font-bold text-slate-800 mb-2">Sentiment Overview</h3>
          {responses.length > 0 ? (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <PieCell key={`cell-${index}`} fill={COLORS[entry.name] || '#ccc'} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 text-xs font-medium text-slate-500 mt-2">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Positive</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Neutral</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Negative</span>
              </div>
            </div>
          ) : (
             <p className="text-slate-400 text-sm">No data yet.</p>
          )}
        </div>
      </div>

      {/* --- QUESTION ANALYSIS --- */}
      <div className="grid grid-cols-1 gap-8">
        <h2 className="text-2xl font-bold text-slate-800 mt-4 border-b border-slate-200 pb-4">Detailed Breakdown</h2>
        
        {form.questions && form.questions.map((q, index) => (
          <div key={q._id} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-start gap-3">
              <span className="bg-primary-50 text-primary-700 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold border border-primary-100 shrink-0">
                {index + 1}
              </span>
              {q.text}
            </h3>

            {q.type === 'rating' && (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getChartData(q._id)}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <RechartsTooltip cursor={{fill: '#f8fafc'}} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {getChartData(q._id).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index > 2 ? '#10b981' : '#6366f1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {q.type === 'text' && (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                {responses.filter(r => r.answers.find(a => a.questionId === q._id)).length === 0 ? (
                   <p className="text-slate-400 italic">No responses yet.</p>
                ) : (
                  responses.map((r, i) => {
                    const ans = r.answers.find(a => a.questionId === q._id);
                    if (!ans) return null;
                    return (
                      <div key={i} className="p-4 bg-slate-50 rounded-xl text-slate-700 border border-slate-100 text-sm hover:bg-white hover:shadow-sm transition-all">
                        <p>"{ans.answer}"</p>
                        {r.sentiment && (
                           <div className="mt-2 flex">
                             <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                               r.sentiment === 'Positive' ? 'bg-green-100 text-green-700' :
                               r.sentiment === 'Negative' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                             }`}>
                               {r.sentiment}
                             </span>
                           </div>
                         )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Reusable Stat Card
const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-300">
    <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
      <Icon size={24} className={color.replace('bg-', 'text-')} />
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
    </div>
  </div>
);

export default Analytics;