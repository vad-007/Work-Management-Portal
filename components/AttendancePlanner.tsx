import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, Clock } from 'lucide-react';
import { AttendancePlan } from '../types';

const AttendancePlanner: React.FC = () => {
  // Initial mock data
  const [data, setData] = useState<AttendancePlan[]>([
    { date: 'Mon', plannedHours: 8, actualHours: 8.5 },
    { date: 'Tue', plannedHours: 8, actualHours: 7.5 },
    { date: 'Wed', plannedHours: 4, actualHours: 4 },
    { date: 'Thu', plannedHours: 8, actualHours: 0 },
    { date: 'Fri', plannedHours: 8, actualHours: 0 },
  ]);

  const [selectedDay, setSelectedDay] = useState('Thu');
  const [plannedInput, setPlannedInput] = useState('8');

  const handleUpdatePlan = () => {
    const newData = data.map(d => {
      if (d.date === selectedDay) {
        return { ...d, plannedHours: parseFloat(plannedInput) };
      }
      return d;
    });
    setData(newData);
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Attendance & Visualization</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Planner Input */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-blue-500" />
              Plan Attendance
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select Day</label>
                <div className="grid grid-cols-5 gap-2">
                  {data.map(d => (
                    <button
                      key={d.date}
                      onClick={() => {
                        setSelectedDay(d.date);
                        setPlannedInput(d.plannedHours.toString());
                      }}
                      className={`py-2 text-sm rounded-md font-medium transition-colors ${
                        selectedDay === d.date 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {d.date}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Planned Duration (Hours)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={plannedInput}
                    onChange={(e) => setPlannedInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                </div>
              </div>

              <button
                onClick={handleUpdatePlan}
                className="w-full mt-4 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
              >
                Update Plan
              </button>
            </div>

            <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100 text-sm text-blue-800">
              <p className="font-semibold mb-1">Why plan?</p>
              Planning your attendance helps the team manage case distribution effectively and ensures coverage.
            </div>
          </div>

          {/* Visualization Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Planned vs. Actual Time</h3>
            <p className="text-sm text-slate-500 mb-6">Weekly adherence view</p>
            
            <div className="flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="plannedHours" name="Planned Time" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actualHours" name="Actual Time" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AttendancePlanner;