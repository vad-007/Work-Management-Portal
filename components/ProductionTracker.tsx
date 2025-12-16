import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, Calculator } from 'lucide-react';
import { analyzePerformance } from '../services/geminiService';

const ProductionTracker: React.FC = () => {
  const [hours, setHours] = useState<string>('8');
  const [accounts, setAccounts] = useState<string>('');
  const [plannedTime, setPlannedTime] = useState<string>('8');
  const [effectiveness, setEffectiveness] = useState<number>(0);
  const [adherence, setAdherence] = useState<number>(0);
  const [aiTip, setAiTip] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const h = parseFloat(hours) || 0;
    const a = parseFloat(accounts) || 0;
    const p = parseFloat(plannedTime) || 8;

    // Calculate Effectiveness (Accounts / Hour)
    if (h > 0) {
      setEffectiveness(parseFloat((a / h).toFixed(2)));
    } else {
      setEffectiveness(0);
    }

    // Calculate Adherence (Actual / Planned * 100)
    if (p > 0) {
      setAdherence(parseFloat(((h / p) * 100).toFixed(1)));
    } else {
      setAdherence(0);
    }
  }, [hours, accounts, plannedTime]);

  const handleSave = async () => {
    setIsAnalyzing(true);
    // Simulate API save
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Get AI Feedback
    const feedback = await analyzePerformance({
        hours: hours,
        accounts: accounts,
        effectiveness: effectiveness,
        adherence: adherence
    });
    setAiTip(feedback);
    setIsAnalyzing(false);
    alert("Production record saved to daily log.");
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Daily Production Tracker</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center">
              <RefreshCw className="w-5 h-5 mr-2 text-blue-500" />
              Input Data
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Daily Production Hours (Actual)
                </label>
                <input
                  type="number"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. 7.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Planned Hours
                </label>
                <input
                  type="number"
                  value={plannedTime}
                  onChange={(e) => setPlannedTime(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. 8.0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Number of Accounts Processed
                </label>
                <input
                  type="number"
                  value={accounts}
                  onChange={(e) => setAccounts(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. 45"
                />
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={handleSave}
                disabled={isAnalyzing}
                className="w-full flex justify-center items-center px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-70"
              >
                {isAnalyzing ? 'Analyzing...' : (
                    <>
                        <Save className="w-5 h-5 mr-2" />
                        Save Record
                    </>
                )}
              </button>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center">
                <Calculator className="w-5 h-5 mr-2 text-indigo-500" />
                Calculated Metrics
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-sm text-slate-500 mb-1">Effectiveness</p>
                  <p className="text-2xl font-bold text-slate-800">{effectiveness}</p>
                  <p className="text-xs text-slate-400">Accts / Hour</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-sm text-slate-500 mb-1">Adherence</p>
                  <p className={`text-2xl font-bold ${adherence >= 100 ? 'text-green-600' : 'text-amber-600'}`}>
                    {adherence}%
                  </p>
                  <p className="text-xs text-slate-400">Actual vs Planned</p>
                </div>
              </div>
            </div>

            {aiTip && (
                <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                    <h4 className="font-semibold text-indigo-900 mb-2">AI Performance Coach</h4>
                    <p className="text-sm text-indigo-700 leading-relaxed">
                        {aiTip}
                    </p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductionTracker;