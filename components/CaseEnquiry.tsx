import React, { useState } from 'react';
import { Search, CheckCircle, AlertCircle, PlayCircle, Loader2, History, User, Save, Lock, ShieldAlert, Clock, Tag, ChevronDown, Activity } from 'lucide-react';
import { CaseData, CaseStatus, CaseAction, User as UserType, ActionCategory } from '../types';
import { generateCaseDetails } from '../services/geminiService';

interface CaseEnquiryProps {
  currentUser: UserType;
  caseStore: Record<string, CaseData>;
  onUpdateStore: (caseId: string, data: CaseData) => void;
}

const CaseEnquiry: React.FC<CaseEnquiryProps> = ({ currentUser, caseStore, onUpdateStore }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ActionCategory>(ActionCategory.GENERAL);

  const foundCase = activeCaseId ? caseStore[activeCaseId] : null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    if (caseStore[searchTerm]) {
      setActiveCaseId(searchTerm);
      setIsLoading(false);
      return;
    }

    try {
      const rawData = await generateCaseDetails(searchTerm);
      const enrichedCase: CaseData = {
        ...rawData,
        utilityType: Math.random() > 0.5 ? 'Electricity' : 'Gas',
        imbalanceAmount: `£${(Math.random() * 5000).toFixed(2)}`,
        history: [
          {
            id: 'init-' + Date.now(),
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            user: 'MIS Team / System',
            note: 'Account imbalance detected. Initializing work-case for reconciliation.',
            statusAtTime: rawData.status,
            category: ActionCategory.GENERAL
          }
        ]
      };
      onUpdateStore(searchTerm, enrichedCase);
      setActiveCaseId(searchTerm);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const addHistoryEntry = (status: CaseStatus, note: string, category: ActionCategory = ActionCategory.GENERAL) => {
    if (!foundCase) return;

    const newAction: CaseAction = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      user: currentUser.name,
      note: note,
      statusAtTime: status,
      category: category
    };

    const updatedCase: CaseData = {
      ...foundCase,
      status: status,
      assignedTo: (status === CaseStatus.WIP || status === CaseStatus.COMPLETED) ? currentUser.name : foundCase.assignedTo,
      history: [newAction, ...foundCase.history]
    };

    onUpdateStore(foundCase.id, updatedCase);
    setNoteInput('');
    setSelectedCategory(ActionCategory.GENERAL);
  };

  const handleClaim = () => {
    addHistoryEntry(CaseStatus.WIP, 'User claimed the case. Commencing industry charge validation.', ActionCategory.INDUSTRY_VAL);
  };

  const handleAddNote = () => {
    if (!noteInput.trim()) return;
    addHistoryEntry(CaseStatus.WIP, noteInput, selectedCategory);
  };

  const handleComplete = () => {
    const finalNote = noteInput.trim() || 'Imbalance resolved. Billing and industry charges aligned.';
    addHistoryEntry(CaseStatus.COMPLETED, `[FINAL RESOLUTION] ${finalNote}`, ActionCategory.BILLING_ALIGNMENT);
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case CaseStatus.AVAILABLE:
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase border border-emerald-200 tracking-tighter">Available</span>;
      case CaseStatus.WIP:
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase border border-blue-200 tracking-tighter">In Progress</span>;
      case CaseStatus.COMPLETED:
        return <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase border border-slate-200 flex items-center gap-1 tracking-tighter"><Lock size={10}/> Completed</span>;
      default:
        return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-black uppercase border border-red-200 tracking-tighter">{status}</span>;
    }
  };

  const getCategoryColor = (cat: ActionCategory) => {
    switch (cat) {
        case ActionCategory.MAIL_TO_CUSTOMER: return 'bg-purple-100 text-purple-700 border-purple-200';
        case ActionCategory.QUERY_TO_INDUSTRY: return 'bg-amber-100 text-amber-700 border-amber-200';
        case ActionCategory.BILLING_ALIGNMENT: return 'bg-blue-100 text-blue-700 border-blue-200';
        case ActionCategory.METER_READ_REQ: return 'bg-pink-100 text-pink-700 border-pink-200';
        case ActionCategory.INDUSTRY_VAL: return 'bg-indigo-100 text-indigo-700 border-indigo-200';
        default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto pb-20">
        <div className="mb-8">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Case Enquiry Portal</h2>
            <p className="text-slate-500 font-medium">Electricity & Gas Imbalance Resolution</p>
        </div>
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-500/5 rounded-xl blur-xl group-focus-within:bg-blue-500/10 transition-all"></div>
            <div className="relative">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter Account ID (e.g., ACC-5500)"
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-lg font-bold text-slate-900 placeholder:text-slate-400 transition-all"
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-6 h-6" />
                <button
                    type="submit"
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 px-8 py-2 bg-slate-900 text-white rounded-lg text-sm font-black hover:bg-black transition-colors disabled:opacity-50"
                >
                    {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Search'}
                </button>
            </div>
          </div>
        </form>

        {!isLoading && foundCase && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Case Details Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-900 text-white p-2.5 rounded-xl">
                    <Activity size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black text-slate-400">Account Reference</span>
                    <h3 className="text-xl font-black text-slate-900 leading-none">{foundCase.id}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                    {foundCase.assignedTo && (
                        <div className="text-right px-3 border-r border-slate-200">
                            <p className="text-[10px] text-slate-400 font-black uppercase">Owner</p>
                            <p className="text-xs font-bold text-slate-700">{foundCase.assignedTo}</p>
                        </div>
                    )}
                    {renderStatusBadge(foundCase.status)}
                </div>
              </div>
              
              <div className="p-8">
                {/* Imbalance Summary Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                    <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col justify-center shadow-xl">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Utility Imbalance</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-red-500">{foundCase.imbalanceAmount}</span>
                            <span className="text-xs font-bold text-slate-500">Unresolved</span>
                        </div>
                    </div>
                    <div className="bg-blue-50 border-2 border-blue-100 p-6 rounded-2xl flex flex-col justify-center">
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Commodity Type</span>
                        <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${foundCase.utilityType === 'Gas' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                            <span className="text-2xl font-black text-slate-800 uppercase">{foundCase.utilityType}</span>
                        </div>
                    </div>
                </div>

                {/* WORK AREA */}
                <div className="pt-4">
                    {foundCase.status === CaseStatus.COMPLETED ? (
                        <div className="p-10 bg-slate-950 rounded-3xl text-center border-4 border-slate-900 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                <ShieldAlert size={120} />
                            </div>
                            <div className="relative z-10">
                                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                                <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">Imbalance Finalized</h4>
                                <p className="text-slate-400 max-w-md mx-auto mb-6 font-medium">
                                    Full reconciliation between industry and customer billing complete. Case archived.
                                </p>
                                <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-400/10 px-6 py-2 rounded-full border border-emerald-400/20">
                                    <Lock size={12}/> Closed by {foundCase.assignedTo}
                                </div>
                            </div>
                        </div>
                    ) : foundCase.status === CaseStatus.AVAILABLE ? (
                        <div className="p-10 bg-emerald-50 rounded-3xl border-2 border-dashed border-emerald-200 text-center">
                            <PlayCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                            <h4 className="text-xl font-black text-emerald-900 mb-2">Claim for Reconciliation</h4>
                            <p className="text-emerald-700 mb-6 font-medium">This account requires manual alignment of billing charges.</p>
                            <button
                                onClick={handleClaim}
                                className="px-12 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black transition-all shadow-xl shadow-emerald-200 flex items-center gap-2 mx-auto"
                            >
                                <User size={18} /> Start Processing
                            </button>
                        </div>
                    ) : foundCase.assignedTo !== currentUser.name ? (
                        <div className="p-10 bg-amber-50 rounded-3xl border border-amber-200 text-center">
                            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                            <h4 className="text-xl font-black text-amber-900 mb-2">In Progress by Team</h4>
                            <p className="text-amber-700 font-bold">{foundCase.assignedTo} is currently aligning this account.</p>
                        </div>
                    ) : (
                        <div className="bg-slate-900 p-1.5 rounded-[2.5rem] shadow-2xl overflow-hidden">
                            <div className="bg-white rounded-[2rem] p-8">
                                <div className="flex flex-col sm:flex-row gap-6 mb-6">
                                    <div className="flex-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Current Action Step</label>
                                        <div className="relative">
                                            <select
                                                value={selectedCategory}
                                                onChange={(e) => setSelectedCategory(e.target.value as ActionCategory)}
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl appearance-none focus:border-blue-500 outline-none text-sm font-black text-slate-800 transition-all cursor-pointer"
                                            >
                                                {Object.values(ActionCategory).map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 w-4 h-4" />
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Action Details & Notes</label>
                                <textarea
                                    value={noteInput}
                                    onChange={(e) => setNoteInput(e.target.value)}
                                    placeholder="Enter details of mail sent or industry query raised..."
                                    className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none text-sm font-medium min-h-[160px] mb-8"
                                />
                                
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button
                                        onClick={handleAddNote}
                                        disabled={!noteInput.trim()}
                                        className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black flex items-center justify-center transition-all disabled:opacity-50 shadow-lg shadow-blue-200"
                                    >
                                        <Save className="w-5 h-5 mr-3" />
                                        Log Action Progress
                                    </button>
                                    <button
                                        onClick={handleComplete}
                                        className="flex-1 py-4 bg-slate-900 hover:bg-black text-white rounded-xl font-black flex items-center justify-center transition-all"
                                    >
                                        <CheckCircle className="w-5 h-5 mr-3" />
                                        Finalize Case
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
              </div>
            </div>

            {/* ACTION HISTORY TIMELINE */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <History size={18} className="text-slate-500" />
                        <h3 className="font-black text-slate-800 tracking-tight">Full Lifecycle Audit Trail</h3>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 bg-white px-2.5 py-1 rounded-md border border-slate-200">Total Actions: {foundCase.history.length}</span>
                </div>
                <div className="p-8 max-h-[500px] overflow-y-auto">
                    <div className="relative pl-10 space-y-8 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                        {foundCase.history.map((action, idx) => (
                            <div key={action.id} className="relative group">
                                <div className={`absolute -left-[35px] top-1.5 w-7 h-7 rounded-full border-4 border-white shadow-md flex items-center justify-center transition-transform group-hover:scale-110 ${
                                    action.statusAtTime === CaseStatus.COMPLETED ? 'bg-emerald-500' : 
                                    action.statusAtTime === CaseStatus.WIP ? 'bg-blue-500' : 'bg-slate-400'
                                }`}>
                                    <div className="w-1.5 h-1.5 rounded-full bg-white opacity-40"></div>
                                </div>
                                
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] px-2.5 py-1 rounded-md font-black uppercase tracking-tight border ${getCategoryColor(action.category)}`}>
                                            {action.category}
                                        </span>
                                        <span className="text-[10px] font-black text-slate-900 bg-slate-100 px-2 py-1 rounded flex items-center">
                                            <User size={10} className="mr-1.5" />
                                            {action.user}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-bold">
                                        {new Date(action.timestamp).toLocaleString()}
                                    </span>
                                </div>
                                <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 transition-all group-hover:bg-white group-hover:border-slate-200 group-hover:shadow-sm">
                                    <p className="text-sm text-slate-700 font-medium leading-relaxed">
                                        {action.note}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseEnquiry;