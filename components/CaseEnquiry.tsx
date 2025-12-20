import React, { useState } from 'react';
import { Search, CheckCircle, AlertCircle, PlayCircle, Loader2, History, User, Save, Lock, ShieldAlert, Tag, ChevronDown, Activity, Calculator, FileText, ArrowRightLeft, Landmark, RefreshCw } from 'lucide-react';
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

  // Financial Input State
  const [finKwh, setFinKwh] = useState<string>('');
  const [finAmount, setFinAmount] = useState<string>('');
  const [invRef, setInvRef] = useState<string>('');
  
  // New: Specific Reversal inputs
  const [revKwh, setRevKwh] = useState<string>('');
  const [revAmount, setRevAmount] = useState<string>('');
  const [revInvRef, setRevInvRef] = useState<string>('');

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

  const updateIndustryCharges = () => {
    if (!foundCase) return;
    const updatedCase: CaseData = {
      ...foundCase,
      industryKwh: parseFloat(finKwh) || 0,
      industryAmount: parseFloat(finAmount) || 0
    };
    addHistoryEntry(CaseStatus.WIP, `Industry charges revised: ${finKwh} KWH | £${finAmount}`, ActionCategory.QUERY_TO_INDUSTRY, updatedCase);
    setFinKwh(''); setFinAmount('');
  };

  const updateBillingCharges = () => {
    if (!foundCase) return;
    const updatedCase: CaseData = {
      ...foundCase,
      billingKwh: parseFloat(finKwh) || 0,
      billingAmount: parseFloat(finAmount) || 0,
      originalBillingKwh: parseFloat(revKwh) || 0,
      originalBillingAmount: parseFloat(revAmount) || 0,
      billedInvoiceRef: invRef,
      reversedInvoiceRef: revInvRef
    };
    addHistoryEntry(CaseStatus.WIP, `Account Aligned: Reversed £${revAmount} (Inv: ${revInvRef}) | New Bill £${finAmount} (Inv: ${invRef})`, ActionCategory.BILLING_ALIGNMENT, updatedCase);
    setFinKwh(''); setFinAmount(''); setInvRef('');
    setRevKwh(''); setRevAmount(''); setRevInvRef('');
  };

  const addHistoryEntry = (status: CaseStatus, note: string, category: ActionCategory, updatedFullCase?: CaseData) => {
    const targetCase = updatedFullCase || foundCase;
    if (!targetCase) return;

    const newAction: CaseAction = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      user: currentUser.name,
      note: note,
      statusAtTime: status,
      category: category,
      financialSnapshot: {
        industryKwh: targetCase.industryKwh,
        industryAmount: targetCase.industryAmount,
        billingKwh: targetCase.billingKwh,
        billingAmount: targetCase.billingAmount,
        originalBillingKwh: targetCase.originalBillingKwh,
        originalBillingAmount: targetCase.originalBillingAmount
      }
    };

    const finalCase: CaseData = {
      ...targetCase,
      status: status,
      assignedTo: (status === CaseStatus.WIP || status === CaseStatus.COMPLETED) ? currentUser.name : targetCase.assignedTo,
      history: [newAction, ...targetCase.history]
    };

    onUpdateStore(targetCase.id, finalCase);
    setNoteInput('');
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case CaseStatus.AVAILABLE:
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase border border-emerald-200">Available</span>;
      case CaseStatus.WIP:
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase border border-blue-200 tracking-tighter">In Progress</span>;
      case CaseStatus.COMPLETED:
        return <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase border border-slate-200 flex items-center gap-1"><Lock size={10}/> Completed</span>;
      default:
        return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-black uppercase border border-red-200">{status}</span>;
    }
  };

  const getCategoryColor = (cat: ActionCategory) => {
    switch (cat) {
        case ActionCategory.MAIL_TO_CUSTOMER: return 'bg-purple-100 text-purple-700 border-purple-200';
        case ActionCategory.QUERY_TO_INDUSTRY: return 'bg-amber-100 text-amber-700 border-amber-200';
        case ActionCategory.BILLING_ALIGNMENT: return 'bg-blue-100 text-blue-700 border-blue-200';
        case ActionCategory.INDUSTRY_VAL: return 'bg-indigo-100 text-indigo-700 border-indigo-200';
        default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-6xl mx-auto pb-20">
        <div className="mb-8 flex justify-between items-end">
            <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Financial Reconciliation Engine</h2>
                <p className="text-slate-500 font-medium italic">Utility Industry vs. Customer Billing Alignment</p>
            </div>
            {foundCase && (
                <div className="text-right">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Utility Type</span>
                    <p className={`text-sm font-black uppercase ${foundCase.utilityType === 'Gas' ? 'text-amber-500' : 'text-blue-500'}`}>{foundCase.utilityType}</p>
                </div>
            )}
        </div>
        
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
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 px-8 py-2 bg-slate-900 text-white rounded-lg text-sm font-black hover:bg-black"
                >
                    {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Search'}
                </button>
            </div>
          </div>
        </form>

        {!isLoading && foundCase && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* 1. Header & Summary Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-900 text-white p-2.5 rounded-xl">
                    <Landmark size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">{foundCase.id}</h3>
                </div>
                {renderStatusBadge(foundCase.status)}
              </div>
              
              <div className="p-8">
                {/* Triple Column Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {/* Industry */}
                    <div className="bg-slate-900 p-5 rounded-2xl text-white shadow-lg border border-slate-800">
                        <span className="text-[10px] font-black text-slate-500 uppercase block mb-3">Industry Ledger</span>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold border-b border-slate-800 pb-2">
                                <span>KWH</span>
                                <span className="text-white">{foundCase.industryKwh || '0'}</span>
                            </div>
                            <div className="flex justify-between font-black pt-1">
                                <span className="text-[10px] text-slate-500">Target £</span>
                                <span className="text-blue-400">£{foundCase.industryAmount || '0.00'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Original Billing */}
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                        <span className="text-[10px] font-black text-slate-400 uppercase block mb-3">Original Billing (Reversed)</span>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold border-b border-slate-100 pb-2">
                                <span className="text-slate-500">KWH</span>
                                <span className="text-slate-800">{foundCase.originalBillingKwh || '0'}</span>
                            </div>
                            <div className="flex justify-between font-black pt-1">
                                <span className="text-[10px] text-slate-400">Amount £</span>
                                <span className="text-slate-800 text-sm">£{foundCase.originalBillingAmount || '0.00'}</span>
                            </div>
                        </div>
                        <div className="mt-2 text-[9px] font-bold text-slate-400 bg-white p-1.5 rounded truncate border border-slate-100">
                            Inv: {foundCase.reversedInvoiceRef || 'N/A'}
                        </div>
                    </div>

                    {/* New Aligned Billing */}
                    <div className="bg-white p-5 rounded-2xl border-2 border-indigo-100 shadow-sm">
                        <span className="text-[10px] font-black text-indigo-400 uppercase block mb-3">New Aligned Billing</span>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold border-b border-slate-50 pb-2">
                                <span className="text-slate-500">KWH</span>
                                <span className="text-slate-800">{foundCase.billingKwh || '0'}</span>
                            </div>
                            <div className="flex justify-between font-black pt-1">
                                <span className="text-[10px] text-indigo-400">Total £</span>
                                <span className="text-indigo-600 text-lg">£{foundCase.billingAmount || '0.00'}</span>
                            </div>
                        </div>
                        <div className="mt-2 text-[9px] font-bold text-indigo-400 bg-indigo-50 p-1.5 rounded truncate">
                            Inv: {foundCase.billedInvoiceRef || 'Pending'}
                        </div>
                    </div>

                    {/* Imbalance Variance */}
                    <div className={`p-5 rounded-2xl flex flex-col justify-center border-2 transition-colors ${
                        Math.abs((foundCase.industryAmount || 0) - (foundCase.billingAmount || 0)) < 0.01 
                        ? 'bg-emerald-50 border-emerald-100' 
                        : 'bg-red-50 border-red-100'
                    }`}>
                        <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Aligned Variance</span>
                        <div className="flex items-baseline gap-1">
                            <span className={`text-2xl font-black ${
                                Math.abs((foundCase.industryAmount || 0) - (foundCase.billingAmount || 0)) < 0.01 ? 'text-emerald-600' : 'text-red-600'
                            }`}>
                                £{Math.abs((foundCase.industryAmount || 0) - (foundCase.billingAmount || 0)).toFixed(2)}
                            </span>
                        </div>
                        <p className="text-[9px] font-black text-slate-400 mt-2 uppercase flex items-center gap-1 italic">
                            {Math.abs((foundCase.industryAmount || 0) - (foundCase.billingAmount || 0)) < 0.01 ? 'Account fully reconciled' : 'Re-billing required'}
                        </p>
                    </div>
                </div>

                {/* 2. WORKSPACE: Financial Entry */}
                {foundCase.status === CaseStatus.WIP && foundCase.assignedTo === currentUser.name && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8 bg-slate-900 rounded-[2.5rem] shadow-2xl relative">
                        {/* Industry Revision Section */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <Landmark className="text-blue-400 w-5 h-5" />
                                <h4 className="text-sm font-black text-white uppercase tracking-tight">Revised Industry Charges</h4>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-500 uppercase">Revised KWH</label>
                                    <input 
                                        type="number" 
                                        value={finKwh}
                                        onChange={(e) => setFinKwh(e.target.value)}
                                        className="w-full p-4 bg-slate-800 border-none rounded-2xl text-white font-black outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-500 uppercase">Revised Amount (£)</label>
                                    <input 
                                        type="number" 
                                        value={finAmount}
                                        onChange={(e) => setFinAmount(e.target.value)}
                                        className="w-full p-4 bg-slate-800 border-none rounded-2xl text-blue-400 font-black outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <button 
                                onClick={updateIndustryCharges}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95"
                            >
                                Update Industry Snapshot
                            </button>
                        </div>

                        {/* Full Billing Re-alignment Section */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <RefreshCw className="text-emerald-400 w-5 h-5" />
                                    <h4 className="text-sm font-black text-white uppercase tracking-tight">Alignment & Re-billing</h4>
                                </div>
                            </div>
                            
                            {/* Reversal Entry */}
                            <div className="bg-slate-800/50 p-5 rounded-2xl space-y-3 border border-slate-800">
                                <p className="text-[10px] font-black text-red-400 uppercase border-b border-slate-700 pb-2">Reversal Details</p>
                                <div className="grid grid-cols-3 gap-2">
                                    <input type="number" placeholder="Rev. KWH" value={revKwh} onChange={(e)=>setRevKwh(e.target.value)} className="bg-slate-800 p-2.5 rounded-xl text-xs text-white outline-none" />
                                    <input type="number" placeholder="Rev. £" value={revAmount} onChange={(e)=>setRevAmount(e.target.value)} className="bg-slate-800 p-2.5 rounded-xl text-xs text-white outline-none" />
                                    <input type="text" placeholder="Inv Ref" value={revInvRef} onChange={(e)=>setRevInvRef(e.target.value)} className="bg-slate-800 p-2.5 rounded-xl text-xs text-white outline-none" />
                                </div>
                            </div>

                            {/* New Billing Entry */}
                            <div className="bg-slate-800/50 p-5 rounded-2xl space-y-3 border border-slate-800">
                                <p className="text-[10px] font-black text-emerald-400 uppercase border-b border-slate-700 pb-2">New Aligned Bill</p>
                                <div className="grid grid-cols-3 gap-2">
                                    <input type="number" placeholder="New KWH" value={finKwh} onChange={(e)=>setFinKwh(e.target.value)} className="bg-slate-800 p-2.5 rounded-xl text-xs text-white outline-none" />
                                    <input type="number" placeholder="New £" value={finAmount} onChange={(e)=>setFinAmount(e.target.value)} className="bg-slate-800 p-2.5 rounded-xl text-xs text-white outline-none" />
                                    <input type="text" placeholder="Inv Ref" value={invRef} onChange={(e)=>setInvRef(e.target.value)} className="bg-slate-800 p-2.5 rounded-xl text-xs text-white outline-none" />
                                </div>
                            </div>

                            <button 
                                onClick={updateBillingCharges}
                                className="w-full py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                            >
                                Save Alignment & Resolve
                            </button>
                        </div>
                    </div>
                )}

                {/* 3. FINAL RESOLUTION NOTE */}
                <div className="mt-10 pt-10 border-t border-slate-100">
                    {foundCase.status === CaseStatus.WIP && foundCase.assignedTo === currentUser.name ? (
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Operational Activity Note</label>
                            <textarea
                                value={noteInput}
                                onChange={(e) => setNoteInput(e.target.value)}
                                placeholder="Summary of communication with industry or customer..."
                                className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white outline-none text-sm font-medium min-h-[120px]"
                            />
                            <div className="flex gap-4">
                                <button onClick={() => addHistoryEntry(CaseStatus.WIP, noteInput, ActionCategory.GENERAL)} className="flex-1 py-4 bg-slate-200 text-slate-700 rounded-xl font-black text-xs uppercase hover:bg-slate-300">Log Progress Note</button>
                                <button onClick={() => addHistoryEntry(CaseStatus.COMPLETED, noteInput || 'Account fully aligned with industry.', ActionCategory.BILLING_ALIGNMENT)} className="flex-1 py-4 bg-slate-900 text-white rounded-xl font-black text-xs uppercase hover:bg-black">Reconciliation Complete</button>
                            </div>
                        </div>
                    ) : foundCase.status === CaseStatus.AVAILABLE ? (
                        <div className="text-center p-12 bg-emerald-50 rounded-[3rem] border-4 border-dashed border-emerald-100">
                            <PlayCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                            <h4 className="text-2xl font-black text-emerald-900 mb-2">Claim Financial Workcase</h4>
                            <p className="text-emerald-700 mb-8 max-w-sm mx-auto font-medium">Claim this utility account to begin aligning Industry and Billing charges.</p>
                            <button onClick={() => addHistoryEntry(CaseStatus.WIP, 'Commenced alignment workflow.', ActionCategory.GENERAL)} className="px-12 py-5 bg-emerald-600 text-white rounded-2xl font-black shadow-2xl shadow-emerald-200 hover:scale-105 transition-all">Start Reconciliation</button>
                        </div>
                    ) : (
                        <div className="p-12 bg-slate-950 rounded-[3rem] text-center shadow-3xl">
                             <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto mb-6" />
                             <h4 className="text-3xl font-black text-white mb-4 tracking-tighter">CASE RECONCILED</h4>
                             <p className="text-slate-500 max-w-md mx-auto mb-8 font-medium">Re-billing workflow successfully completed. Industry variance reduced to £0.00.</p>
                             <div className="flex flex-wrap justify-center gap-4">
                                <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-left">
                                    <span className="text-[9px] font-black text-slate-500 uppercase block">Billed Ref</span>
                                    <span className="text-sm font-black text-white">{foundCase.billedInvoiceRef || 'N/A'}</span>
                                </div>
                                <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-left">
                                    <span className="text-[9px] font-black text-slate-500 uppercase block">Reversed Ref</span>
                                    <span className="text-sm font-black text-white">{foundCase.reversedInvoiceRef || 'N/A'}</span>
                                </div>
                             </div>
                        </div>
                    )}
                </div>
              </div>
            </div>

            {/* 4. FINANCIAL AUDIT TRAIL */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ArrowRightLeft className="text-blue-500" size={18} />
                        <h3 className="font-black text-slate-800 tracking-tight">Lifecycle Transaction Audit</h3>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 bg-white px-3 py-1.5 rounded-lg border border-slate-200">History: {foundCase.history.length}</span>
                </div>
                <div className="p-8 space-y-6">
                    {foundCase.history.map((action) => (
                        <div key={action.id} className="group relative pl-10 before:absolute before:left-3 before:top-2 before:bottom-0 before:w-0.5 before:bg-slate-100 last:before:hidden">
                            <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white border-2 border-slate-200 group-hover:border-blue-500 transition-colors z-10 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-blue-500" />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase border ${getCategoryColor(action.category)}`}>{action.category}</span>
                                    <span className="text-[10px] font-black text-slate-900 bg-slate-100 px-2 py-1 rounded-md flex items-center">
                                        <User size={10} className="mr-1.5" /> {action.user}
                                    </span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold">{new Date(action.timestamp).toLocaleString()}</span>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-[1.5rem] border border-slate-100 transition-all group-hover:bg-white group-hover:border-slate-200 group-hover:shadow-md">
                                <p className="text-sm font-bold text-slate-700 leading-relaxed mb-4">{action.note}</p>
                                {action.financialSnapshot && (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-200/50">
                                        <div className="space-y-1">
                                            <span className="text-[9px] font-black text-slate-400 uppercase">Industry Rev</span>
                                            <p className="text-[10px] font-black text-slate-800">£{action.financialSnapshot.industryAmount || '0.00'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-[9px] font-black text-red-400 uppercase">Original Bill</span>
                                            <p className="text-[10px] font-black text-slate-800">£{action.financialSnapshot.originalBillingAmount || '0.00'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-[9px] font-black text-emerald-500 uppercase">New Bill</span>
                                            <p className="text-[10px] font-black text-slate-800">£{action.financialSnapshot.billingAmount || '0.00'}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseEnquiry;