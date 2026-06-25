import React, { useState, useEffect } from 'react';
import { Shield, Users, ScanFace, Clock, CalendarDays, LogOut, UserCheck } from 'lucide-react';

interface HeaderProps {
  currentRole: 'scanner' | 'staff' | 'admin';
  onChangeRole: (role: 'scanner' | 'staff' | 'admin') => void;
  authenticatedUser: { name: string; email: string; role: 'Admin' | 'Staff' } | null;
  onLogout: () => void;
}

export default function Header({ currentRole, onChangeRole, authenticatedUser, onLogout }: HeaderProps) {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      setDate(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="w-full bg-white border-b border-slate-200 text-slate-900 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Branding Title */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm relative overflow-hidden">
            <ScanFace className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight font-display text-slate-900">
              AuraFace Pro
            </h1>
            <p className="text-xs text-slate-500 font-mono">College Attendance Engine</p>
          </div>
        </div>

        {/* Live Clock / Date Stats */}
        <div className="hidden md:flex items-center space-x-6 text-slate-600 pr-4 border-r border-slate-200">
          <div className="flex items-center space-x-2 text-xs font-mono">
            <CalendarDays className="h-4 w-4 text-indigo-600" />
            <span>{date}</span>
          </div>
          <div className="flex items-center space-x-2 text-xs font-mono pt-0.5 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
            <Clock className="h-4 w-4 text-indigo-600 animate-pulse" />
            <span className="text-indigo-600 tracking-wider font-semibold">{time}</span>
          </div>
        </div>

        {/* Dynamic Role Switcher & Auth status */}
        <div className="flex items-center space-x-3">
          
          {/* Authenticated User Badge if logged in */}
          {authenticatedUser && (
            <div className="hidden lg:flex items-center space-x-2 border-r border-slate-250 pr-3.5 mr-1 text-xs">
              <div className="h-7 w-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 shrink-0">
                <UserCheck className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800 leading-tight text-[11px]">{authenticatedUser.name}</p>
                <p className="text-[9px] font-mono font-bold leading-tight uppercase tracking-wider text-indigo-600">
                  {authenticatedUser.role === 'Admin' ? '🔴 system admin' : '🟢 college staff'}
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="ml-2 px-2 py-1 bg-red-50 hover:bg-red-100 text-red-650 rounded-md border border-red-200 text-[9px] font-mono font-black tracking-widest uppercase transition-all flex items-center gap-1 select-none cursor-pointer"
                title="Log out of secure session / விலகு"
              >
                <LogOut className="h-2.5 w-2.5 shrink-0" />
                <span>Exit</span>
              </button>
            </div>
          )}

          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
            <button
              id="role-btn-scanner"
              onClick={() => onChangeRole('scanner')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                currentRole === 'scanner'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ScanFace className="h-3.5 w-3.5" />
              <span>Attendance Terminal</span>
            </button>
            
            <button
              id="role-btn-staff"
              onClick={() => onChangeRole('staff')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                currentRole === 'staff'
                  ? 'bg-indigo-650 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Staff Portal</span>
            </button>
            
            <button
              id="role-btn-admin"
              onClick={() => onChangeRole('admin')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                currentRole === 'admin'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
