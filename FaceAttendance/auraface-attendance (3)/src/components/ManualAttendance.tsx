import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Check, 
  X, 
  Search, 
  Filter, 
  UserCheck, 
  UserX, 
  Sparkles,
  Award,
  ChevronRight,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { Student } from '../types';
import { DEPARTMENTS, SECTIONS } from '../data';

interface ManualAttendanceProps {
  students: Student[];
  onMarkAttendance: (studentId: string, status: 'present' | 'absent', method: 'face' | 'manual') => void;
  selectedDate: string;
}

export default function ManualAttendance({ students, onMarkAttendance, selectedDate }: ManualAttendanceProps) {
  const [selectedDept, setSelectedDept] = useState<string>('CSE');
  const [selectedSec, setSelectedSec] = useState<string>('A');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Audio feedback for manual click keys
  const playClickSound = (isPresent: boolean) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isPresent ? 800 : 350, audioCtx.currentTime); // High pitch for present, lower for absent
      
      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.log('Audio contextual failure');
    }
  };

  // Filter students based on Dept, Sec, Search Term
  const filteredStudents = students.filter(student => {
    const matchesDept = selectedDept === 'All' || student.department === selectedDept;
    const matchesSec = selectedSec === 'All' || student.section === selectedSec;
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDept && matchesSec && matchesSearch;
  });

  const handleMark = (studentId: string, status: 'present' | 'absent') => {
    onMarkAttendance(studentId, status, 'manual');
    playClickSound(status === 'present');
  };

  // Stats calculation
  const totalInBatch = filteredStudents.length;
  const markedPresent = filteredStudents.filter(s => s.attendanceHistory[selectedDate] === 'present').length;
  const markedAbsent = filteredStudents.filter(s => s.attendanceHistory[selectedDate] === 'absent').length;
  const unmarked = filteredStudents.filter(s => !s.attendanceHistory[selectedDate] || s.attendanceHistory[selectedDate] === 'not-marked').length;
  const completionPercent = totalInBatch > 0 ? Math.round(((totalInBatch - unmarked) / totalInBatch) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Title Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-3xl">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-indigo-600" />
            Manual Attendance Registry
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Emergency bypass controller • Working Date: <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-bold border border-indigo-100">{selectedDate}</span>
          </p>
        </div>

        {/* Attendance Progression Mini Wheel */}
        <div className="flex items-center space-x-4 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-150">
          <div className="text-left font-mono">
            <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Registry Loaded</span>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-xl font-extrabold text-slate-800">{totalInBatch - unmarked}</span>
              <span className="text-xs text-slate-400">of</span>
              <span className="text-xs font-semibold text-slate-600">{totalInBatch}</span>
              <span className="text-[10px] text-indigo-600 font-semibold ml-2">({completionPercent}%)</span>
            </div>
          </div>
          <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full transition-all" style={{ width: `${completionPercent}%` }}></div>
          </div>
        </div>
      </div>

      {/* FILTER CONTROLS BAR */}
      <div className="glass-card p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
        
        {/* Department select */}
        <div className="w-full md:w-auto flex items-center space-x-2">
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Filter className="h-3.5 w-3.5 text-indigo-600" /> Dept:
          </span>
          <select
            id="manual-dept-select"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full md:w-auto bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
          >
            {DEPARTMENTS.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Section Select */}
        <div className="w-full md:w-auto flex items-center space-x-2">
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">Section:</span>
          <select
            id="manual-section-select"
            value={selectedSec}
            onChange={(e) => setSelectedSec(e.target.value)}
            className="w-full md:w-auto bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
          >
            <option value="All">All Sections</option>
            {SECTIONS.map(sec => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>

        {/* Student Finder Search Input */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="manual-search-input"
            type="text"
            placeholder="Search student Name or Roll No..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
          />
        </div>

        {/* Batch marking statistics panel */}
        <div className="flex gap-4 border-l border-slate-200 px-4 py-1 self-stretch items-center text-xs font-mono">
          <div className="flex items-center space-x-1">
            <span className="h-2 w-2 rounded-full bg-emerald-550"></span>
            <span className="text-slate-500">P:</span>
            <span className="font-bold text-slate-700">{markedPresent}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="h-2 w-2 rounded-full bg-rose-550"></span>
            <span className="text-slate-500">A:</span>
            <span className="font-bold text-slate-700">{markedAbsent}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="h-2 w-2 rounded-full bg-slate-400"></span>
            <span className="text-slate-500">Open:</span>
            <span className="font-bold text-slate-500">{unmarked}</span>
          </div>
        </div>
      </div>

      {/* STUDENT REGISTRY RENDER GRID/LIST */}
      {filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStudents.map((stud) => {
            const historyValue = stud.attendanceHistory[selectedDate];
            const isPresent = historyValue === 'present';
            const isAbsent = historyValue === 'absent';
            const isUnmarked = !historyValue || historyValue === 'not-marked';

            return (
              <div 
                key={stud.id}
                className={`p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between shadow-sm ${
                  isPresent 
                    ? 'bg-emerald-500/5 border-emerald-500/20 shadow-inner' 
                    : isAbsent 
                      ? 'bg-rose-500/5 border-rose-500/20 shadow-inner' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Photo and student roll parameters */}
                <div className="flex items-center space-x-4">
                  <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    <img 
                      src={stud.photoUrl} 
                      alt={stud.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Visual tiny corner indicators of status */}
                    {isPresent && (
                      <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
                        <Check className="h-5 w-5 text-emerald-600" />
                      </div>
                    )}
                    {isAbsent && (
                      <div className="absolute inset-0 bg-rose-500/10 flex items-center justify-center">
                        <X className="h-5 w-5 text-rose-600" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 tracking-tight">{stud.name}</h3>
                    <div className="flex items-center space-x-1.5 mt-0.5 text-xs text-slate-500 font-mono">
                      <span className="text-slate-700 font-semibold">{stud.rollNo}</span>
                      <span>•</span>
                      <span>{stud.department}-{stud.section}</span>
                    </div>
                  </div>
                </div>

                {/* DUAL MANUAL ATTENDANCE PRESENT / ABSENT CLICKERS */}
                <div className="flex items-center space-x-2">
                  <motion.button
                    id={`manual-present-${stud.id}`}
                    onClick={() => handleMark(stud.id, 'present')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 450, damping: 15 }}
                    className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide cursor-pointer select-none transition-colors ${
                      isPresent 
                        ? 'bg-emerald-600 text-white font-extrabold shadow-sm' 
                        : 'bg-white text-slate-600 border border-slate-200 hover:text-emerald-600 hover:border-emerald-350'
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Present</span>
                  </motion.button>

                  <motion.button
                    id={`manual-absent-${stud.id}`}
                    onClick={() => handleMark(stud.id, 'absent')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 450, damping: 15 }}
                    className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide cursor-pointer select-none transition-colors ${
                      isAbsent 
                        ? 'bg-rose-600 text-white font-extrabold shadow-sm' 
                        : 'bg-white text-slate-600 border border-slate-200 hover:text-rose-600 hover:border-rose-350'
                    }`}
                  >
                    <UserX className="h-3.5 w-3.5" />
                    <span>Absent</span>
                  </motion.button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-12 text-center rounded-3xl text-slate-450">
          <Search className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-700 font-medium">No students match your query filters.</p>
          <p className="text-xs text-slate-450 mt-1">Try changing the Department dropdown or resetting search term.</p>
        </div>
      )}

      {/* QUICK WORKFLOW HELPER DIALOG */}
      <div className="text-xs text-slate-500 flex items-center justify-center gap-1.5 font-mono">
        <Award className="h-4 w-4 text-slate-400" /> All manual changes save instantly to the local master database registry sheet.
      </div>
    </div>
  );
}
