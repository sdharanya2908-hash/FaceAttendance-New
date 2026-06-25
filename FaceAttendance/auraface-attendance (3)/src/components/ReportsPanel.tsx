import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Printer, 
  Search, 
  Filter, 
  ArrowUpDown, 
  ChevronRight, 
  CheckCircle, 
  X,
  XCircle, 
  AlertTriangle,
  Mail,
  Send,
  UserCheck2,
  TrendingDown,
  TrendingUp,
  Award
} from 'lucide-react';
import { Student } from '../types';
import { DEPARTMENTS, SECTIONS, ATTENDANCE_DATES } from '../data';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 backdrop-blur-md border border-indigo-500/20 px-3 py-2 rounded-xl text-xs space-y-1 shadow-2xl">
        <p className="font-extrabold text-white uppercase tracking-wider">{label} Department</p>
        <p className="text-violet-300 font-bold font-mono">
          Avg. Attendance: <span className="text-white text-sm font-black">{payload[0].value}%</span>
        </p>
        <p className="text-slate-400 text-[10px] font-medium">
          Enrolled Tracker: {payload[0].payload['Student Count']} students
        </p>
      </div>
    );
  }
  return null;
};

interface ReportsPanelProps {
  students: Student[];
}

export default function ReportsPanel({ students }: ReportsPanelProps) {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedSec, setSelectedSec] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'percentage' | 'roll'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper stats calculation
  const getStats = (student: Student) => {
    const history = student.attendanceHistory;
    const historyValues = Object.values(history);
    const present = historyValues.filter(v => v === 'present').length;
    const absent = historyValues.filter(v => v === 'absent').length;
    const total = present + absent;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 100;
    
    return {
      present,
      absent,
      total,
      percentage
    };
  };

  const processedStudents = students.map(stud => ({
    ...stud,
    stats: getStats(stud)
  }));

  // Apply filters
  const filteredStudents = processedStudents.filter(student => {
    const matchesDept = selectedDept === 'All' || student.department === selectedDept;
    const matchesSec = selectedSec === 'All' || student.section === selectedSec;
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDept && matchesSec && matchesSearch;
  });

  // Sort students
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    let checkA: any = a.name;
    let checkB: any = b.name;

    if (sortBy === 'percentage') {
      checkA = a.stats.percentage;
      checkB = b.stats.percentage;
    } else if (sortBy === 'roll') {
      checkA = a.rollNo;
      checkB = b.rollNo;
    }

    if (checkA < checkB) return sortOrder === 'asc' ? -1 : 1;
    if (checkA > checkB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (field: 'name' | 'percentage' | 'roll') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // EXPORT UTILITIES
  const downloadCSV = () => {
    const headers = ['Roll No', 'Name', 'Department', 'Section', 'Present Days', 'Absent Days', 'Attendance %', 'Status'];
    const rows = sortedStudents.map(stud => [
      stud.rollNo,
      stud.name,
      stud.department,
      stud.section,
      stud.stats.present,
      stud.stats.absent,
      `${stud.stats.percentage}%`,
      stud.stats.percentage < 75 ? 'Low Attendance' : 'Good'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AuraFace_Attendance_Report_${selectedDept}_${selectedSec}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV Spreadsheet downloaded successfully.');
  };

  const downloadExcel = () => {
    // We create a clean HTML styled layout that Excel parses natively as formatted tables on open
    let excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <style>
          table { border-collapse: collapse; width: 100%; font-family: sans-serif; }
          th { background-color: #4F46E5; color: white; padding: 10px; text-align: left; }
          td { border: 1px solid #E2E8F0; padding: 8px; text-align: left; }
          tr:nth-child(even) { background-color: #F8FAFC; }
          .alert { color: #EF4444; font-weight: bold; }
        </style>
      </head>
      <body>
        <h2>AuraFace Master Attendance Evaluation Spreadsheet</h2>
        <p>Generated: ${new Date().toLocaleDateString()}</p>
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Student Name</th>
              <th>Department</th>
              <th>Section</th>
              <th>Present Days</th>
              <th>Absent Days</th>
              <th>Attendance Percentage</th>
              <th>Advisory Rating</th>
            </tr>
          </thead>
          <tbody>
    `;

    sortedStudents.forEach(stud => {
      excelTemplate += `
        <tr>
          <td>${stud.rollNo}</td>
          <td><b>${stud.name}</b></td>
          <td>${stud.department}</td>
          <td>${stud.section}</td>
          <td>${stud.stats.present}</td>
          <td>${stud.stats.absent}</td>
          <td>${stud.stats.percentage}%</td>
          <td class="${stud.stats.percentage < 75 ? 'alert' : ''}">${stud.stats.percentage < 75 ? 'CRITICAL - Notify HOD' : 'OK'}</td>
        </tr>
      `;
    });

    excelTemplate += `
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `AuraFace_Master_Register_${selectedDept}_${selectedSec}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Excel Sheet evaluated and downloaded successfully.');
  };

  const handlePrint = () => {
    // Dynamic Print window trigger styling the table elements cleanly
    const printContent = document.getElementById("printable-report-table-section");
    const originalContent = document.body.innerHTML;
    
    if (printContent) {
      const windowDoc = window.open('', '', 'width=900,height=650');
      if (windowDoc) {
        windowDoc.document.write(`
          <html>
            <head>
              <title>Print Attendance Report</title>
              <style>
                body { font-family: system-ui, sans-serif; color: #1E293B; padding: 40px; }
                h1 { font-size: 20px; color: #4F46E5; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                th { background: #F1F5F9; text-align: left; padding: 12px; border: 1px solid #CBD5E1; font-weight: bold; font-size: 13px; }
                td { padding: 12px; border: 1px solid #CBD5E1; font-size: 13px; }
                tr:nth-child(even) { background: #F8FAFC; }
                .low-att { color: #DC2626; font-weight: bold; }
                .good-att { color: #16A34A; }
                .font-mono { font-family: monospace; }
                @media print {
                  body { padding: 0; }
                }
              </style>
            </head>
            <body>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div>
                  <h1 style="border:none; margin:0; padding:0;">AuraFace Attendance Evaluation Ledger</h1>
                  <p style="font-size: 11px; color:#64748B; margin: 4px 0 0 0;">Department: ${selectedDept} • Section: ${selectedSec}</p>
                </div>
                <div style="text-align: right; font-size:11px; color:#64748B;">
                  Date Printed: ${new Date().toLocaleDateString()}<br/>
                  Total Roll Count: ${sortedStudents.length}
                </div>
              </div>
              <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-bottom: 20px;" />
              <table>
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Section</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Percentage %</th>
                    <th>Advisory</th>
                  </tr>
                </thead>
                <tbody>
                  ${sortedStudents.map(stud => `
                    <tr>
                      <td class="font-mono">${stud.rollNo}</td>
                      <td><b>${stud.name}</b></td>
                      <td>${stud.department}</td>
                      <td>${stud.section}</td>
                      <td>${stud.stats.present} days</td>
                      <td>${stud.stats.absent} days</td>
                      <td class="${stud.stats.percentage < 75 ? 'low-att' : 'good-att'}">${stud.stats.percentage}%</td>
                      <td class="${stud.stats.percentage < 75 ? 'low-att' : ''}">${stud.stats.percentage < 75 ? 'Notify Parent/HOD' : 'Clear'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </body>
          </html>
        `);
        windowDoc.document.close();
        windowDoc.focus();
        setTimeout(() => {
          windowDoc.print();
        }, 500);
      }
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Stats aggregator for top dials
  const overallClassAverage = sortedStudents.length > 0 
    ? Math.round(sortedStudents.reduce((acc, s) => acc + s.stats.percentage, 0) / sortedStudents.length) 
    : 100;

  const lowAttendanceCount = sortedStudents.filter(s => s.stats.percentage < 75).length;

  // Group student attendance percentages by department
  const departmentChartData = DEPARTMENTS.map(dept => {
    const deptStudents = processedStudents.filter(s => s.department === dept);
    const avgPercentage = deptStudents.length > 0
      ? Math.round(deptStudents.reduce((acc, s) => acc + s.stats.percentage, 0) / deptStudents.length)
      : 0;
    return {
      name: dept,
      'Average Attendance': avgPercentage,
      'Student Count': deptStudents.length,
    };
  }).filter(d => d['Student Count'] > 0);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce max-w-md bg-slate-900 border border-emerald-500/50 text-white rounded-2xl p-4 shadow-2xl flex items-center gap-3">
          <div className="h-9 w-9 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-500/20 shadow-inner">
            <CheckCircle className="h-4.5 w-4.5" />
          </div>
          <p className="text-xs text-slate-200 mt-0.5">{toastMessage}</p>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* DASHBOARD SUMMARY CARDS BAR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Class Attendance Index */}
        <div className="glass-card p-6 rounded-3xl relative overflow-hidden flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            {overallClassAverage >= 75 ? <TrendingUp className="h-7 w-7" /> : <TrendingDown className="h-7 w-7" />}
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Class Performance Index</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-black text-slate-900">{overallClassAverage}%</span>
              <span className="text-xs text-slate-500 font-mono">Average</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Reflecting {filteredStudents.length} loaded records</p>
          </div>
        </div>

        {/* Card 2: Deficient Students Alerts count */}
        <div className="glass-card p-6 rounded-3xl relative overflow-hidden flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Deficit Students (&lt;75%)</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-black text-rose-700">{lowAttendanceCount}</span>
              <span className="text-xs text-slate-500">Under Advisory Status</span>
            </div>
            <p className="text-[10px] text-slate-405 mt-1">Requirement: Minimum attendance of 75%</p>
          </div>
        </div>

        {/* Card 3: Total Register count */}
        <div className="glass-card p-6 rounded-3xl relative overflow-hidden flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Award className="h-7 w-7" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block">Total Working Days</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-black text-slate-900">{ATTENDANCE_DATES.length}</span>
              <span className="text-xs text-slate-500 font-semibold">Syllabus Active Days</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">100% attendance equivalent to 8 days</p>
          </div>
        </div>
      </div>

      {/* DEPARTMENT CHART WIDGET */}
      <div className="glass-card p-6 rounded-3xl relative overflow-hidden transition-all hover:shadow-md duration-300">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/5 rounded-full filter blur-2xl font-sans"></div>
        <div className="absolute -bottom-10 left-10 w-48 h-48 bg-indigo-600/5 rounded-full filter blur-xl font-sans"></div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider font-display flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse inline-block"></span>
              Department Academic Performance Index
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Comparative analytics of general attendance ratios across active college departments</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-150 px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-indigo-500"></span>
              <span>CSE ({processedStudents.filter(s => s.department === 'CSE').length} Students)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-violet-500"></span>
              <span>ECE ({processedStudents.filter(s => s.department === 'ECE').length} Students)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-indigo-300"></span>
              <span>Others ({processedStudents.filter(s => s.department !== 'CSE' && s.department !== 'ECE').length} Students)</span>
            </div>
          </div>
        </div>

        <div className="h-64 sm:h-72 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={departmentChartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4e47f3" stopOpacity={0.85}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.85}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.04)' }} />
              <Bar 
                dataKey="Average Attendance" 
                radius={[8, 8, 0, 0]} 
                maxBarSize={55}
              >
                {departmentChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill="url(#colorAttendance)" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* FILTER & DOWNLOAD CONFIGURATION BAR */}
      <div className="glass-card p-5 rounded-3xl flex flex-col lg:flex-row gap-4 items-center justify-between">
        
        <div className="flex flex-col sm:flex-row gap-3 items-center w-full lg:w-auto">
          {/* Dept option selection */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-xs text-slate-500 font-mono uppercase whitespace-nowrap">Department:</span>
            <select
              id="report-dept-select"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-white border border-slate-200 text-slate-850 text-xs rounded-xl px-2.5 py-2 w-full sm:w-auto font-semibold focus:ring-1 focus:ring-indigo-550 focus:outline-none"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Sec Option selection */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-xs text-slate-500 font-mono uppercase whitespace-nowrap">Section:</span>
            <select
              id="report-section-select"
              value={selectedSec}
              onChange={(e) => setSelectedSec(e.target.value)}
              className="bg-white border border-slate-200 text-slate-850 text-xs rounded-xl px-2.5 py-2 w-full sm:w-auto font-semibold focus:ring-1 focus:ring-indigo-550 focus:outline-none"
            >
              <option value="All">All Sections</option>
              {SECTIONS.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          {/* Search bar inside report */}
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input 
              id="report-search-term-input"
              type="text"
              placeholder="Filter Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            />
          </div>
        </div>

        {/* MASTER ACTIONS: DOWNLOADS & PRINT ROW */}
        <div className="flex flex-wrap gap-2.5 justify-end w-full lg:w-auto">
          
          {/* Download CSV */}
          <button
            id="download-csv-btn"
            onClick={downloadCSV}
            className="flex items-center space-x-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors shadow-sm cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV Download</span>
          </button>

          {/* Download Excel */}
          <button
            id="download-excel-btn"
            onClick={downloadExcel}
            className="flex items-center space-x-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors shadow-sm cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel Sheet</span>
          </button>

          {/* Print Paper trigger */}
          <button
            id="report-print-btn"
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Ledger</span>
          </button>
        </div>
      </div>

      {/* CORE REPORTS TABLE */}
      <div id="printable-report-table-section" className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-semibold font-mono text-[11px] uppercase tracking-widest border-b border-slate-200">
                <th 
                  onClick={() => toggleSort('roll')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Roll No</span>
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </div>
                </th>
                <th 
                  onClick={() => toggleSort('name')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Student Name</span>
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </div>
                </th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Section</th>
                <th className="px-6 py-4">Days Present</th>
                <th className="px-6 py-4">Days Absent</th>
                <th 
                  onClick={() => toggleSort('percentage')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Percent (%)</span>
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </div>
                </th>
                <th className="px-6 py-4 text-right">Advisory Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sortedStudents.length > 0 ? (
                sortedStudents.map((stud) => {
                  const isLow = stud.stats.percentage < 75;

                  return (
                    <tr key={stud.id} className="text-slate-650 text-xs hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-semibold text-slate-500">
                        {stud.rollNo}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={stud.photoUrl} 
                            alt={stud.name} 
                            className="h-8 w-8 rounded-lg object-cover bg-slate-100"
                            referrerPolicy="no-referrer"
                          />
                          <span className="font-bold text-slate-800">{stud.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">{stud.department}</td>
                      <td className="px-6 py-4 font-mono">{stud.section}</td>
                      <td className="px-6 py-4 font-mono font-bold text-emerald-700">
                        {stud.stats.present} days
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-rose-700">
                        {stud.stats.absent} days
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2 py-1 rounded font-mono font-bold ${
                          isLow 
                            ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {stud.stats.percentage}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isLow ? (
                          <span className="text-[10px] text-rose-700 font-extrabold uppercase bg-rose-50 px-2 py-1 rounded border border-rose-200 tracking-wider">
                            Critical Alert
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-700 font-bold uppercase bg-emerald-50 px-2 py-1 rounded border border-emerald-250 tracking-wider">
                            Consistent
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No student sheets evaluated with current search keywords.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
