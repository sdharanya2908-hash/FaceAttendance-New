import React, { useState, useEffect } from 'react';
import { Database, Terminal, Play, Table, HelpCircle, HardDrive, RefreshCw, FileCode, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { Student, Staff } from '../types';

interface MySQLWorkbenchProps {
  students: Student[];
  staffList: Staff[];
  hourlyLogs: Array<{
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
  }>;
}

export default function MySQLWorkbench({ students, staffList, hourlyLogs }: MySQLWorkbenchProps) {
  const [query, setQuery] = useState<string>('SELECT * FROM students_roll ORDER BY name ASC;');
  const [executing, setExecuting] = useState<boolean>(false);
  const [activeSchema, setActiveSchema] = useState<string>('aura_college_db');
  const [selectedTable, setSelectedTable] = useState<string>('students_roll');
  const [sqlMessage, setSqlMessage] = useState<string>('Ready to execute query. Rows are dynamically queried in real-time from active live storage state.');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [queryRows, setQueryRows] = useState<any[]>([]);
  const [rowHeaders, setRowHeaders] = useState<string[]>([]);
  const [affectedCount, setAffectedCount] = useState<number>(0);

  // Available interactive simulation preset queries
  const presets = [
    {
      label: 'All Students Roll',
      command: 'SELECT id, name, roll_no, department, section, parent_mobile, status FROM students_roll;',
      table: 'students_roll'
    },
    {
      label: 'Hourly Attendance Logs',
      command: 'SELECT id, student_name, roll_no, date, period_hour, marked_by, status, method FROM attendance_registers ORDER BY date DESC, period_hour ASC;',
      table: 'attendance_registers'
    },
    {
      label: 'Staff Directory privileges',
      command: 'SELECT id, name, email, department, privilege_role FROM faculty_operators;',
      table: 'faculty_operators'
    },
    {
      label: 'Absent students report',
      command: 'SELECT student_name, roll_no, date, period_hour, status FROM attendance_registers WHERE status = \'absent\';',
      table: 'attendance_registers'
    }
  ];

  // Logic to execute and simulate real SQL filtering over active live state!
  const executeQuery = (stmt: string = query) => {
    setExecuting(true);
    setErrorText(null);
    setSqlMessage('');

    setTimeout(() => {
      try {
        const normalized = stmt.trim().toLowerCase();
        
        if (!normalized.startsWith('select')) {
          throw new Error("AuraFace Read-Only Sandbox Error: Only 'SELECT' statements are allowed in this audit Workbench view (DQL mode).");
        }

        let headers: string[] = [];
        let rows: any[] = [];

        // Match student roll queries
        if (normalized.includes('students_roll') || normalized.includes('students')) {
          headers = ['student_id', 'student_name', 'roll_no', 'department', 'section', 'email', 'parent_mobile', 'blood_group', 'status'];
          
          let filteredStudents = [...students];
          
          // Basic SQL filter simulations
          if (normalized.includes('where')) {
            if (normalized.includes('cse')) {
              filteredStudents = students.filter(s => s.department === 'CSE');
            } else if (normalized.includes('ece')) {
              filteredStudents = students.filter(s => s.department === 'ECE');
            } else if (normalized.includes('active')) {
              filteredStudents = students.filter(s => s.isActive);
            }
          }

          rows = filteredStudents.map(s => ({
            student_id: s.id,
            student_name: s.name,
            roll_no: s.rollNo,
            department: s.department,
            section: s.section,
            email: s.email,
            parent_mobile: s.parentMobile,
            blood_group: s.bloodGroup,
            status: s.isActive ? 'ACTIVE' : 'INACTIVE'
          }));
          
          setRowHeaders(headers);
          setQueryRows(rows);
          setAffectedCount(rows.length);
          setSqlMessage(`SELECT Query executed successfully: ${rows.length} rows fetched from live client database index 'students_roll'. (Time: 12ms)`);
          setSelectedTable('students_roll');
        } 
        
        // Match attendance registers queries
        else if (normalized.includes('attendance_registers') || normalized.includes('attendance') || normalized.includes('registers')) {
          headers = ['record_id', 'student_id', 'student_name', 'roll_no', 'date', 'period_hour', 'marked_by', 'method', 'status', 'face_confidence'];
          
          let filteredHistory = [...hourlyLogs];

          if (normalized.includes('where')) {
            if (normalized.includes('absent')) {
              filteredHistory = hourlyLogs.filter(h => h.status === 'absent');
            } else if (normalized.includes('present')) {
              filteredHistory = hourlyLogs.filter(h => h.status === 'present');
            } else if (normalized.includes('face')) {
              filteredHistory = hourlyLogs.filter(h => h.method === 'face');
            }
          }

          rows = filteredHistory.map(h => ({
            record_id: h.id,
            student_id: h.studentId,
            student_name: h.studentName,
            roll_no: h.rollNo,
            date: h.date,
            period_hour: h.hour,
            marked_by: h.markedBy,
            method: h.method.toUpperCase(),
            status: h.status.toUpperCase(),
            face_confidence: h.matchConfidence || '98%'
          }));

          setRowHeaders(headers);
          setQueryRows(rows);
          setAffectedCount(rows.length);
          setSqlMessage(`SELECT Query executed successfully: ${rows.length} rows fetched from live college audit matrix 'attendance_registers'. (Time: 8ms)`);
          setSelectedTable('attendance_registers');
        } 
        
        // Match faculty directories
        else if (normalized.includes('faculty_operators') || normalized.includes('staff') || normalized.includes('faculty')) {
          headers = ['id', 'name', 'email', 'department', 'privilege_role'];
          rows = staffList.map(st => ({
            id: st.id,
            name: st.name,
            email: st.email,
            department: st.department,
            privilege_role: st.role.toUpperCase()
          }));

          setRowHeaders(headers);
          setQueryRows(rows);
          setAffectedCount(rows.length);
          setSqlMessage(`SELECT Query executed successfully: ${rows.length} rows fetched from active college schema 'faculty_operators'. (Time: 4ms)`);
          setSelectedTable('faculty_operators');
        } 
        
        // Catch unauthorized or mismatched queries
        else {
          throw new Error("Table discrepancy error: Table not found in SCHEMA 'aura_college_db'. Available tables are 'students_roll', 'attendance_registers', 'faculty_operators'.");
        }
      } catch (err: any) {
        setErrorText(err.message || 'Syntax Error in SQL statement execution.');
        setQueryRows([]);
        setRowHeaders([]);
        setAffectedCount(0);
      } finally {
        setExecuting(false);
      }
    }, 450);
  };

  // Run selected query on mount
  useEffect(() => {
    executeCurrentQuery();
  }, [students, staffList, hourlyLogs]);

  const executeCurrentQuery = () => {
    executeQuery(query);
  };

  return (
    <div className="glass-card-dark text-slate-205 rounded-3xl overflow-hidden font-sans">
      
      {/* MySQL Workbench Simulator Title Bar */}
      <div className="bg-slate-900/40 px-5 py-3 border-b border-slate-750/60 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="h-7 w-7 bg-orange-505 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center text-slate-950 font-black text-xs shadow-md">
            SQL
          </div>
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-100 flex items-center gap-1.5">
              <span>MySQL Workbench Community - Client Portal View</span>
            </h3>
            <p className="text-[9px] text-amber-500 font-mono">CONNECTION LOCAL HOST:3306 // CURRENT PROXY DRIVER ACTIVE</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[9px] font-mono text-slate-400 font-bold tracking-widest uppercase">SERVER STATUS: ONLINE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
        
        {/* Left Sidebar: Schemas Navigation Explorer */}
        <div className="md:col-span-3 bg-[#131316] border-r border-slate-750 p-4 space-y-4">
          <div>
            <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest block mb-2">Schemas / Databases</span>
            <div className="flex items-center space-x-1.5 bg-slate-800/60 hover:bg-slate-800/80 p-2 rounded-xl border border-slate-700/80 cursor-pointer text-xs">
              <Database className="h-4 w-4 text-amber-500 shrink-0" />
              <span className="font-mono text-indigo-300 font-bold truncate select-none">{activeSchema}</span>
            </div>
          </div>

          <div>
            <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest block mb-2">Tables Index</span>
            <div className="space-y-1">
              <button
                onClick={() => {
                  const cmd = presets[0].command;
                  setQuery(cmd);
                  setSelectedTable('students_roll');
                  executeQuery(cmd);
                }}
                className={`w-full text-left font-mono text-[11px] p-2 hover:bg-[#1e1e24] rounded-lg transition-all flex items-center justify-between cursor-pointer border ${
                  selectedTable === 'students_roll' ? 'bg-[#1e1e24] text-white border-slate-600' : 'text-slate-400 border-transparent'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Table className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                  students_roll
                </span>
                <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
              </button>

              <button
                onClick={() => {
                  const cmd = presets[1].command;
                  setQuery(cmd);
                  setSelectedTable('attendance_registers');
                  executeQuery(cmd);
                }}
                className={`w-full text-left font-mono text-[11px] p-2 hover:bg-[#1e1e24] rounded-lg transition-all flex items-center justify-between cursor-pointer border ${
                  selectedTable === 'attendance_registers' ? 'bg-[#1e1e24] text-white border-slate-600' : 'text-slate-400 border-transparent'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Table className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                  attendance_registers
                </span>
                <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
              </button>

              <button
                onClick={() => {
                  const cmd = presets[2].command;
                  setQuery(cmd);
                  setSelectedTable('faculty_operators');
                  executeQuery(cmd);
                }}
                className={`w-full text-left font-mono text-[11px] p-2 hover:bg-[#1e1e24] rounded-lg transition-all flex items-center justify-between cursor-pointer border ${
                  selectedTable === 'faculty_operators' ? 'bg-[#1e1e24] text-white border-slate-600' : 'text-slate-400 border-transparent'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Table className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                  faculty_operators
                </span>
                <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
              </button>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-[9px] font-bold font-mono text-slate-505 uppercase tracking-widest block mb-2">Preset SQL Shortcuts</span>
            <div className="space-y-1.5">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(p.command);
                    setSelectedTable(p.table);
                    executeQuery(p.command);
                  }}
                  className="w-full text-left text-[10px] bg-slate-800/40 hover:bg-slate-800 border border-slate-700 text-slate-300 p-2 rounded-lg truncate block font-sans cursor-pointer transition-colors"
                  title={p.command}
                >
                  ⚡ {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-indigo-950/20 rounded-xl border border-indigo-900/40 text-[10px] text-indigo-200 font-sans leading-relaxed">
            👨‍💻 <b>Fully Dynamic Workbench:</b> Querying here accesses real-time college states! If student profiles are edited or new attendance registers are scanned, running these queries updates instantly!
          </div>
        </div>

        {/* Right Pane: Query Executone & Tabular Result Field */}
        <div className="md:col-span-9 flex flex-col min-h-full">
          
          {/* SQL Editor Section */}
          <div className="p-4 border-b border-slate-755 bg-[#18181c] flex flex-col space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block flex items-center gap-1">
                <FileCode className="h-3.5 w-3.5 text-indigo-400" />
                Query Editor Tab #1
              </span>
              
              <div className="flex gap-2">
                <button
                  onClick={() => executeQuery(query)}
                  disabled={executing || !query.trim()}
                  className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-mono text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-md select-none border border-indigo-500"
                >
                  <Play className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                  <span>Execute SQL</span>
                </button>
                
                <button
                  onClick={() => {
                    setQuery('SELECT * FROM students_roll ORDER BY name ASC;');
                    setQueryRows([]);
                  }}
                  className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-bold border border-slate-700 cursor-pointer"
                  title="Reset workspace"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Input SQL Area */}
            <div className="relative">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type real SQL statement, e.g. SELECT * FROM students_roll;"
                className="w-full h-24 bg-[#101013] text-emerald-400 p-3 rounded-xl border border-slate-700/80 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 tracking-wide leading-relaxed shadow-inner"
              />
              <span className="absolute bottom-2 right-3 font-mono text-[8px] text-slate-500 uppercase">Sandbox Mode Only</span>
            </div>
          </div>

          {/* Results Area */}
          <div className="flex-1 flex flex-col bg-[#1e1e24] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block flex items-center gap-1">
                <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                SQL Grid Result Panel
              </span>
              {affectedCount > 0 && (
                <span className="text-[10px] font-mono font-bold bg-[#18181c] text-emerald-400 border border-emerald-950 px-2.5 py-0.5 rounded-lg">
                  {affectedCount} ROWS RETRIEVED
                </span>
              )}
            </div>

            {/* Query result message or error overlay */}
            {errorText ? (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl p-4 flex gap-2.5 text-xs font-mono leading-relaxed">
                <AlertCircle className="h-5 w-5 text-rose-500 shrink-0" />
                <div>
                  <h4 className="font-extrabold uppercase">MySQL Workbench Error</h4>
                  <p className="mt-1">{errorText}</p>
                </div>
              </div>
            ) : sqlMessage ? (
              <div className="bg-indigo-950/40 border border-indigo-900/35 text-indigo-300 rounded-xl p-3 flex gap-2.5 text-xs font-mono select-none">
                <CheckCircle2 className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>{sqlMessage}</span>
              </div>
            ) : null}

            {/* Result Spreadsheet Data Table Grid */}
            <div className="flex-1 bg-[#151518] rounded-xl border border-slate-750 overflow-auto max-h-[220px]">
              {queryRows.length > 0 ? (
                <table className="w-full font-mono text-xs text-left text-slate-200 border-collapse">
                  <thead>
                    <tr className="bg-[#18181c] text-[#ababc1] uppercase tracking-wider text-[10px] border-b border-slate-700 font-bold select-none sticky top-0">
                      <th className="p-2.5 border-r border-slate-700 text-center w-8">#</th>
                      {rowHeaders.map((hdr) => (
                        <th key={hdr} className="p-2.5 border-r border-slate-700">{hdr}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {queryRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                        <td className="p-2 bg-[#18181c] text-center border-r border-slate-700 text-[#606075] select-none font-bold text-[10px]">{idx + 1}</td>
                        {rowHeaders.map((hdr) => (
                          <td key={hdr} className="p-2 border-r border-slate-800 text-slate-300 truncate max-w-[200px]" title={String(row[hdr])}>
                            {row[hdr] === 'PRESENT' ? (
                              <span className="text-emerald-400 font-bold bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-900/80 text-[10px]">PRESENT</span>
                            ) : row[hdr] === 'ABSENT' ? (
                              <span className="text-rose-400 font-bold bg-rose-950/50 px-1.5 py-0.5 rounded border border-rose-900/80 text-[10px]">ABSENT</span>
                            ) : String(row[hdr])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : !errorText ? (
                <div className="h-36 flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2 select-none">
                  <Database className="h-6 w-6 text-slate-600 animate-pulse" />
                  <p className="text-xs font-mono">No query results are currently populated in grid.</p>
                </div>
              ) : null}
            </div>
            
            {/* Database schema size/status */}
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 p-2 border-t border-slate-850 bg-[#161619] rounded-xl select-none">
              <span>ACTIVE DATABASE: MYSQL 8.0.35</span>
              <span>ENGINE: InnoDB</span>
              <span>ROWS DISPATCHED: {affectedCount}</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
