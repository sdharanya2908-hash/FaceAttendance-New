import React, { useState } from 'react';
import { 
  UserPlus, 
  UserMinus, 
  Trash2, 
  ShieldCheck, 
  Users, 
  Scan, 
  Cpu, 
  Plus, 
  Check, 
  AlertTriangle,
  User,
  PlusCircle,
  Mail,
  Smartphone,
  Sparkles,
  Camera,
  Play
} from 'lucide-react';
import { Student, Staff } from '../types';
import { DEPARTMENTS, SECTIONS, BLOOD_GROUPS } from '../data';

interface AdminPortalProps {
  currentRole: 'staff' | 'admin';
  students: Student[];
  staffList: Staff[];
  onAddStudent: (student: Student) => void;
  onRemoveStudent: (id: string) => void;
  onAddStaff: (staff: Staff) => void;
  onRemoveStaff: (id: string) => void;
}

export default function AdminPortal({
  currentRole,
  students,
  staffList,
  onAddStudent,
  onRemoveStudent,
  onAddStaff,
  onRemoveStaff
}: AdminPortalProps) {
  // Tabs: 'students' or 'staff' (Admins see both)
  const [activeTab, setActiveTab] = useState<'students' | 'staff'>(
    currentRole === 'admin' ? 'staff' : 'students'
  );

  // Add student form state
  const [studName, setStudName] = useState('');
  const [studRoll, setStudRoll] = useState('');
  const [studDept, setStudDept] = useState('CSE');
  const [studSec, setStudSec] = useState('A');
  const [studBlood, setStudBlood] = useState('O+ve');
  const [studEmail, setStudEmail] = useState('');
  const [studMobile, setStudMobile] = useState('');
  const [studParentMobile, setStudParentMobile] = useState('');
  const [studPhoto, setStudPhoto] = useState('https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200&auto=format&fit=crop');

  // Training biometrics state
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [faceTrained, setFaceTrained] = useState(false);

  // Add staff form state
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffDept, setStaffDept] = useState('CSE');
  const [staffRole, setStaffRole] = useState<'Staff' | 'Admin'>('Staff');

  // Error/Success state feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'err'; text: string } | null>(null);

  // Trigger feedback
  const triggerFeedback = (type: 'success' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Simulate face recognition training algorithm
  const handleTrainFace = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!studName || !studRoll) {
      triggerFeedback('err', 'Please enter Student Name and Roll No first to train biometrics.');
      return;
    }
    
    setIsTraining(true);
    setTrainingProgress(0);
    setFaceTrained(false);

    // Audio frequency training sounds
    const playTrainBeep = (freq: number) => {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08);
      } catch (e) {}
    };

    const interval = setInterval(() => {
      setTrainingProgress((prev) => {
        const next = prev + 10;
        playTrainBeep(400 + next * 4); // Pitched-up tones represent scan capture sequence
        if (next >= 100) {
          clearInterval(interval);
          setIsTraining(false);
          setFaceTrained(true);
          triggerFeedback('success', `Face Biometrics configured and trained successfully for ${studName}!`);
          
          try {
            // Confirming successful capture
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
          } catch(e) {}
        }
        return next;
      });
    }, 250);
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studName || !studRoll || !studEmail || !studMobile || !studParentMobile) {
      triggerFeedback('err', 'All details must be filled out to deploy Student database node.');
      return;
    }

    if (!faceTrained) {
      triggerFeedback('err', 'Biometrics are not trained. Please click "Train Student Face" first.');
      return;
    }

    const newStudent: Student = {
      id: `stud-${Date.now()}`,
      name: studName,
      rollNo: studRoll.toUpperCase(),
      department: studDept,
      section: studSec,
      email: studEmail,
      bloodGroup: studBlood,
      studentMobile: studMobile,
      parentMobile: studParentMobile,
      photoUrl: studPhoto,
      isActive: true,
      attendanceHistory: {}
    };

    onAddStudent(newStudent);
    triggerFeedback('success', `Student ${studName} added successfully to the roll registers!`);

    // Reset student form fields
    setStudName('');
    setStudRoll('');
    setStudEmail('');
    setStudMobile('');
    setStudParentMobile('');
    setFaceTrained(false);
    setTrainingProgress(0);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail) {
      triggerFeedback('err', 'Please supply Faculty Name and institutional E-mail ID.');
      return;
    }

    const newStaff: Staff = {
      id: `staff-${Date.now()}`,
      name: staffName,
      email: staffEmail,
      department: staffDept,
      role: staffRole
    };

    onAddStaff(newStaff);
    triggerFeedback('success', `Faculty Specialist ${staffName} added as secure system operators.`);
    
    // Reset staff form fields
    setStaffName('');
    setStaffEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Dynamic Pop-up Feedback alert banner */}
      {feedback && (
        <div className={`fixed top-6 right-6 z-50 animate-bounce max-w-md text-white rounded-2xl p-4 shadow-2xl flex items-center gap-3 ${
          feedback.type === 'success' ? 'bg-emerald-600 border border-emerald-500' : 'bg-rose-600 border border-rose-500'
        }`}>
          {feedback.type === 'success' ? <Check className="h-5 w-5 shrink-0" /> : <AlertTriangle className="h-5 w-5 shrink-0" />}
          <p className="text-xs font-semibold leading-relaxed">{feedback.text}</p>
        </div>
      )}

      {/* Top Banner Title */}
      <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-800 flex items-center gap-2">
            <Cpu className="h-5 w-5 text-indigo-600" />
            Authorized Control Terminal
          </h2>
          <p className="text-xs text-slate-500 font-sans mt-1">
            Current Operator Scope: <span className="text-indigo-600 font-bold uppercase tracking-wider">{currentRole} Controls Enabled</span>
          </p>
        </div>

        {/* Tab switch for Super Admin */}
        {currentRole === 'admin' && (
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200 self-start md:self-center">
            <button
              id="admin-tab-staff"
              onClick={() => setActiveTab('staff')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all select-none ${
                activeTab === 'staff' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Faculty Staff
            </button>
            <button
              id="admin-tab-students"
              onClick={() => setActiveTab('students')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all select-none ${
                activeTab === 'students' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Students (Roll)
            </button>
          </div>
        )}
      </div>

      {/* PAGE CONTENTS: STAFF MANAGEMENT */}
      {currentRole === 'admin' && activeTab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Add Staff form (Left column) */}
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="h-4.5 w-4.5 text-indigo-600" />
                Add Faculty Operator
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-1">Deploy HOD or Staff Operator accounts credentials</p>
            </div>

            <form onSubmit={handleStaffSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Full Name</label>
                <input
                  id="staff-add-name"
                  type="text"
                  placeholder="e.g. Prof. Priya Anand"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">E-mail Address</label>
                <input
                  id="staff-add-email"
                  type="email"
                  placeholder="e.g. priya.a@college.edu"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Department</label>
                  <select
                    id="staff-add-dept"
                    value={staffDept}
                    onChange={(e) => setStaffDept(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
                  >
                    {DEPARTMENTS.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Role Privilege</label>
                  <select
                    id="staff-add-role"
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
                  >
                    <option value="Staff font-medium">Staff</option>
                    <option value="Admin font-medium">Admin</option>
                  </select>
                </div>
              </div>

              <button
                id="staff-add-submit-btn"
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold tracking-wider uppercase rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Configure Staff Instance
              </button>
            </form>
          </div>

          {/* Staff directory list (Right column) */}
          <div className="lg:col-span-7 glass-card rounded-3xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-4.5 w-4.5 text-indigo-600" />
                Faculty Log Register ({staffList.length})
              </h3>
            </div>
            
            <div className="divide-y divide-slate-152 bg-white">
              {staffList.map((st) => (
                <div key={st.id} className="p-4 flex items-center justify-between text-slate-700 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 font-display font-bold">
                      {st.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-805">{st.name}</h4>
                      <p className="text-[10px] text-slate-500 font-sans flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3 text-indigo-500 shrink-0" /> {st.email} • {st.department}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`text-[9px] font-bold uppercase tracking-widest p-1 px-2.5 rounded border ${
                      st.role === 'Admin' ? 'bg-blue-50 text-blue-700 border-blue-105 font-bold' : 'bg-slate-50 text-slate-500 border-slate-105 font-medium'
                    }`}>
                      {st.role}
                    </span>
                    
                    {/* Trash Delete button */}
                    <button
                      id={`remove-staff-${st.id}`}
                      onClick={() => {
                        onRemoveStaff(st.id);
                        triggerFeedback('success', `Removed operator instance ${st.name}`);
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}      {/* PAGE CONTENTS: STUDENT MANAGEMENT */}
      {(currentRole === 'staff' || activeTab === 'students') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form wrapper */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <UserPlus className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                Matriculate New Student
              </h3>
              <p className="text-[10px] text-slate-505 font-mono mt-0.5">Enter core variables, parent channels, and process face verification</p>
            </div>

            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Student Name</label>
                  <input
                    id="student-add-name"
                    type="text"
                    required
                    placeholder="e.g. Nitin Chander"
                    value={studName}
                    onChange={(e) => setStudName(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-550 font-medium"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Roll Number</label>
                  <input
                    id="student-add-roll"
                    type="text"
                    required
                    placeholder="e.g. 22CS095"
                    value={studRoll}
                    onChange={(e) => setStudRoll(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-550 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Dept</label>
                  <select
                    id="student-add-dept"
                    value={studDept}
                    onChange={(e) => setStudDept(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
                  >
                    {DEPARTMENTS.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Section</label>
                  <select
                    id="student-add-sec"
                    value={studSec}
                    onChange={(e) => setStudSec(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
                  >
                    {SECTIONS.map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Blood Group</label>
                  <select
                    id="student-add-blood"
                    value={studBlood}
                    onChange={(e) => setStudBlood(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
                  >
                    {BLOOD_GROUPS.map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Institutional Email</label>
                <input
                  id="student-add-email"
                  type="email"
                  required
                  placeholder="e.g. nitin.c@college.edu"
                  value={studEmail}
                  onChange={(e) => setStudEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Student Contact Mobile</label>
                  <input
                    id="student-add-mobile"
                    type="tel"
                    required
                    placeholder="+91 94432 XXXXX"
                    value={studMobile}
                    onChange={(e) => setStudMobile(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Parent Channel Mobile</label>
                  <input
                    id="student-add-parent-mobile"
                    type="tel"
                    required
                    placeholder="+91 94439 XXXXX"
                    value={studParentMobile}
                    onChange={(e) => setStudParentMobile(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>

              {/* Avatar Selector layout (simulating camera snaps uploads & local file inputs) */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Face Profile Photograph</label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                  {/* Preset Dropdown */}
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">Sample Presets</span>
                    <select
                      id="student-add-photo-preset"
                      value={studPhoto.startsWith('data:image') ? 'custom' : studPhoto}
                      onChange={(e) => {
                        if (e.target.value !== 'custom') {
                          setStudPhoto(e.target.value);
                        }
                      }}
                      className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-2.5 focus:outline-none font-semibold"
                    >
                      <option value="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop">Portrait A (Female style)</option>
                      <option value="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop">Portrait B (Male style)</option>
                      <option value="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop">Portrait C (Female style)</option>
                      <option value="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200&auto=format&fit=crop">Portrait D (Male style)</option>
                      {studPhoto.startsWith('data:image') && (
                        <option value="custom">Uploaded Profile Picture 🟢</option>
                      )}
                    </select>
                  </div>

                  {/* Upload button wrapper */}
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">Upload Device File</span>
                    <label className="w-full flex items-center justify-center gap-1 px-3 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl border border-dashed border-indigo-250 cursor-pointer transition-all text-center">
                      <Camera className="h-4 w-4 shrink-0" />
                      <span>Select Photo / Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                setStudPhoto(event.target.result as string);
                                triggerFeedback('success', `Selected image file "${file.name}" ready!`);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-semibold">Active Selected Image</span>
                  <div className="h-10 w-10 bg-slate-100 rounded-lg overflow-hidden shrink-0 shadow-sm border border-slate-200">
                    <img src={studPhoto} alt="Ref photo" className="object-cover h-full w-full" referrerPolicy="no-referrer" />
                  </div>
                </div>
              </div>

              {/* INTERACTIVE BIOMETRICS FACE TRAINING PHASE (Required) */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3 relative overflow-hidden shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-display">
                      <Cpu className="h-4 w-4 text-emerald-600 animate-spin duration-3000" />
                      Biometric Training Desk
                    </h4>
                    <p className="text-[9px] text-slate-500 font-mono mt-0.5">Capture structural face anchors for neural modeling</p>
                  </div>

                  {!faceTrained && !isTraining && (
                    <button
                      id="launch-face-training-btn"
                      onClick={handleTrainFace}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[10px] rounded-lg shadow-sm uppercase tracking-wide flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Camera className="h-3 w-3" /> Train Face
                    </button>
                  )}
                </div>

                {/* Progress rendering */}
                {isTraining && (
                  <div className="space-y-2 py-1">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-indigo-600 font-semibold uppercase animate-pulse">Running Scan Map...</span>
                      <span className="text-slate-600 font-bold">{trainingProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-150 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-505 to-indigo-650 h-full" style={{ width: `${trainingProgress}%` }}></div>
                    </div>
                  </div>
                )}

                {faceTrained && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs text-emerald-700 font-bold">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Vector map calibrated successfully!</span>
                    </div>
                    <span className="text-[9px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase tracking-wider font-extrabold border border-emerald-200">Trained</span>
                  </div>
                )}
              </div>

              {/* Submit additions */}
              <button
                id="student-add-submit-btn"
                type="submit"
                className={`w-full py-3.5 font-bold text-xs tracking-wider uppercase rounded-xl transition-all shadow-sm cursor-pointer ${
                  faceTrained 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                    : 'bg-slate-100 text-slate-400 border border-slate-200/80 cursor-not-allowed font-semibold'
                }`}
              >
                Assemble Student Record
              </button>
            </form>
          </div>

          {/* Student roster deletion/management (Right column) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="glass-card rounded-3xl overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                  Matriculated Registers ({students.length})
                </h3>
              </div>

              <div className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
                {students.map((st) => (
                  <div key={st.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-slate-700">
                    <div className="flex items-center space-x-3.5">
                      <div className="h-10 w-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-205 shrink-0 shadow-sm">
                        <img src={st.photoUrl} alt={st.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-805">{st.name}</h4>
                        <p className="text-[10px] font-mono text-slate-500 mt-1 font-semibold">
                          {st.rollNo} • {st.department}-{st.section} • Blood: {st.bloodGroup}
                        </p>
                      </div>
                    </div>

                    {/* Trash student from registries */}
                    <button
                      id={`remove-student-${st.id}`}
                      onClick={() => {
                        onRemoveStudent(st.id);
                        triggerFeedback('success', `Purged register for student ${st.name}`);
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
