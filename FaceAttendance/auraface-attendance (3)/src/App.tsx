import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import AttendanceScanner from './components/AttendanceScanner';
import ManualAttendance from './components/ManualAttendance';
import StudentProfiles from './components/StudentProfiles';
import ReportsPanel from './components/ReportsPanel';
import AdminPortal from './components/AdminPortal';
import LoginPortal from './components/LoginPortal';
import MySQLWorkbench from './components/MySQLWorkbench';
import { INITIAL_STUDENTS, INITIAL_STAFF } from './data';
import { Student, Staff } from './types';
import { 
  Users, 
  FileSpreadsheet, 
  Sliders, 
  ShieldAlert, 
  RefreshCw, 
  HelpCircle,
  FolderLock,
  Lock,
  Settings,
  Shield,
  Layers,
  FileCheck,
  Database
} from 'lucide-react';

export default function App() {
  // Current primary role: 'scanner' (Terminal), 'staff' (Professor Hub), 'admin' (Admin Command desk)
  const [currentRole, setCurrentRole] = useState<'scanner' | 'staff' | 'admin'>('scanner');

  // Secondary sub-tab for Staff Portal
  const [staffSubTab, setStaffSubTab] = useState<'manual' | 'profiles' | 'reports' | 'enrollment' | 'database'>('profiles');

  // Session handling state
  const [authenticatedUser, setAuthenticatedUser] = useState<{ name: string; email: string; role: 'Admin' | 'Staff' } | null>(() => {
    try {
      const saved = localStorage.getItem('auraface_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Persist session
  useEffect(() => {
    if (authenticatedUser) {
      localStorage.setItem('auraface_session', JSON.stringify(authenticatedUser));
    } else {
      localStorage.removeItem('auraface_session');
    }
  }, [authenticatedUser]);

  const handleLogout = () => {
    setAuthenticatedUser(null);
    setCurrentRole('scanner');
  };

  // Load students from LocalStorage or Fallback defaults
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem('auraface_students_db');
      return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  // Load staff from LocalStorage or Fallback defaults
  const [staffList, setStaffList] = useState<Staff[]>(() => {
    try {
      const saved = localStorage.getItem('auraface_staff_db');
      return saved ? JSON.parse(saved) : INITIAL_STAFF;
    } catch {
      return INITIAL_STAFF;
    }
  });

  // Selected evaluation date (defaults to Today)
  const [selectedDate, setSelectedDate] = useState<string>('2026-05-27');

  // Load hourly registers from LocalStorage or Fallback defaults
  const [hourlyLogs, setHourlyLogs] = useState<Array<{
    id: string;
    studentId: string;
    studentName: string;
    rollNo: string;
    date: string;
    hour: string;
    markedBy: string;
    method: 'face' | 'manual';
    status: 'present' | 'absent';
    matchConfidence?: string;
  }>>(() => {
    try {
      const saved = localStorage.getItem('auraface_hourly_logs');
      if (saved) return JSON.parse(saved);
      
      // Default sample database registers for stunning immediate presentation
      return [
        { id: 'hlog-1', studentId: 'stud-1', studentName: 'Aadhavan Senthil', rollNo: '22CS001', date: '2026-05-27', hour: 'Hour 1', markedBy: 'Prof. Lakshmi Priya', method: 'face', status: 'present', matchConfidence: '99.4%' },
        { id: 'hlog-2', studentId: 'stud-2', studentName: 'Janani Ramesh', rollNo: '22CS014', date: '2026-05-27', hour: 'Hour 1', markedBy: 'Prof. Lakshmi Priya', method: 'face', status: 'present', matchConfidence: '98.9%' },
        { id: 'hlog-3', studentId: 'stud-3', studentName: 'Keerthana Vijay', rollNo: '22CS028', date: '2026-05-27', hour: 'Hour 1', markedBy: 'Prof. Lakshmi Priya', method: 'manual', status: 'absent' },
        { id: 'hlog-4', studentId: 'stud-4', studentName: 'Mithun Kumar', rollNo: '22EC012', date: '2026-05-27', hour: 'Hour 2', markedBy: 'Prof. Rajesh Kumar', method: 'face', status: 'present', matchConfidence: '99.2%' },
        { id: 'hlog-5', studentId: 'stud-5', studentName: 'Preethi Sridhar', rollNo: '22IT045', date: '2026-05-27', hour: 'Hour 2', markedBy: 'Prof. Rajesh Kumar', method: 'face', status: 'present', matchConfidence: '97.5%' }
      ];
    } catch {
      return [];
    }
  });

  // Sync state to local storage when changed
  useEffect(() => {
    localStorage.setItem('auraface_students_db', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('auraface_staff_db', JSON.stringify(staffList));
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem('auraface_hourly_logs', JSON.stringify(hourlyLogs));
  }, [hourlyLogs]);

  // Unified Handler: Mark Attendance (Biometrics or Manual)
  const handleMarkAttendance = (
    studentId: string, 
    status: 'present' | 'absent', 
    method: 'face' | 'manual',
    hourSelected?: string,
    markedByStaff?: string,
    confidence?: string
  ) => {
    setStudents(prev => {
      return prev.map(student => {
        if (student.id === studentId) {
          return {
            ...student,
            attendanceHistory: {
              ...student.attendanceHistory,
              [selectedDate]: status
            }
          };
        }
        return student;
      });
    });

    // Create a fine audit register entry
    const studentInfo = students.find(s => s.id === studentId);
    if (studentInfo) {
      const newEntry = {
        id: `hlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        studentId: studentId,
        studentName: studentInfo.name,
        rollNo: studentInfo.rollNo,
        date: selectedDate,
        hour: hourSelected || 'Hour 1',
        markedBy: markedByStaff || 'Prof. Lakshmi Priya',
        method: method,
        status: status,
        matchConfidence: confidence || (status === 'present' ? '98.2%' : '-')
      };
      setHourlyLogs(prev => [newEntry, ...prev]);
    }
  };

  // Administration student handlers
  const handleAddStudent = (newStudent: Student) => {
    setStudents(prev => [...prev, newStudent]);
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleRemoveStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
  };

  // Administration faculty handlers
  const handleAddStaff = (newStaff: Staff) => {
    setStaffList(prev => [...prev, newStaff]);
  };

  const handleRemoveStaff = (staffId: string) => {
    setStaffList(prev => prev.filter(s => s.id !== staffId));
  };

  // Reset entire local storage registry back to defaults for clean client testing replay
  const handleFlushReset = () => {
    if (window.confirm('Reset all directories back to original college defaults? This wipes customized changes.')) {
      localStorage.removeItem('auraface_students_db');
      localStorage.removeItem('auraface_staff_db');
      setStudents(INITIAL_STUDENTS);
      setStaffList(INITIAL_STAFF);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-indigo-50/40 to-violet-50/30 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
      
      {/* Subtle light background ambient detailing */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-200/30 rounded-full filter blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-12 right-1/4 w-[600px] h-[600px] bg-violet-200/25 rounded-full filter blur-[150px] pointer-events-none"></div>

      {/* Main Orchestrator Header Navigation */}
      <Header 
        currentRole={currentRole} 
        onChangeRole={(role) => setCurrentRole(role)} 
        authenticatedUser={authenticatedUser}
        onLogout={handleLogout}
      />

      {/* Primary Routing Core Content container */}
      <main className="flex-1 w-full max-w-7xl mx-auto py-6 relative z-10">
        
        {/* VIEW 1: ATTENDANCE TERMINAL (CCTV Biometric Scan scanner) */}
        {currentRole === 'scanner' && (
          <div className="space-y-4">
            <AttendanceScanner 
              students={students} 
              staffList={staffList}
              onMarkAttendance={handleMarkAttendance} 
              onGoToManual={() => {
                setCurrentRole('staff');
                setStaffSubTab('manual');
              }}
            />
          </div>
        )}

        {/* VIEW 2: STAFF DEPARTMENT CONTROL PORTAL - GATED SECURELY */}
        {currentRole === 'staff' && (
          (() => {
            const hasAccess = authenticatedUser && (authenticatedUser.role === 'Staff' || authenticatedUser.role === 'Admin');
            if (!hasAccess) {
              return (
                <LoginPortal 
                  targetRole="staff"
                  staffList={staffList}
                  onLoginSuccess={(user) => setAuthenticatedUser(user)}
                  onCancel={() => setCurrentRole('scanner')}
                />
              );
            }
            return (
              <div className="space-y-6">
                
                {/* Visual Secondary Tabs Menu for Staff controls (Students Side Access as requested) */}
                <div className="px-4 sm:px-6 lg:px-8">
                  <div className="bg-white border border-slate-200 p-1.5 rounded-2xl flex flex-wrap gap-1 md:gap-1.5 justify-center sm:justify-start shadow-sm">
                    
                    {/* Profile card folders list Tab */}
                    <button
                      id="tab-btn-profiles"
                      onClick={() => setStaffSubTab('profiles')}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                        staffSubTab === 'profiles'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Users className="h-4 w-4" />
                      <span>Student Profiles</span>
                    </button>

                    {/* Manual attendance marking registers Tab */}
                    <button
                      id="tab-btn-manual"
                      onClick={() => setStaffSubTab('manual')}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                        staffSubTab === 'manual'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <FileCheck className="h-4 w-4" />
                      <span>Manual Register</span>
                    </button>

                    {/* Analytics reports list Tab */}
                    <button
                      id="tab-btn-reports"
                      onClick={() => setStaffSubTab('reports')}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                        staffSubTab === 'reports'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>Reports Index</span>
                    </button>

                    {/* Admission add/remove control Tab */}
                    <button
                      id="tab-btn-enrollment"
                      onClick={() => setStaffSubTab('enrollment')}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                        staffSubTab === 'enrollment'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Settings className="h-4 w-4" />
                      <span>Add / Remove Roll</span>
                    </button>

                    {/* Visual Real SQL Database Console */}
                    <button
                      id="tab-btn-database"
                      onClick={() => setStaffSubTab('database')}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                        staffSubTab === 'database'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Database className="h-4 w-4" />
                      <span>MySQL Workbench</span>
                    </button>
                  </div>
                </div>

                {/* Dynamic rendering corresponding sub-panels */}
                {staffSubTab === 'profiles' && (
                  <StudentProfiles 
                    students={students} 
                    selectedDate={selectedDate} 
                    onUpdateStudent={handleUpdateStudent}
                  />
                )}

                {staffSubTab === 'manual' && (
                  <ManualAttendance 
                    students={students} 
                    onMarkAttendance={handleMarkAttendance} 
                    selectedDate={selectedDate} 
                  />
                )}

                {staffSubTab === 'reports' && (
                  <ReportsPanel students={students} />
                )}

                {staffSubTab === 'enrollment' && (
                  <AdminPortal 
                    currentRole="staff" 
                    students={students}
                    staffList={staffList}
                    onAddStudent={handleAddStudent}
                    onRemoveStudent={handleRemoveStudent}
                    onAddStaff={handleAddStaff}
                    onRemoveStaff={handleRemoveStaff}
                  />
                )}

                {staffSubTab === 'database' && (
                  <div className="px-4 sm:px-6 lg:px-8">
                    <MySQLWorkbench 
                      students={students} 
                      staffList={staffList} 
                      hourlyLogs={hourlyLogs}
                    />
                  </div>
                )}
              </div>
            );
          })()
        )}

        {/* VIEW 3: SUPER ADMIN CONSOLE - GATED SECURELY FOR DEVELOPERS/OFFICERS */}
        {currentRole === 'admin' && (
          (() => {
            const hasAccess = authenticatedUser && authenticatedUser.role === 'Admin';
            if (!hasAccess) {
              return (
                <LoginPortal 
                  targetRole="admin"
                  staffList={staffList}
                  onLoginSuccess={(user) => setAuthenticatedUser(user)}
                  onCancel={() => setCurrentRole('scanner')}
                />
              );
            }
            return (
              <div className="space-y-4">
                <AdminPortal 
                  currentRole="admin" 
                  students={students}
                  staffList={staffList}
                  onAddStudent={handleAddStudent}
                  onRemoveStudent={handleRemoveStudent}
                  onAddStaff={handleAddStaff}
                  onRemoveStaff={handleRemoveStaff}
                />
              </div>
            );
          })()
        )}
      </main>

      {/* Bottom Footer block containing project parameters and database flush reset action */}
      <footer className="w-full bg-white border-t border-slate-200 text-slate-500 py-6 mt-12 font-sans text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="text-slate-700 font-semibold uppercase tracking-wider">AuraFace Pro Server Suite v3.8.1</p>
            <p className="mt-1 text-slate-400 font-sans text-[11px]">Compatible with local React web runtimes, Node.js environment compilers, and print rendering sheets.</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              id="master-flush-reset-btn"
              onClick={handleFlushReset}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors border border-rose-200 font-bold"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset College Databases</span>
            </button>
            <span className="text-slate-300">|</span>
            <span>Local Node Engine Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
