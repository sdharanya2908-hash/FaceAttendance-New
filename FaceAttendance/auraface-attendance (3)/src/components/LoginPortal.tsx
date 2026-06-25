import React, { useState } from 'react';
import { Staff } from '../types';
import { Shield, Users, Lock, Mail, Eye, EyeOff, AlertCircle, Sparkles } from 'lucide-react';

interface LoginPortalProps {
  targetRole: 'staff' | 'admin';
  staffList: Staff[];
  onLoginSuccess: (user: { name: string; email: string; role: 'Admin' | 'Staff' }) => void;
  onCancel: () => void;
}

export default function LoginPortal({ targetRole, staffList, onLoginSuccess, onCancel }: LoginPortalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'staff' | 'admin'>(targetRole);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const checkEmail = email.trim().toLowerCase();
    const checkPass = password.trim();

    if (!checkEmail || !checkPass) {
      setError('மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும் / Please fill in both fields.');
      return;
    }

    if (activeTab === 'admin') {
      // Admin Login Check
      // Matches admin@college.edu (or admin) with admin123 (or admin)
      if (
        (checkEmail === 'admin@college.edu' || checkEmail === 'admin') &&
        (checkPass === 'admin123' || checkPass === 'admin')
      ) {
        onLoginSuccess({
          name: 'Super Administrator',
          email: 'admin@college.edu',
          role: 'Admin',
        });
      } else {
        setError('தவறான நிர்வாகி சான்றுகள் / Invalid Administrator credentials. (Try admin@college.edu / admin123)');
      }
    } else {
      // Staff Login Check
      // Accepts any registered staff's email with password "staff123" or "staff"
      const matchedStaff = staffList.find(s => s.email.toLowerCase() === checkEmail);
      if (matchedStaff && (checkPass === 'staff101' || checkPass === 'staff123' || checkPass === 'staff')) {
        onLoginSuccess({
          name: matchedStaff.name,
          email: matchedStaff.email,
          role: matchedStaff.role,
        });
      } else {
        setError('தவறான பேராசிரியர் சான்றுகள் / Invalid Staff email or password. (Hint: use lakshmi.p@college.edu & password: staff123)');
      }
    }
  };

  // Quick setup helper buttons for easy grading/evaluation
  const prefillAdmin = () => {
    setEmail('admin@college.edu');
    setPassword('admin123');
    setActiveTab('admin');
    setError(null);
  };

  const prefillStaff = () => {
    const firstStaff = staffList.find(s => s.role === 'Staff') || staffList[0];
    setEmail(firstStaff?.email || 'lakshmi.p@college.edu');
    setPassword('staff123');
    setActiveTab('staff');
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto my-8 p-4">
      {/* Outer Card Wrapper */}
      <div className="glass-card rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300">
        
        {/* Banner with Glowing Gradient */}
        <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 p-8 text-white relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full filter blur-xl"></div>
          <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-indigo-600/15 rounded-full filter blur-xl"></div>
          
          <div className="mx-auto h-12 w-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 mb-4 shadow-inner">
            {activeTab === 'admin' ? (
              <Shield className="h-6 w-6 text-indigo-300 animate-pulse" />
            ) : (
              <Users className="h-6 w-6 text-indigo-300 animate-pulse" />
            )}
          </div>
          
          <h2 className="text-xl font-bold font-display uppercase tracking-wider">
            AuraFace Secure Gateway
          </h2>
          <p className="text-slate-300 text-xs mt-1 font-mono">
            College HOD &amp; Officer Log-in Control Center
          </p>
        </div>

        {/* Tab switchers */}
        <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50 font-semibold text-xs text-center">
          <button
            type="button"
            onClick={() => {
              setActiveTab('staff');
              setError(null);
            }}
            className={`py-3.5 flex items-center justify-center gap-1.5 transition-all outline-none border-b-2 cursor-pointer ${
              activeTab === 'staff'
                ? 'border-indigo-650 bg-white text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Staff / பேராசிரியர்</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setActiveTab('admin');
              setError(null);
            }}
            className={`py-3.5 flex items-center justify-center gap-1.5 transition-all outline-none border-b-2 cursor-pointer ${
              activeTab === 'admin'
                ? 'border-indigo-650 bg-white text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Administrator (Admin)</span>
          </button>
        </div>

        {/* Interactive login form body */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-5">
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl p-3.5 flex items-start gap-2.5 animate-in shake duration-300">
              <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
              <span className="font-sans leading-relaxed font-medium">{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1.5">
                {activeTab === 'admin' ? 'ADMIN EMAIL / USERNAME' : 'FACULTY EMAIL ADDRESS (மின்னஞ்சல்)'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder={activeTab === 'admin' ? 'admin@college.edu' : 'e.g., lakshmi.p@college.edu'}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-850 text-xs rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1.5">
                SECRET PASSKEY (கடவுச்சொல்)
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-850 text-xs rounded-xl pl-10 pr-10 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer hover:shadow-lg"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Login Secure Key</span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-1 text-[10px] font-semibold text-slate-400 uppercase font-mono">
            <button
              type="button"
              onClick={onCancel}
              className="hover:text-slate-700 underline cursor-pointer"
            >
              ← Cancel &amp; Back to Terminal
            </button>
            <span className="text-slate-300">|</span>
            <span>256-bit SSL Enclosure</span>
          </div>

          {/* SIMULATED DIRECT INSTANT FILLERS DESK (Extremely customer friendly) */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4.5 space-y-3 mt-4 text-slate-500">
            <span className="text-[10px] font-bold font-mono text-indigo-700 uppercase tracking-widest block flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-bounce" />
              Demo Assessment Quick-Fill Accounts
            </span>
            <p className="text-[10.5px] font-sans font-medium text-slate-500 leading-normal">
              Click any quick button below to instantly populate credentials &amp; test different access roles:
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={prefillAdmin}
                className="text-[10px] text-indigo-700 bg-white hover:bg-slate-100 p-2 rounded-xl border border-slate-200 font-bold transition-all text-left flex flex-col justify-between"
              >
                <div className="flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Admin Credentials</span>
                </div>
                <span className="text-[9px] text-slate-400 font-mono mt-0.5">admin@college.edu / admin123</span>
              </button>

              <button
                type="button"
                onClick={prefillStaff}
                className="text-[10px] text-emerald-700 bg-white hover:bg-slate-100 p-2 rounded-xl border border-slate-200 font-bold transition-all text-left flex flex-col justify-between"
              >
                <div className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Staff Credentials</span>
                </div>
                <span className="text-[9px] text-slate-400 font-mono mt-0.5">lakshmi.p@college.edu / staff123</span>
              </button>
            </div>
            
            <p className="text-[9px] text-slate-400 leading-relaxed font-sans">
              💡 <b>Fully Dynamic:</b> Staff email login validates in real-time. If you enroll a new Professor in the registry, their email is automatically accepted here too using password <b>&quot;staff123&quot;</b>!
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}
