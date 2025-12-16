import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ReportingModule from './components/ReportingModule';
import CaseEnquiry from './components/CaseEnquiry';
import AttendancePlanner from './components/AttendancePlanner';
import Login from './components/Login';
import { ViewState, User } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [activeUserCount, setActiveUserCount] = useState<number>(25);

  // Simulate fluctuating active user count for "Real-time" effect
  useEffect(() => {
    if (!currentUser) return;
    
    const interval = setInterval(() => {
      // Randomly fluctuate between 18 and 25 users
      setActiveUserCount(Math.floor(Math.random() * (25 - 18 + 1) + 18));
    }, 5000);

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogin = (userId: string) => {
    // In a real app, we would validate against the Google Sheet here
    setCurrentUser({
      id: userId,
      name: `Employee ${userId.slice(-3)}`, // Mock name based on ID
      role: 'Associate',
      isOnline: true
    });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(ViewState.DASHBOARD);
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard currentUser={currentUser!} />;
      case ViewState.REPORTING:
        return <ReportingModule />;
      case ViewState.CASE_ENQUIRY:
        return <CaseEnquiry />;
      case ViewState.ATTENDANCE:
        return <AttendancePlanner />;
      default:
        return <Dashboard currentUser={currentUser!} />;
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar 
        currentUser={currentUser} 
        currentView={currentView}
        onChangeView={setCurrentView}
        onLogout={handleLogout}
        activeUserCount={activeUserCount}
      />
      
      <main className="flex-1 h-full overflow-hidden relative">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;