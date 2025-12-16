import React from 'react';
import { ViewState, User, UserStatus } from '../types';
import { 
  LayoutDashboard, 
  FileText, 
  Search, 
  CalendarClock, 
  LogOut,
  Users,
  Activity
} from 'lucide-react';

interface SidebarProps {
  currentUser: User;
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  onLogout: () => void;
  activeUserCount: number;
  currentStatus: UserStatus;
  onStatusChange: (status: UserStatus) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentUser, 
  currentView, 
  onChangeView, 
  onLogout,
  activeUserCount,
  currentStatus,
  onStatusChange
}) => {
  
  const navItems = [
    { view: ViewState.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { view: ViewState.REPORTING, label: 'Reporting', icon: FileText },
    { view: ViewState.CASE_ENQUIRY, label: 'Case Enquiry', icon: Search },
    { view: ViewState.ATTENDANCE, label: 'Attendance', icon: CalendarClock },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-100 flex flex-col h-full shadow-xl">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
          Nexus Portal
        </h1>
        <p className="text-xs text-slate-400 mt-1">Work Management System</p>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => onChangeView(item.view)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 bg-slate-800/50 border-t border-slate-700">
        {/* Status Dropdown */}
        <div className="mb-4">
            <label className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1 block">
                Current Status
            </label>
            <div className="relative">
                <select
                    value={currentStatus}
                    onChange={(e) => onStatusChange(e.target.value as UserStatus)}
                    className="w-full appearance-none bg-slate-700 text-white border border-slate-600 rounded-lg py-2 pl-9 pr-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium shadow-inner cursor-pointer"
                >
                    <optgroup label="Top Available" className="bg-slate-800 text-slate-300">
                        <option value={UserStatus.REGULAR} className="text-white">Regular</option>
                    </optgroup>
                    <optgroup label="Top Unavailable" className="bg-slate-800 text-slate-300">
                        <option value={UserStatus.COMFORT_BREAK}>Comfort Break</option>
                        <option value={UserStatus.MEETING}>Meeting</option>
                        <option value={UserStatus.LUNCH}>Lunch</option>
                        <option value={UserStatus.TRAINING}>Training</option>
                    </optgroup>
                </select>
                <Activity className={`absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 ${currentStatus === UserStatus.REGULAR ? 'text-emerald-400' : 'text-amber-400'}`} />
            </div>
        </div>

        <div className="flex items-center space-x-2 mb-4 text-emerald-400">
            <Users size={16} />
            <span className="text-xs font-semibold">{activeUserCount} Active Users</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white">{currentUser.name}</span>
            <span className="text-xs text-slate-400">{currentUser.id}</span>
          </div>
          <button 
            onClick={onLogout}
            className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;