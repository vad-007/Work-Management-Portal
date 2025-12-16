import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, AlertCircle, FileText, CheckCircle, Clock } from 'lucide-react';
import { ReportItem } from '../types';
import { analyzeReportData } from '../services/geminiService';

const ReportingModule: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<ReportItem[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState('');

  // Mock Data Loader
  useEffect(() => {
    // Simulate fetching MIS data
    const mockData: ReportItem[] = [
      { caseId: 'ACC-2993', clientName: 'Omega Corp', type: 'Audit', status: 'Pending', receivedDate: '2023-10-25', aging: 5 },
      { caseId: 'ACC-3100', clientName: 'Alpha Logistics', type: 'Verification', status: 'WIP', receivedDate: '2023-10-28', aging: 2 },
      { caseId: 'ACC-1022', clientName: 'Zenith Bank', type: 'Inquiry', status: 'Pending', receivedDate: '2023-10-20', aging: 10 },
      { caseId: 'ACC-5541', clientName: 'Starlight Retail', type: 'Audit', status: 'Completed', receivedDate: '2023-10-27', aging: 0 },
      { caseId: 'ACC-8892', clientName: 'Blue Ocean', type: 'Dispute', status: 'Pending', receivedDate: '2023-10-29', aging: 1 },
    ];
    setReportData(mockData);
  }, []);

  const handleGenerateInsight = async () => {
    setLoading(true);
    const insight = await analyzeReportData(filteredData);
    setAiAnalysis(insight);
    setLoading(false);
  };

  const filteredData = reportData.filter(item => {
    const matchesSearch = item.caseId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'All' || item.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
             <h2 className="text-2xl font-bold text-slate-800">MIS Reporting</h2>
             <p className="text-slate-500">Track outstanding cases and generate insights.</p>
          </div>
          <button 
            onClick={handleGenerateInsight}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            {loading ? 'Analyzing...' : <><FileText className="w-4 h-4 mr-2" /> AI Analysis</>}
          </button>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by Case ID or Client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          </div>
          
          <div className="flex gap-4">
             <div className="relative">
                <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-blue-500 outline-none min-w-[150px]"
                >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="WIP">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
             </div>
             
             <button className="flex items-center px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700">
                <Download className="w-4 h-4 mr-2" /> Export
             </button>
          </div>
        </div>

        {/* AI Insight Box */}
        {aiAnalysis && (
            <div className="mb-6 bg-indigo-50 border border-indigo-100 p-4 rounded-lg flex items-start">
                <AlertCircle className="w-5 h-5 text-indigo-600 mr-3 mt-0.5" />
                <div>
                    <h4 className="font-semibold text-indigo-900 text-sm">AI Performance Insight</h4>
                    <p className="text-indigo-800 text-sm mt-1">{aiAnalysis}</p>
                </div>
            </div>
        )}

        {/* Data Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Case ID</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Client Name</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Aging (Days)</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Received</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredData.length > 0 ? filteredData.map((item) => (
                        <tr key={item.caseId} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-800">{item.caseId}</td>
                            <td className="px-6 py-4 text-slate-600">{item.clientName}</td>
                            <td className="px-6 py-4 text-slate-600">
                                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700">
                                    {item.type}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                {item.status === 'Pending' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                        <Clock className="w-3 h-3 mr-1" /> Pending
                                    </span>
                                )}
                                {item.status === 'WIP' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        <Clock className="w-3 h-3 mr-1" /> WIP
                                    </span>
                                )}
                                {item.status === 'Completed' && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        <CheckCircle className="w-3 h-3 mr-1" /> Completed
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                                <span className={`${item.aging > 5 ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                                    {item.aging} Days
                                </span>
                            </td>
                            <td className="px-6 py-4 text-slate-500 text-sm">{item.receivedDate}</td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                No cases found matching your criteria.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default ReportingModule;