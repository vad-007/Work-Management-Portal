import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { ShieldCheck, Trophy, AlertCircle, FileStack, User as UserIcon, Coffee, Timer } from 'lucide-react';
import { User } from '../types';

interface DashboardProps {
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser }) => {
  // State for Live Shift Tracker
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Constants for Shift Logic
  const TOTAL_SHIFT_HOURS = 9;
  const TOTAL_SHIFT_SECONDS = TOTAL_SHIFT_HOURS * 3600; // 9 hours in seconds
  const PRODUCTION_SECONDS = (8 * 3600) + (15 * 60); // 8h 15m
  const BREAK_SECONDS = 45 * 60; // 45m

  // Simulate Timer increasing
  useEffect(() => {
    // Start at a random time (e.g., 2 hours 15 mins in) for demo visualization
    // In a real app, this would be calculated: (Now - LoginTime)
    let current = 8100; 
    setElapsedSeconds(current);

    const interval = setInterval(() => {
      setElapsedSeconds(prev => {
        if (prev >= TOTAL_SHIFT_SECONDS) return prev;
        return prev + 1;
      });
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercentage = Math.min((elapsedSeconds / TOTAL_SHIFT_SECONDS) * 100, 100);
  
  // Mock data for visualizations
  const performanceData = [
    { name: 'Mon', hours: 7.5, accounts: 45 },
    { name: 'Tue', hours: 8.0, accounts: 52 },
    { name: 'Wed', hours: 7.2, accounts: 38 },
    { name: 'Thu', hours: 8.5, accounts: 60 },
    { name: 'Fri', hours: 6.0, accounts: 30 },
  ];

  const skillData = [
    { name: 'Expert', value: 30 },
    { name: 'Proficient', value: 50 },
    { name: 'Novice', value: 20 },
  ];

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B'];

  const stats = [
    { label: 'Quality Score', value: '98.5%', icon: ShieldCheck, color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { label: 'Skill Level', value: 'Lvl 4', icon: Trophy, color: 'text-amber-500', bg: 'bg-amber-100' },
    { label: 'Outstanding Cases', value: '14', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-100' },
    { label: 'Pending Reports', value: '3', icon: FileStack, color: 'text-blue-500', bg: 'bg-blue-100' },
  ];

  // Mock Team Members Data
  const teamMembers = [
    { name: currentUser.name, status: 'online', isCurrentUser: true },
    { name: 'Sarah Jenkins', status: 'online' },
    { name: 'Mike Ross', status: 'online' },
    { name: 'Rachel Zane', status: 'offline' },
    { name: 'Harvey Specter', status: 'online' },
    { name: 'Donna Paulsen', status: 'online' },
    { name: 'Louis Litt', status: 'offline' },
    { name: 'Jessica Pearson', status: 'online' },
    { name: 'Katrina Bennett', status: 'offline' },
    { name: 'Alex Williams', status: 'online' },
    { name: 'Samantha Wheeler', status: 'online' },
    { name: 'Robert Zane', status: 'offline' },
    { name: 'Daniel Hardman', status: 'offline' },
    { name: 'Harold Gunderson', status: 'online' },
    { name: 'Jenny Griffith', status: 'online' },
  ];

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Team Dashboard</h2>
          <p className="text-slate-500">Welcome back, <span className="font-semibold text-blue-600">{currentUser.name}</span></p>
        </div>
        <div className="text-sm text-slate-400">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Live Shift Tracker */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                <Timer className="w-5 h-5 mr-2 text-indigo-500" />
                Live Shift Progress
            </h3>
            <div className="flex items-center space-x-4">
                 <div className="text-right">
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Time Logged</p>
                    <p className="text-2xl font-mono font-bold text-slate-800">{formatTime(elapsedSeconds)}</p>
                 </div>
            </div>
        </div>

        {/* Progress Bar Container */}
        <div className="relative h-12 bg-slate-100 rounded-lg overflow-hidden flex items-center">
             {/* Production Zone (Target) Background Marker */}
             <div 
                className="absolute top-0 bottom-0 border-r-2 border-dashed border-slate-300 z-10" 
                style={{ width: `${(PRODUCTION_SECONDS / TOTAL_SHIFT_SECONDS) * 100}%` }}
             >
                <div className="absolute right-2 top-2 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    Target: 8h 15m
                </div>
             </div>

             {/* The Actual Progress Bar */}
             <div 
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-1000 ease-linear relative"
                style={{ width: `${progressPercentage}%` }}
             >
                {/* Pulse Effect at the tip */}
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50 animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
             </div>
        </div>

        <div className="flex justify-between mt-3 text-xs text-slate-500 font-medium">
            <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
                Production Time ({Math.floor(PRODUCTION_SECONDS / 3600)}h {Math.floor((PRODUCTION_SECONDS % 3600) / 60)}m)
            </div>
             <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-slate-200 mr-2"></div>
                Break ({Math.floor(BREAK_SECONDS / 60)}m)
            </div>
             <div className="flex items-center text-slate-400">
                <Coffee className="w-3 h-3 mr-1" />
                Total Shift: 9 Hours
            </div>
        </div>
      </div>

      {/* Favorites / High-Level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.bg}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <span className="text-2xl font-bold text-slate-800">{stat.value}</span>
              </div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Weekly Production & Allocated Hours</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="accounts" name="Accounts Processed" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="hours" name="Hours Worked" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Team Skill Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={skillData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {skillData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4">
            {skillData.map((entry, index) => (
              <div key={index} className="flex items-center text-sm text-slate-600">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index] }}></div>
                {entry.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Presence Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-800">Team Presence</h3>
          <span className="text-sm px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full font-medium">
            {teamMembers.filter(m => m.status === 'online').length} Online
          </span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {teamMembers.map((member, idx) => (
            <div 
              key={idx} 
              className={`flex items-center space-x-3 p-3 rounded-lg border transition-all ${
                member.isCurrentUser 
                  ? 'bg-blue-50 border-blue-200' 
                  : 'bg-slate-50 border-slate-100 hover:border-slate-300'
              }`}
            >
               <div className="relative">
                 <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                    <UserIcon size={16} />
                 </div>
                 <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                   member.status === 'online' 
                    ? 'bg-emerald-500' 
                    : 'bg-slate-400'
                 }`} />
               </div>
               
               <div className="flex flex-col overflow-hidden">
                  <span className={`text-sm truncate ${member.isCurrentUser ? 'text-blue-800 font-bold' : 'text-slate-700 font-medium'}`}>
                      {member.name} {member.isCurrentUser && '(You)'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {member.status === 'online' ? 'Active Now' : 'Offline'}
                  </span>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;