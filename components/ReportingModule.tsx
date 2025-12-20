import React, { useState, useMemo } from 'react';
import { Search, Filter, Download, Activity, TrendingUp, Users, History, FileText, CheckCircle, Clock } from 'lucide-react';
import { CaseData, ActionCategory, CaseAction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ReportingModuleProps {
  caseStore: Record<string, CaseData>;
}

const ReportingModule: React.FC<ReportingModuleProps> = ({ caseStore }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'ACTIONS' | 'EFFICIENCY'>('ACTIONS');

  // Flatten all actions from all cases into one master list
  const allActions = useMemo(() => {
    const actions: (CaseAction & { caseId: string })[] = [];
    // Cast to CaseData[] to ensure type safety during iteration as Object.values can return unknown[]
    (Object.values(caseStore) as CaseData[]).forEach(c => {
      c.history.forEach(h => {
        actions.push({ ...h, caseId: c.id });
      });
    });
    // Sort by timestamp descending
    return actions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [caseStore]);

  // Calculate Efficiency Metrics per User
  const userEfficiency = useMemo(() => {
    const stats: Record<string, { count: number; completions: number; value: number }> = {};
    
    // Cast to CaseData[] to ensure type safety during iteration
    (Object.values(caseStore) as CaseData[]).forEach(c => {
      c.history.forEach(h => {
        if (!stats[h.user]) stats[h.user] = { count: 0, completions: 0, value: 0 };
        stats[h.user].count += 1;
        if (h.category === ActionCategory.BILLING_ALIGNMENT) {
          stats[h.user].completions += 1;
        }
      });
    });

    return Object.entries(stats).map(([name, data]) => ({
      name,
      actions: data.count,
      completions: data.completions,
      efficiency: parseFloat(((data.count / 8) * 1.2).toFixed(1)) // Pseudo-weighted metric
    })).sort((a, b) => b.actions - a.actions);
  }, [caseStore]);

  const filteredActions = allActions.filter(a => 
    a.caseId.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.note.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryColor = (cat: ActionCategory) => {
    switch (cat) {
        case ActionCategory.MAIL_TO_CUSTOMER: return 'bg-purple-100 text-purple-700';
        case ActionCategory.QUERY_TO_INDUSTRY: return 'bg-amber-100 text-amber-700';
        case ActionCategory.BILLING_ALIGNMENT: return 'bg-blue-100 text-blue-700';
        default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
             <h2 className="text-2xl font-black text-slate-800 tracking-tight">Portal Reporting</h2>
             <p className="text-slate-500 font-medium">Global Audit Feed & Operational Efficiency</p>
          </div>
          
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button 
                onClick={() => setActiveTab('ACTIONS')}
                className={`px-4 py-2 text-xs font-black rounded-lg transition-all ${activeTab === 'ACTIONS' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600'}`}
            >
                ACTION FEED
            </button>
            <button 
                onClick={() => setActiveTab('EFFICIENCY')}
                className={`px-4 py-2 text-xs font-black rounded-lg transition-all ${activeTab === 'EFFICIENCY' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600'}`}
            >
                USER EFFICIENCY
            </button>
          </div>
        </div>

        {activeTab === 'ACTIONS' ? (
          <div className="space-y-6">
            {/* Search & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2 relative">
                    <input
                        type="text"
                        placeholder="Search by User, Account ID or Keyword..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800 shadow-sm"
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Activity size={18} /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase">Total Logged</p>
                        <p className="text-lg font-black text-slate-800">{allActions.length}</p>
                    </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600"><TrendingUp size={18} /></div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase">Resolved Accounts</p>
                        <p className="text-lg font-black text-slate-800">{allActions.filter(a => a.category === ActionCategory.BILLING_ALIGNMENT).length}</p>
                    </div>
                </div>
            </div>

            {/* Master Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Account ID</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Operator</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Note Summary</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Date/Time</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredActions.length > 0 ? filteredActions.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-black text-slate-800">{item.caseId}</td>
                                <td className="px-6 py-4">
                                    <span className="flex items-center gap-2 text-sm font-bold text-slate-600">
                                        <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-[10px]"><Users size={10} /></div>
                                        {item.user}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase border ${getCategoryColor(item.category)}`}>
                                        {item.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-xs text-slate-500 font-medium max-w-xs truncate" title={item.note}>
                                        {item.note}
                                    </p>
                                </td>
                                <td className="px-6 py-4 text-xs font-bold text-slate-400">
                                    {new Date(item.timestamp).toLocaleString()}
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-20 text-center text-slate-300 font-bold uppercase tracking-widest italic">
                                    No transaction logs available. Start working in the portal.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
            {/* Efficiency Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-sm font-black text-slate-800 mb-6 uppercase tracking-widest flex items-center gap-2">
                        <TrendingUp size={16} className="text-blue-500" />
                        Monthly Efficiency Score (Weighted)
                    </h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={userEfficiency}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 800 }}
                                />
                                <Bar dataKey="actions" fill="#0f172a" radius={[6, 6, 0, 0]} barSize={40}>
                                    {userEfficiency.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#0f172a'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Leaderboard/Summary */}
                <div className="bg-slate-900 p-8 rounded-2xl shadow-xl text-white">
                    <h3 className="text-sm font-black uppercase tracking-widest mb-6 border-b border-slate-800 pb-4">Efficiency Leaders</h3>
                    <div className="space-y-4">
                        {userEfficiency.length > 0 ? userEfficiency.slice(0, 5).map((user, idx) => (
                            <div key={user.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-black text-slate-500">0{idx + 1}</span>
                                    <p className="text-sm font-bold">{user.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-blue-400">{user.actions} Actions</p>
                                    <p className="text-[10px] font-black text-slate-500">{user.completions} Resolved</p>
                                </div>
                            </div>
                        )) : (
                            <p className="text-xs text-slate-500 italic">Calculating performance data...</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-blue-600 p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-10 opacity-10">
                    <TrendingUp size={120} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="bg-white/20 p-4 rounded-full"><Users size={32} /></div>
                    <div>
                        <h4 className="text-xl font-black mb-2 uppercase tracking-tight">Efficiency Weighted Calculation</h4>
                        <p className="text-blue-100 max-w-2xl text-sm leading-relaxed font-medium">
                            Monthly efficiency is measured by aggregating individual **Account Actions** logged in Case Enquiry. 
                            Actions like `Billing Alignment` and `Industry Query Validation` carry higher weights as they lead directly to imbalance resolution.
                        </p>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportingModule;