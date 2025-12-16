import React, { useState } from 'react';
import { Search, CheckCircle, AlertCircle, PlayCircle, Loader2 } from 'lucide-react';
import { CaseData, CaseStatus } from '../types';
import { generateCaseDetails } from '../services/geminiService';

const CaseEnquiry: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [foundCase, setFoundCase] = useState<CaseData | null>(null);
  const [activeCase, setActiveCase] = useState<CaseData | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setFoundCase(null);

    // Call Gemini to generate/retrieve case data
    const data = await generateCaseDetails(searchTerm);
    setFoundCase(data);
    setIsLoading(false);
  };

  const handleClaim = () => {
    if (foundCase) {
      setActiveCase({ ...foundCase, status: CaseStatus.WIP });
      setFoundCase({ ...foundCase, status: CaseStatus.WIP, assignedTo: 'You' });
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case CaseStatus.AVAILABLE:
        return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium border border-green-200">Available</span>;
      case CaseStatus.WIP:
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-200">In Progress</span>;
      case CaseStatus.COMPLETED:
        return <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium border border-slate-200">Completed</span>;
      default:
        return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium border border-red-200">{status}</span>;
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Case Enquiry Module</h2>
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter Account ID (e.g., ACC-101)"
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-lg"
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-6 h-6" />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Searching...' : 'Search MIS'}
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2 ml-1">Connects to Master MIS Sheet for real-time status.</p>
        </form>

        {/* Results Area */}
        {isLoading && (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Loader2 className="w-10 h-10 animate-spin mb-4" />
                <p>Retrieving case details from database...</p>
            </div>
        )}

        {!isLoading && foundCase && (
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-fade-in">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Account ID</span>
                <h3 className="text-xl font-bold text-slate-800">{foundCase.id}</h3>
              </div>
              {renderStatusBadge(foundCase.status)}
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-slate-500 mb-1">Case Type</h4>
                  <p className="text-slate-800 font-medium">{foundCase.type}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500 mb-1">Priority</h4>
                  <p className={`font-medium ${foundCase.priority === 'High' ? 'text-red-600' : 'text-slate-800'}`}>
                    {foundCase.priority}
                  </p>
                </div>
              </div>

              <div className="mb-8">
                <h4 className="text-sm font-medium text-slate-500 mb-2">Description</h4>
                <p className="text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm leading-relaxed">
                  {foundCase.description}
                </p>
              </div>

              {foundCase.status === CaseStatus.AVAILABLE && (
                <button
                  onClick={handleClaim}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center justify-center transition-colors"
                >
                  <PlayCircle className="w-5 h-5 mr-2" />
                  Claim Case
                </button>
              )}

              {foundCase.status === CaseStatus.WIP && foundCase.assignedTo === 'You' && (
                  <div className="w-full py-3 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-bold flex items-center justify-center">
                      <PlayCircle className="w-5 h-5 mr-2" />
                      Currently Working on This
                  </div>
              )}

               {foundCase.status === CaseStatus.WIP && foundCase.assignedTo !== 'You' && (
                  <div className="w-full py-3 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg font-bold flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 mr-2" />
                      Locked - Assigned to Another User
                  </div>
              )}

              {foundCase.status === CaseStatus.COMPLETED && (
                <div className="w-full py-3 bg-green-50 text-green-700 border border-green-200 rounded-lg font-bold flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Case Closed
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseEnquiry;