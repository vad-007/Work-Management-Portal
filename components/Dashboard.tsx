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
import { ShieldCheck, Trophy, AlertCircle, FileStack, User as UserIcon, Timer, Briefcase, Info, Clock, LogOut } from 'lucide-react';
import { User, UserStatus, STATUS_CONFIG } from '../types';

interface DashboardProps {
  currentUser: User;
  currentStatus: UserStatus;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser, currentStatus, onLogout }) => {
  // State for Live Shift Tracker
  // Initializing at 5 hours (18000s) to demonstrate the alignment with the planned break
  const [timeLog, setTimeLog] = useState<Record<UserStatus, number>>({
    [UserStatus.REGULAR]: 18000, 
    [UserStatus.LUNCH]: 0,
    [UserStatus.MEETING]: 0,
    [UserStatus.TRAINING]: 0,
    [UserStatus.COMFORT_BREAK]: 0
  });

  // Constants for Shift Logic
  const TOTAL_SHIFT_HOURS = 9;
  const TOTAL_SHIFT_SECONDS = TOTAL_SHIFT_HOURS * 3600; // 9 hours
  
  // Planned Schedule Constants
  const PLANNED_BREAK_START = 5 * 3600; // Break starts after 5 hours
  const PLANNED_BREAK_DURATION = 45 * 60; // 45 minutes
  const PLANNED_BREAK_END = PLANNED_BREAK_START + PLANNED_BREAK_DURATION;

  // Timer Logic: Increment the counter for the CURRENT status
  useEffect(() => {
    const interval = setInterval(() => {
      // Calculate total time logged so far
      const totalLogged = (Object.values(timeLog) as number[]).reduce((acc: number, curr: number) => acc + curr, 0);
      
      // Stop if shift is over (optional constraint)
      if (totalLogged >= TOTAL_SHIFT_SECONDS) return;

      setTimeLog(prev => ({
        ...prev,
        [currentStatus]: prev[currentStatus] + 1
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [currentStatus, timeLog]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalLoggedSeconds = (Object.values(timeLog) as number[]).reduce((a: number, b: number) => a + b, 0);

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
    { name: currentUser.name, status: currentStatus, isCurrentUser: true },
    { name: 'Sarah Jenkins', status: UserStatus.REGULAR },
    { name: 'Mike Ross', status: UserStatus.REGULAR },
    { name: 'Rachel Zane', status: null }, // Offline
    { name: 'Harvey Specter', status: UserStatus.REGULAR },
    { name: 'Donna Paulsen', status: UserStatus.MEETING },
    { name: 'Louis Litt', status: UserStatus.LUNCH },
    { name: 'Jessica Pearson', status: UserStatus.REGULAR },
    { name: 'Katrina Bennett', status: null },
    { name: 'Alex Williams', status: UserStatus.TRAINING },
    { name: 'Samantha Wheeler', status: UserStatus.REGULAR },
    { name: 'Robert Zane', status: null },
    { name: 'Daniel Hardman', status: null },
    { name: 'Harold Gunderson', status: UserStatus.COMFORT_BREAK },
    { name: 'Jenny Griffith', status: UserStatus.REGULAR },
  ];

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Team Dashboard</h2>
          <div className="text-sm text-slate-400 mt-1 flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1.5" />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white p-2 pl-4 rounded-xl shadow-sm border border-slate-100">
             <div className="flex flex-col items-end mr-2">
                <span className="text-sm font-bold text-slate-700">{currentUser.name}</span>
                <span className="text-xs text-slate-400">{currentUser.id} • {currentUser.role}</span>
             </div>
             <div className="h-8 w-px bg-slate-200 mx-1"></div>
             <button 
                onClick={onLogout}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all group"
                title="Sign out of Portal"
             >
                <LogOut className="w-4 h-4 group-hover:stroke-red-600" />
                <span className="hidden sm:inline">Logout</span>
             </button>
        </div>
      </div>

      {/* Live Shift Tracker */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8 relative overflow-hidden">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                <Timer className={`w-5 h-5 mr-2 ${STATUS_CONFIG[currentStatus].type === 'Available' ? 'text-indigo-500' : 'text-amber-500'}`} />
                {STATUS_CONFIG[currentStatus].type === 'Available' ? 'Live Shift Progress' : `Status: ${STATUS_CONFIG[currentStatus].label}`}
            </h3>
            <div className="flex items-center space-x-6">
                 {currentStatus !== UserStatus.REGULAR && (
                   <div className="text-right animate-pulse">
                      <p className="text-xs text-amber-500 font-bold uppercase tracking-wider">{STATUS_CONFIG[currentStatus].label} Timer</p>
                      <p className="text-xl font-mono font-bold text-amber-600">{formatTime(timeLog[currentStatus] as number)}</p>
                   </div>
                 )}
                 <div className="text-right">
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Shift Time</p>
                    <p className="text-2xl font-mono font-bold text-slate-800">{formatTime(totalLoggedSeconds)}</p>
                 </div>
            </div>
        </div>

        {/* TIMELINE CONTAINER */}
        <div className="space-y-2">
            
            {/* 1. PLANNED SCHEDULE BAR */}
            <div className="relative h-6 bg-slate-100 rounded overflow-hidden flex w-full">
                {/* 0h - 5h: Regular Work */}
                <div 
                    className="h-full bg-slate-300 flex items-center justify-center border-r border-white/50" 
                    style={{ width: `${(PLANNED_BREAK_START / TOTAL_SHIFT_SECONDS) * 100}%` }}
                >
                    <span className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider">Session 1 (5h)</span>
                </div>
                
                {/* 5h - 5h45m: Scheduled Break */}
                <div 
                    className="h-full bg-[repeating-linear-gradient(45deg,_#fcd34d,_#fcd34d_10px,_#fbbf24_10px,_#fbbf24_20px)] flex items-center justify-center border-r border-white/50 relative group"
                    style={{ width: `${(PLANNED_BREAK_DURATION / TOTAL_SHIFT_SECONDS) * 100}%` }}
                >
                     <span className="text-[9px] text-amber-900 font-bold uppercase tracking-tighter">Break</span>
                     {/* Tooltip for Break */}
                     <div className="absolute bottom-full mb-1 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        Scheduled Break (45m)
                     </div>
                </div>

                {/* 5h45m - 9h: Regular Work */}
                <div 
                    className="h-full bg-slate-300 flex items-center justify-center" 
                    style={{ width: `${((TOTAL_SHIFT_SECONDS - PLANNED_BREAK_END) / TOTAL_SHIFT_SECONDS) * 100}%` }}
                >
                    <span className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider">Session 2</span>
                </div>

                {/* Planned Label */}
                <div className="absolute left-2 top-0 bottom-0 flex items-center">
                    <span className="text-[10px] font-bold text-slate-500 bg-white/50 px-1 rounded">PLANNED</span>
                </div>
            </div>

            {/* 2. ACTUAL PROGRESS BAR */}
            <div className="relative h-10 bg-slate-100 rounded-lg overflow-hidden flex items-center shadow-inner w-full">
                {/* Stacked Bars - Render order: Regular first, then others */}
                <div className="h-full flex w-full">
                    {Object.values(UserStatus).map((status) => {
                        const seconds = timeLog[status] as number;
                        const widthPercent = (seconds / TOTAL_SHIFT_SECONDS) * 100;
                        if (widthPercent <= 0) return null;

                        return (
                            <div 
                            key={status}
                            className={`h-full relative transition-all duration-1000 ease-linear ${STATUS_CONFIG[status].barColor}`}
                            style={{ width: `${widthPercent}%` }}
                            title={`${STATUS_CONFIG[status].label}: ${formatTime(seconds)}`}
                            >
                            {/* Add subtle striping or effect for current active status */}
                            {currentStatus === status && (
                                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                            )}
                            </div>
                        );
                    })}
                </div>
                 {/* Actual Label */}
                 <div className="absolute left-2 top-0 bottom-0 flex items-center pointer-events-none">
                    <span className="text-[10px] font-bold text-slate-600 bg-white/50 px-1 rounded">ACTUAL</span>
                </div>
            </div>

            {/* Scale Markers */}
            <div className="flex justify-between text-[10px] text-slate-400 font-medium px-1">
                <span>Start</span>
                <span style={{ marginLeft: '-8%' }}>5h (Break Start)</span>
                <span>9h (End)</span>
            </div>
        </div>


        <div className="flex flex-wrap gap-4 mt-6 justify-between items-center text-xs text-slate-500 font-medium border-t border-slate-100 pt-4">
            <div className="flex gap-4 flex-wrap">
                {Object.values(UserStatus).map((status) => (
                    <div key={status} className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-2 ${STATUS_CONFIG[status].barColor.replace('bg-gradient-to-r from-blue-500 via-indigo-500 to-indigo-600', 'bg-indigo-500')}`}></div>
                        {STATUS_CONFIG[status].label} ({Math.floor((timeLog[status] as number) / 60)}m)
                    </div>
                ))}
            </div>
             <div className="flex items-center text-slate-400">
                <Briefcase className="w-3 h-3 mr-1" />
                Shift Goal: 9 Hours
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
          <div className="flex gap-2">
             <span className="text-sm px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full font-medium flex items-center">
                <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
               {teamMembers.filter(m => m.status === UserStatus.REGULAR).length} Working
             </span>
             <span className="text-sm px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-medium flex items-center">
               <Info className="w-3 h-3 mr-1" />
               {teamMembers.filter(m => m.status && m.status !== UserStatus.REGULAR).length} Away/Busy
             </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {teamMembers.map((member, idx) => {
            const isOffline = !member.status;
            // Safe access to config
            const config = member.status ? STATUS_CONFIG[member.status] : null;
            
            // Extract a solid color class from the barColor (approximate)
            let indicatorClass = 'bg-slate-400';
            if (!isOffline && config) {
                if (config.barColor.includes('bg-gradient')) indicatorClass = 'bg-indigo-500';
                else indicatorClass = config.barColor;
            }

            return (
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
                   <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${indicatorClass}`} />
                 </div>
                 
                 <div className="flex flex-col overflow-hidden">
                    <span className={`text-sm truncate ${member.isCurrentUser ? 'text-blue-800 font-bold' : 'text-slate-700 font-medium'}`}>
                        {member.name} {member.isCurrentUser && '(You)'}
                    </span>
                    <span className="text-xs text-slate-400 capitalize truncate">
                      {isOffline ? 'Offline' : config?.label}
                    </span>
                 </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;