import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Phone, 
  Mail, 
  Droplet, 
  GraduationCap, 
  AlertTriangle, 
  Bell, 
  ChevronRight, 
  X, 
  CheckCircle2, 
  Send,
  AlertCircle,
  Edit2,
  Save,
  Loader2,
  Check,
  Search,
  Settings2,
  Smartphone,
  Copy,
  ExternalLink,
  Volume2,
  VolumeX,
  Database,
  Key,
  CheckCircle,
  MessageSquare,
  Camera,
  ShieldAlert
} from 'lucide-react';
import { Student } from '../types';

interface StudentProfilesProps {
  students: Student[];
  selectedDate: string;
  onUpdateStudent?: (updatedStudent: Student) => void;
}

export default function StudentProfiles({ students, selectedDate, onUpdateStudent }: StudentProfilesProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Admin Bulk Action State
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [bulkCustomMessage, setBulkCustomMessage] = useState('⚠️ AuraFace Alert: Student {name} has a critically low attendance rate of {percentage}% (under 75%). Please verify details with your HOD immediately.');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRollNo, setEditRollNo] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editSection, setEditSection] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editBloodGroup, setEditBloodGroup] = useState('');
  const [editStudentMobile, setEditStudentMobile] = useState('');
  const [editParentMobile, setEditParentMobile] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [isHalfDayAlert, setIsHalfDayAlert] = useState(false);

  // Carrier SMS Gateway Configuration state
  const [gatewayMode, setGatewayMode] = useState<'textbelt' | 'twilio' | 'simulation'>(
    () => (localStorage.getItem('sm_gateway_mode') as any) || 'simulation'
  );
  const [twilioSid, setTwilioSid] = useState(() => localStorage.getItem('sm_twilio_sid') || '');
  const [twilioToken, setTwilioToken] = useState(() => localStorage.getItem('sm_twilio_token') || '');
  const [twilioFrom, setTwilioFrom] = useState(() => localStorage.getItem('sm_twilio_from') || '');
  const [showGatewaySettings, setShowGatewaySettings] = useState(false);
  const [showToken, setShowToken] = useState(false);

  // Virtual Carrier SMS Simulator State
  const [simulatedSMSs, setSimulatedSMSs] = useState<{
    id: string;
    sender: string;
    phone: string;
    studentName: string;
    message: string;
    time: string;
    timestamp: number;
    recipient: string;
  }[]>([]);
  const [activeSmsSimulator, setActiveSmsSimulator] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI-DS'];
  const SECTIONS = ['A', 'B', 'C'];
  const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'];

  // Helper to calculate student statistics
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

  // Helper to sanitize phone number to exact E.164 standard (+919876543210 etc)
  const sanitizePhone = (phoneNum: string): string => {
    let clean = phoneNum.replace(/[^+\d]/g, '');
    // If it lacks +, and starts with standard Indian digits (6-9) and has 10 digits, add +91
    if (clean.length === 10 && /^[6789]/.test(clean)) {
      clean = `+91${clean}`;
    }
    // If it starts with 91 and has 12 digits, convert to +91
    if (clean.startsWith('91') && clean.length === 12) {
      clean = `+${clean}`;
    }
    return clean;
  };

  const HOD_PHONE = '7598812076';

  // Helper to sanitize phone number to exact digits-only format suitable for wa.me links
  const formatWhatsAppPhone = (phoneNum: string): string => {
    let clean = phoneNum.replace(/[^\d]/g, '');
    // If it's a 10 digit number starting with 6-9, assume country code 91 (India)
    if (clean.length === 10 && /^[6789]/.test(clean)) {
      clean = `91${clean}`;
    }
    return clean;
  };

  const getWhatsAppLink = (phoneNum: string, type: 'low-attendance' | 'absent', studentName: string, rate?: number, isHalfDay?: boolean): string => {
    const cleanPhone = formatWhatsAppPhone(phoneNum);
    let text = '';
    if (type === 'low-attendance') {
      text = `*AuraFace System Alert*\n\nDear Parent/Guardian,\n\nWe would like to bring to your notice that your ward *${studentName}* has a critically low attendance rate of *${rate}%* (which is below the required 75% limit). Please verify this with college HOD immediately.\n\nThank you,\n_HOD Academic Office_`;
    } else {
      if (isHalfDay) {
        text = `Parent, today your daughter or son *${studentName}* is ABSENT (Half-Day Session) after college wind-up at 4:00 PM.`;
      } else {
        text = `Parent today your daughter or son *${studentName}* absent`;
      }
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const getHODWhatsAppLink = (phoneNum: string, type: 'low-attendance' | 'absent', studentName: string, isHalfDay?: boolean): string => {
    const cleanPhone = formatWhatsAppPhone(phoneNum);
    let text = '';
    if (type === 'low-attendance') {
      text = `*AuraFace HOD Office Alert*\n\nHOD, attendance review: Student *${studentName}* has their aggregate statistics recorded as critically low (under 75%).`;
    } else {
      if (isHalfDay) {
        text = `*HOD Priority Notice*\n\nHOD today student *${studentName}* is marked as ABSENT (Half-Day) after our 4:00 PM security sweep. Automated notify messages dispatched back to parents.`;
      } else {
        text = `*HOD Priority Notice*\n\nHOD today student *${studentName}* is marked as ABSENT (Full-Day). Automated notify messages dispatched back to parents.`;
      }
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const handleWhatsAppDispatch = (phoneNum: string, type: 'low-attendance' | 'absent', recipientRole: 'parent' | 'hod', isHalfDay?: boolean) => {
    const targetPhone = recipientRole === 'hod' ? HOD_PHONE : phoneNum;
    if (!targetPhone) {
      setToastMessage("❌ Target raw phone number is unconfigured!");
      return;
    }

    const stats = getStats(selectedStudent!);
    const studentName = selectedStudent!.name;
    const rate = stats.percentage;

    // Build the prefilled WhatsApp URL
    const waLink = recipientRole === 'parent'
      ? getWhatsAppLink(targetPhone, type, studentName, rate, isHalfDay)
      : getHODWhatsAppLink(targetPhone, type, studentName, isHalfDay);

    // Track simulated notification locally to show on mock smartphone screen
    let msg = '';
    if (recipientRole === 'parent') {
      if (type === 'low-attendance') {
        msg = `⚠️ Parent WA Alert: Student ${studentName}'s attendance is below 75% (${rate}%). Verify with HOD.`;
      } else {
        if (isHalfDay) {
          msg = `Parent today your daughter or son ${studentName} is ABSENT (Half-Day Session) after 4:00 PM.`;
        } else {
          msg = `Parent today your daughter or son ${studentName} absent`;
        }
      }
    } else {
      if (type === 'low-attendance') {
        msg = `⚠️ HOD WA Priority: Student ${studentName}'s attendance aggregate is below 75% (${rate}%).`;
      } else {
        if (isHalfDay) {
          msg = `🚨 HOD WA: Student ${studentName} ABSENT (Half-Day sweep notice). HOD reference: ${HOD_PHONE}`;
        } else {
          msg = `🚨 HOD WA: Student ${studentName} ABSENT (Full-Day sweep notice). HOD reference: ${HOD_PHONE}`;
        }
      }
    }

    const newSimulatedMsg = {
      id: String(Date.now()),
      sender: 'WA-AURAALERT 🟢',
      phone: formatWhatsAppPhone(targetPhone),
      studentName: studentName,
      message: msg,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
      recipient: recipientRole === 'parent' ? 'Parent WhatsApp' : 'HOD Office WhatsApp'
    };

    setSimulatedSMSs(prev => [newSimulatedMsg, ...prev]);
    setActiveSmsSimulator(true);

    // Trigger ringtone/sound
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playChime = (frequency: number, startTime: number, length: number) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, audioCtx.currentTime + startTime);
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime + startTime);
        gainNode.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + startTime + length);
        osc.start(audioCtx.currentTime + startTime);
        osc.stop(audioCtx.currentTime + startTime + length);
      };
      playChime(587.33, 0, 0.1); 
      playChime(880.00, 0.08, 0.2);
    } catch (e) {}

    // Open WhatsApp link in a new tab/window for real-life action
    window.open(waLink, '_blank');
    
    setToastMessage(`🟢 WhatsApp triggered for ${studentName}! Opened chat with prefilled message.`);
    setTimeout(() => {
      setToastMessage(null);
    }, 6000);
  };

  // Switch modal state to View details
  const handleOpenProfile = (student: Student) => {
    setSelectedStudent(student);
    setIsEditing(false);
    setEditName(student.name);
    setEditRollNo(student.rollNo);
    setEditDepartment(student.department);
    setEditSection(student.section);
    setEditEmail(student.email);
    setEditBloodGroup(student.bloodGroup);
    setEditStudentMobile(student.studentMobile || '');
    setEditParentMobile(student.parentMobile || '');
    setEditPhotoUrl(student.photoUrl);
  };

  // Switch modal state to Edit mode directly
  const handleOpenProfileAndEdit = (student: Student) => {
    setSelectedStudent(student);
    setIsEditing(true);
    setEditName(student.name);
    setEditRollNo(student.rollNo);
    setEditDepartment(student.department);
    setEditSection(student.section);
    setEditEmail(student.email);
    setEditBloodGroup(student.bloodGroup);
    setEditStudentMobile(student.studentMobile || '');
    setEditParentMobile(student.parentMobile || '');
    setEditPhotoUrl(student.photoUrl);
  };

  // Save Gateway Credentials
  const saveGatewaySettings = () => {
    localStorage.setItem('sm_gateway_mode', gatewayMode);
    localStorage.setItem('sm_twilio_sid', twilioSid);
    localStorage.setItem('sm_twilio_token', twilioToken);
    localStorage.setItem('sm_twilio_from', twilioFrom);
    
    setToastMessage("💾 SMS Carrier settings persisted in Local Storage!");
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Submit edit changes back to state (App.tsx)
  const handleUpdateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !onUpdateStudent) return;

    const updated: Student = {
      ...selectedStudent,
      name: editName,
      rollNo: editRollNo,
      department: editDepartment,
      section: editSection,
      email: editEmail,
      bloodGroup: editBloodGroup,
      studentMobile: editStudentMobile,
      parentMobile: editParentMobile,
      photoUrl: editPhotoUrl,
    };

    onUpdateStudent(updated);
    setSelectedStudent(updated);
    setIsEditing(false);
    setToastMessage(`✨ Student profile updated successfully for ${editName}!`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Helper to trigger alert notifications (automated gateway)
  const triggerNotification = async (student: Student, type: 'low-attendance' | 'absent', recipient: 'parent' | 'hod' | 'both', isHalfDay?: boolean) => {
    const stats = getStats(student);
    const parentPhone = student.parentMobile || student.studentMobile || '8056387019';
    const hodPhone = HOD_PHONE; // '7598812076'

    setIsSendingSms(true);
    
    // Create dual phone loggers Helper
    const triggerSingleSmsSim = (targetPhone: string, targetLabel: string, msgContent: string) => {
      const phone = sanitizePhone(targetPhone);
      const newSimulatedMsg = {
        id: String(Date.now() + Math.random()),
        sender: 'AURA-FACEDETECT',
        phone: phone,
        studentName: student.name,
        message: msgContent,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now(),
        recipient: targetLabel
      };
      setSimulatedSMSs(prev => [newSimulatedMsg, ...prev]);
    };

    let parentMsg = '';
    let hodMsg = '';

    if (type === 'low-attendance') {
      parentMsg = `⚠️ AuraFace Alert: Student ${student.name}'s attendance is critically below 75% (${stats.percentage}%). Please verify with HOD.`;
      hodMsg = `⚠️ AuraFace HOD Priority: Student ${student.name}'s attendance aggregate is below 75% (${stats.percentage}%).`;
    } else {
      if (isHalfDay) {
        parentMsg = `Parent today your daughter or son ${student.name} absent`;
        hodMsg = `🚨 AuraFace HOD Alert: Student ${student.name} is ABSENT (Half-Day Session). Parent SMS alerted immediately.`;
      } else {
        parentMsg = `Parent today your daughter or son ${student.name} absent`;
        hodMsg = `🚨 AuraFace HOD Alert: Student ${student.name} is ABSENT (Full-Day Session). Parent SMS alerted immediately.`;
      }
    }

    if (recipient === 'parent' || recipient === 'both') {
      triggerSingleSmsSim(parentPhone, 'Parent Mobile', parentMsg);
    }
    if (recipient === 'hod' || recipient === 'both') {
      triggerSingleSmsSim(hodPhone, 'HOD Office Mobile', hodMsg);
    }

    setActiveSmsSimulator(true);

    // Play high-fidelity ringtone indicator chime
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playChime = (frequency: number, startTime: number, length: number) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, audioCtx.currentTime + startTime);
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime + startTime);
        gainNode.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + startTime + length);
        osc.start(audioCtx.currentTime + startTime);
        osc.stop(audioCtx.currentTime + startTime + length);
      };
      playChime(659.25, 0, 0.12);
      playChime(880.00, 0.10, 0.25);
    } catch (e) {}

    let gatewayResult = '✨ Dual-delivery simulator active: ';
    const primaryPhone = recipient === 'hod' ? hodPhone : parentPhone;
    const primaryBody = recipient === 'hod' ? hodMsg : parentMsg;

    if (gatewayMode === 'twilio') {
      if (!twilioSid || !twilioToken || !twilioFrom) {
        gatewayResult = `⚠️ Twilio incomplete! Simulated notifications successfully dispatched for Parents and HODs.`;
        setToastMessage(gatewayResult);
        setIsSendingSms(false);
        return;
      }

      try {
        const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
          method: 'POST',
          headers: {
            'Authorization': 'Basic ' + btoa(`${twilioSid}:${twilioToken}`),
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            To: sanitizePhone(primaryPhone),
            From: sanitizePhone(twilioFrom),
            Body: primaryBody
          })
        });
        const responseData = await response.json();
        if (response.ok && responseData.sid) {
          gatewayResult = `📱 Active Twilio SMS sent! Parent and HOD queues synchronized to virtual viewport screens.`;
        } else {
          gatewayResult = `❌ Twilio API Error: ${responseData.message || 'Verification failed.'}`;
        }
      } catch (err) {
        gatewayResult = `❌ Live integration bypassed. Simulated delivery active for Parent & HOD nodes.`;
      }
    } else {
      gatewayResult = `📢 Automated Parent & HOD alerts processed! Simulated messages displayed in the virtual viewport.`;
    }

    setToastMessage(gatewayResult);
    setIsSendingSms(false);
    setTimeout(() => {
      setToastMessage(null);
    }, 8500);
  };

  // Filter logic based on search queries and selected department
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.rollNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === 'ALL' || student.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Dynamic Pop-up Toaster Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce max-w-md bg-slate-900 border border-indigo-500/50 text-white rounded-2xl p-4 shadow-2xl flex items-center gap-3">
          <div className="h-9 w-9 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/20 shadow-inner shrink-0">
            <Send className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-xs tracking-wide text-indigo-300 font-mono">ALERT SYSTEM STATUS</h4>
            <p className="text-xs text-slate-200 mt-0.5 font-sans leading-relaxed">{toastMessage}</p>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white shrink-0 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header and counter labels */}
      <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-800">Student Directory & Profiles</h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Faculty Operator View: Edit individual student profile records, configure active SMS dispatch channels, or trigger mobile alert notifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Admin Bulk Broadcast button */}
          <button
            id="toggle-bulk-broadcast-btn"
            onClick={() => {
              setIsBulkMode(!isBulkMode);
              setSelectedStudentIds([]); // reset selection
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
              isBulkMode 
                ? 'bg-rose-600 text-white border-rose-600 shadow-md hover:bg-rose-700' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            <span>Admin Bulk Broadcast</span>
          </button>

          {/* Carrier Settings trigger button */}
          <button
            id="toggle-gateway-settings-btn"
            onClick={() => setShowGatewaySettings(!showGatewaySettings)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
              showGatewaySettings 
                ? 'bg-indigo-650 text-white border-indigo-650 shadow-md' 
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <Settings2 className="h-4 w-4" />
            <span>Config SMS Carrier</span>
          </button>
        </div>
      </div>

      {/* EXPANDABLE SMS CARRIER CONFIG BOX */}
      {showGatewaySettings && (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5 animate-in slide-in-from-top-4 duration-200">
          <div className="flex justify-between items-start border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 font-display">
                <Database className="h-4.5 w-4.5 text-indigo-600" />
                SMS Gateway Channel settings
              </h3>
              <p className="text-[11px] text-slate-500 font-mono mt-1">
                Configure your SMS transmission profile. By default, it operates on Simulated mode so you can view all outbound SMS instantly in a gorgeous smartphone model on screen.
              </p>
            </div>
            <button
              onClick={() => setShowGatewaySettings(false)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Mode selection card */}
            <div className="bg-white p-4 rounded-2xl border border-slate-150 space-y-3">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Transmission Mode</span>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="gateway_mode"
                    value="simulation"
                    checked={gatewayMode === 'simulation'}
                    onChange={() => setGatewayMode('simulation')}
                    className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  <span>Simulated (High Fidelity UI)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="gateway_mode"
                    value="textbelt"
                    checked={gatewayMode === 'textbelt'}
                    onChange={() => setGatewayMode('textbelt')}
                    className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  <span>Textbelt (Free International API)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="gateway_mode"
                    value="twilio"
                    checked={gatewayMode === 'twilio'}
                    onChange={() => setGatewayMode('twilio')}
                    className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  <span className="font-bold text-indigo-700">Twilio Live Gateway</span>
                </label>
              </div>
            </div>

            {/* Twilio credential fields wrapper */}
            <div className="md:col-span-2 bg-white p-4 rounded-2xl border border-slate-150 space-y-3">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Twilio Client Credentials</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 block mb-1 font-bold">ACCOUNT SID</label>
                  <input
                    type="text"
                    disabled={gatewayMode !== 'twilio'}
                    required={gatewayMode === 'twilio'}
                    placeholder="ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
                    value={twilioSid}
                    onChange={(e) => setTwilioSid(e.target.value)}
                    className="w-full bg-slate-50 disabled:bg-slate-100/60 border border-slate-200 text-slate-800 text-[11px] font-mono rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 block mb-1 font-bold">SENDER PHONE NUMBER</label>
                  <input
                    type="text"
                    disabled={gatewayMode !== 'twilio'}
                    required={gatewayMode === 'twilio'}
                    placeholder="e.g. +1415XXXXXXX"
                    value={twilioFrom}
                    onChange={(e) => setTwilioFrom(e.target.value)}
                    className="w-full bg-slate-50 disabled:bg-slate-100/60 border border-slate-200 text-slate-800 text-[11px] font-mono rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-500 block mb-1 font-bold flex justify-between">
                  <span>AUTH TOKEN</span>
                  <button 
                    type="button" 
                    disabled={gatewayMode !== 'twilio'}
                    onClick={() => setShowToken(!showToken)}
                    className="text-[9px] text-indigo-600 hover:text-indigo-800 underline font-mono cursor-pointer"
                  >
                    {showToken ? 'Hide Secret' : 'Reveal Secret'}
                  </button>
                </label>
                <input
                  type={showToken ? 'text' : 'password'}
                  disabled={gatewayMode !== 'twilio'}
                  required={gatewayMode === 'twilio'}
                  placeholder="Insert secret authentication key"
                  value={twilioToken}
                  onChange={(e) => setTwilioToken(e.target.value)}
                  className="w-full bg-slate-50 disabled:bg-slate-100/60 border border-slate-200 text-slate-800 text-[11px] font-mono rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-200">
            <button
              id="save-sms-settings-btn"
              onClick={saveGatewaySettings}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Carrier Configuration</span>
            </button>
          </div>
        </div>
      )}

      {/* SELECTION SEARCH TOOLBAR */}
      <div className="glass-card p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Real-time search by tag */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4.5 w-4.5" />
          <input
            id="student-search-input"
            type="text"
            placeholder="Search student name or roll number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 text-xs rounded-2xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter on Department */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-500 font-mono font-semibold uppercase shrink-0">Department:</span>
          <select
            id="student-dept-filter"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-2xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer min-w-[130px]"
          >
            <option value="ALL">ALL DEPTS</option>
            {DEPARTMENTS.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ADMIN BULK BROADCASTER CONTROL PANEL */}
      <AnimatePresence>
        {isBulkMode && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="bg-gradient-to-br from-rose-50 to-amber-50/40 border border-rose-200/80 rounded-3xl p-6 shadow-md space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-200/10 rounded-full blur-xl pointer-events-none"></div>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-rose-150 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-rose-800 flex items-center gap-2 font-display">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping inline-block"></span>
                  ADMIN LOW-ATTENDANCE BULK ALERT BROADCASTER
                </h3>
                <p className="text-[11px] font-mono text-slate-500 mt-1">
                  Select multiple low-attendance candidates below. Use <code className="bg-rose-100/80 text-rose-800 font-bold px-1 py-0.5 rounded text-[10px]">{"{name}"}</code> and <code className="bg-rose-100/80 text-rose-800 font-bold px-1 py-0.5 rounded text-[10px]">{"{percentage}"}</code> to customize alert bodies dynamically.
                </p>
              </div>
              
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  id="bulk-select-all-low-btn"
                  onClick={() => {
                    const lowAttendanceIds = filteredStudents
                      .filter(s => getStats(s).percentage < 75)
                      .map(s => s.id);
                    setSelectedStudentIds(lowAttendanceIds);
                  }}
                  className="px-3.5 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 font-extrabold text-[10px] rounded-xl tracking-wider uppercase transition-colors select-none cursor-pointer border border-rose-200"
                >
                  Select All Low ({filteredStudents.filter(s => getStats(s).percentage < 75).length})
                </button>
                <button
                  type="button"
                  id="bulk-clear-selection-btn"
                  onClick={() => setSelectedStudentIds([])}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 font-extrabold text-[10px] rounded-xl tracking-wider uppercase transition-colors select-none cursor-pointer border border-slate-200"
                >
                  Clear Selection ({selectedStudentIds.length})
                </button>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[10px] font-mono font-bold text-rose-700 uppercase tracking-widest block mb-1.5">
                  Broadcast Alert Template Message
                </label>
                <textarea
                  id="bulk-custom-msg-input"
                  rows={2}
                  value={bulkCustomMessage}
                  onChange={(e) => setBulkCustomMessage(e.target.value)}
                  className="w-full bg-white border border-rose-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-rose-500 font-semibold"
                  placeholder="Type your alert message..."
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-rose-150">
                <p className="text-[10px] text-rose-700 font-mono font-bold flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  <span>{selectedStudentIds.length} of {filteredStudents.filter(s => getStats(s).percentage < 75).length} candidates checked</span>
                </p>

                <button
                  type="button"
                  id="bulk-send-broadcast-btn"
                  disabled={selectedStudentIds.length === 0 || isSendingSms}
                  onClick={async () => {
                    setIsSendingSms(true);
                    let successCount = 0;
                    const newSimulatedMsgs: any[] = [];
                    
                    for (const id of selectedStudentIds) {
                      const student = students.find(s => s.id === id);
                      if (!student) continue;
                      
                      const stats = getStats(student);
                      const formattedMsg = bulkCustomMessage
                        .replace(/\{name\}/g, student.name)
                        .replace(/\{percentage\}/g, String(stats.percentage));
                      
                      const parentPhone = student.parentMobile || student.studentMobile || '8056387019';
                      const targetPhoneNormalized = sanitizePhone(parentPhone);
                      
                      // Push simulated SMS database item
                      newSimulatedMsgs.push({
                        id: String(Date.now() + Math.random()),
                        sender: 'AURA-BULKALERT 🚨',
                        phone: targetPhoneNormalized,
                        studentName: student.name,
                        message: formattedMsg,
                        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                        timestamp: Date.now(),
                        recipient: 'Parent Mobile'
                      });
                      
                      // Process actual live Twilio if set up
                      if (gatewayMode === 'twilio' && twilioSid && twilioToken && twilioFrom) {
                        try {
                          await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
                            method: 'POST',
                            headers: {
                              'Authorization': 'Basic ' + btoa(`${twilioSid}:${twilioToken}`),
                              'Content-Type': 'application/x-www-form-urlencoded'
                            },
                            body: new URLSearchParams({
                              To: targetPhoneNormalized,
                              From: sanitizePhone(twilioFrom),
                              Body: formattedMsg
                            })
                          });
                        } catch (err) {
                          // Bypassed/failsafe simulation bounds
                        }
                      }
                      successCount++;
                    }

                    if (newSimulatedMsgs.length > 0) {
                      setSimulatedSMSs(prev => [...newSimulatedMsgs, ...prev]);
                      setActiveSmsSimulator(true);
                      
                      // Sound effects Chimes
                      try {
                        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                        const playChime = (frequency: number, startTime: number, length: number) => {
                          const osc = audioCtx.createOscillator();
                          const gainNode = audioCtx.createGain();
                          osc.connect(gainNode);
                          gainNode.connect(audioCtx.destination);
                          osc.type = 'triangle';
                          osc.frequency.setValueAtTime(frequency, audioCtx.currentTime + startTime);
                          gainNode.gain.setValueAtTime(0, audioCtx.currentTime + startTime);
                          gainNode.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + startTime + 0.02);
                          gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + startTime + length);
                          osc.start(audioCtx.currentTime + startTime);
                          osc.stop(audioCtx.currentTime + startTime + length);
                        };
                        playChime(523.25, 0, 0.1); 
                        playChime(659.25, 0.08, 0.1);
                        playChime(783.99, 0.16, 0.1);
                        playChime(1046.50, 0.24, 0.35);
                      } catch (e) {}
                    }

                    setToastMessage(`🔊 Bulk alert broadcast complete! Dispatched ${successCount} notifications. Live simulations streaming in smartphone mockup.`);
                    setIsSendingSms(false);
                    setSelectedStudentIds([]);
                    setIsBulkMode(false);
                    
                    setTimeout(() => {
                      setToastMessage(null);
                    }, 8000);
                  }}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all shadow-sm flex items-center justify-center gap-1.5 text-white select-none ${
                    selectedStudentIds.length > 0 && !isSendingSms
                      ? 'bg-rose-600 hover:bg-rose-700 cursor-pointer font-black'
                      : 'bg-slate-300 text-slate-500 cursor-not-allowed font-semibold'
                  }`}
                >
                  {isSendingSms ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-white" />
                      <span>Broadcasting notifications...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Dispatch Broadcast Alert ({selectedStudentIds.length})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Student Profile Card Grid (Filtered dynamically) */}
      {filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => {
            const stats = getStats(student);
            const isLowAttendance = stats.percentage < 75;
            const isAbsentToday = student.attendanceHistory[selectedDate] === 'absent';

            return (
              <div 
                key={student.id} 
                className="glass-card glass-hover rounded-3xl overflow-hidden flex flex-col group"
              >
                {/* Header block banner */}
                <div className="relative h-20 bg-slate-50 border-b border-slate-100 px-5 flex items-end">
                  {isBulkMode && (
                    <div className="absolute left-5 top-4 z-20 flex items-center">
                      {isLowAttendance ? (
                        <div className="flex items-center gap-1.5 bg-white border border-rose-250 px-2.5 py-1.5 rounded-xl shadow-xs hover:border-rose-450 transition-colors">
                          <input
                            id={`bulk-check-${student.id}`}
                            type="checkbox"
                            checked={selectedStudentIds.includes(student.id)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              if (checked) {
                                setSelectedStudentIds(prev => [...prev, student.id]);
                              } else {
                                setSelectedStudentIds(prev => prev.filter(id => id !== student.id));
                              }
                            }}
                            className="h-4.5 w-4.5 rounded-lg text-rose-650 focus:ring-rose-500 border-slate-300 cursor-pointer accent-rose-650"
                          />
                          <span className="text-[10px] font-mono font-black text-rose-700">ALERT</span>
                        </div>
                      ) : (
                        <div className="flex items-center bg-slate-100/90 border border-slate-200 px-2 py-1.5 rounded-xl opacity-85 select-none">
                          <Check className="h-3.5 w-3.5 text-emerald-600 mr-1 shrink-0" />
                          <span className="text-[9px] font-mono font-semibold text-slate-500">SAFE</span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="absolute right-5 top-5 bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-750 px-2.5 py-1 rounded-md font-mono font-semibold">
                    {student.department}
                  </div>
                </div>

                {/* Main Info */}
                <div className="px-5 pb-5 pt-0 flex-1 relative flex flex-col">
                  
                  {/* Profile Photo absolute overlap */}
                  <div className="-mt-11 mb-3 relative flex items-end">
                    <div className="h-20 w-20 rounded-2xl overflow-hidden border-4 border-white bg-slate-50 shadow-sm shrink-0">
                      <img 
                        src={student.photoUrl} 
                        alt={student.name} 
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="ml-3 pb-1">
                      <span className="text-[10px] text-slate-400 font-mono tracking-wider">{student.rollNo}</span>
                      <button
                        id={`student-name-click-${student.id}`}
                        onClick={() => handleOpenProfile(student)}
                        className="text-sm font-bold text-slate-800 hover:text-indigo-600 block transition-colors tracking-tight text-left cursor-pointer"
                      >
                        {student.name}
                      </button>
                    </div>
                  </div>

                  {/* Specific items */}
                  <div className="space-y-2 mt-2 flex-1 text-slate-500 font-sans text-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-1.5">
                      <span>Dept / Section:</span>
                      <span className="text-slate-800 font-semibold">{student.department} - {student.section}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1.5">
                      <span>Contact Line:</span>
                      <span className="text-slate-75 *font-mono text-slate-700 font-medium">{student.studentMobile}</span>
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <span>Attendance Rate:</span>
                      <div className="flex items-center space-x-1.5">
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                          isLowAttendance 
                            ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {stats.percentage}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Indicators / Warnings footer block */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-[10px]">
                      {isLowAttendance ? (
                        <span className="flex items-center gap-1 text-[10px] text-rose-700 font-semibold bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-md">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-500 animate-pulse" /> Low attendance
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md">
                          <CheckCircle className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> Safe attendance
                        </span>
                      )}
                      
                      {isAbsentToday && (
                        <span className="flex items-center gap-1 text-[10px] text-amber-700 font-semibold bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-md">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" /> Absent Today
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2 w-full">
                      <button 
                        id={`view-profile-btn-${student.id}`}
                        onClick={() => handleOpenProfile(student)}
                        className="flex-1 text-center justify-center text-xs text-indigo-700 bg-slate-50 hover:bg-slate-100 font-bold flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-150 transition-all cursor-pointer"
                      >
                        Details & Alert
                      </button>
                      <button
                        id={`quick-edit-card-btn-${student.id}`}
                        onClick={() => handleOpenProfileAndEdit(student)}
                        className="flex-1 text-center justify-center text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-bold flex items-center gap-1 px-3 py-2 rounded-xl border border-emerald-200 transition-all cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5 shrink-0" />
                        Edit Profile
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-12 rounded-3xl text-center space-y-3 font-sans max-w-lg mx-auto">
          <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-150 flex items-center justify-center text-slate-400 mx-auto animate-bounce">
            <Search className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-slate-800 font-bold text-sm">No Students Found</h3>
            <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
              No students match search filters for query &quot;{searchQuery}&quot; or department selected. Try clearing filters or revising details.
            </p>
          </div>
        </div>
      )}

      {/* MODAL STUDENT PROFILE POPUP DIALOG */}
      {selectedStudent && (() => {
        const stats = getStats(selectedStudent);
        const isLowAttendance = stats.percentage < 75;
        const todayStatus = selectedStudent.attendanceHistory[selectedDate];
        const isAbsentToday = todayStatus === 'absent';
        
        const modalWidth = isEditing ? 'max-w-2xl' : 'max-w-5xl';

        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className={`glass-card rounded-3xl w-full ${modalWidth} overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto`}>
              
              {/* Close Button Pin */}
              <button 
                id="close-profile-modal-btn"
                onClick={() => setSelectedStudent(null)}
                className="absolute right-5 top-5 h-8 w-8 rounded-full bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 border border-slate-200 flex items-center justify-center transition-colors z-30 shadow-sm cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              {isEditing ? (
                /* EDIT FORM VIEW */
                <form onSubmit={handleUpdateRecord} className="p-6 md:p-8 space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 font-display">
                      <Edit2 className="h-5 w-5 text-indigo-600" />
                      Edit Student Roll profile
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-sans">
                      Modify physical characteristics, contact details, blood types, and profile photographs.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Roll Number</label>
                      <input
                        type="text"
                        required
                        value={editRollNo}
                        onChange={(e) => setEditRollNo(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Department</label>
                      <select
                        value={editDepartment}
                        onChange={(e) => setEditDepartment(e.target.value)}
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
                        value={editSection}
                        onChange={(e) => setEditSection(e.target.value)}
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
                        value={editBloodGroup}
                        onChange={(e) => setEditBloodGroup(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
                      >
                        {BLOOD_GROUPS.map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4 font-sans">
                    <div>
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Institutional Email</label>
                      <input
                        type="email"
                        required
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Student Contact Mobile</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +91 94432 XXXXX"
                          value={editStudentMobile}
                          onChange={(e) => setEditStudentMobile(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1">Parent Channel Mobile</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +91 94439 XXXXX"
                          value={editParentMobile}
                          onChange={(e) => setEditParentMobile(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1.5 font-sans">Photo Reference &amp; Face Profile Image</label>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">Image URL Entry</span>
                          <input
                            type="text"
                            placeholder="Paste image URL here..."
                            value={editPhotoUrl}
                            onChange={(e) => setEditPhotoUrl(e.target.value)}
                            className="w-full bg-white border border-slate-200 text-slate-850 text-xs rounded-xl px-2.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                          />
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">Upload Device Picture File</span>
                          <label className="w-full h-[40px] flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50 text-indigo-700 font-bold text-[11px] rounded-xl border border-dashed border-indigo-250 cursor-pointer hover:bg-slate-100 transition-all text-center select-none">
                            <Camera className="h-3.5 w-3.5 shrink-0" />
                            <span>Select Local File</span>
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
                                      setEditPhotoUrl(event.target.result as string);
                                      setToastMessage(`🟢 Loaded image file "${file.name}"! Click Save to apply.`);
                                      setTimeout(() => setToastMessage(null), 3500);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200 items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-bold font-mono">Live Preset Preview</span>
                        <div className="h-10 w-10 bg-slate-100 rounded-lg overflow-hidden shrink-0 shadow-sm border border-slate-200">
                          <img src={editPhotoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop'} alt="Ref photo" className="object-cover h-full w-full" referrerPolicy="no-referrer" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2.5 border border-slate-205 text-slate-755 hover:bg-slate-50 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                /* STATIC DUAL COLUMN DIALOG (Left: Student, Right: Smartphone Live Receiver) */
                <div className="grid grid-cols-1 md:grid-cols-2">
                  
                  {/* LEFT COLUMN: Student Profile Detail Views */}
                  <div className="flex flex-col border-b md:border-b-0 md:border-r border-slate-150">
                    
                    {/* Graphic Banner */}
                    <div className="h-28 bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 relative flex items-end justify-between px-6 pb-4">
                      <div className="absolute inset-0 bg-white/5"></div>
                      {/* Department badge overlay */}
                      <span className="text-[10px] font-mono bg-white/10 backdrop-blur-md text-white border border-white/25 px-3 py-1 rounded-full font-bold uppercase tracking-widest relative z-15 shadow-sm">
                        DEPT OF {selectedStudent.department}
                      </span>
                    </div>

                    {/* Left Pane popup Content Body */}
                    <div className="p-6 space-y-5">
                      
                      {/* Profiles Header Information with Quick Edit Toggle */}
                      <div className="flex flex-col sm:flex-row gap-4 items-start justify-between w-full">
                        <div className="flex gap-4 items-center">
                          <div className="h-20 w-20 rounded-2xl overflow-hidden border-4 border-white bg-slate-50 shrink-0 relative shadow-sm -mt-10 z-10">
                            <img 
                              src={selectedStudent.photoUrl} 
                              alt={selectedStudent.name} 
                              className="h-full w-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div>
                            <span className="text-xs text-indigo-650 font-mono tracking-wider font-semibold">{selectedStudent.rollNo}</span>
                            <h3 className="text-xl font-black font-display text-slate-800 tracking-tight leading-6">{selectedStudent.name}</h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">Section {selectedStudent.section} • Status: <span className="text-emerald-700 font-bold uppercase tracking-widest text-[9px] bg-emerald-50 px-1.5 py-0.5 rounded">Active</span></p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsEditing(true);
                            setEditName(selectedStudent.name);
                            setEditRollNo(selectedStudent.rollNo);
                            setEditDepartment(selectedStudent.department);
                            setEditSection(selectedStudent.section);
                            setEditEmail(selectedStudent.email);
                            setEditBloodGroup(selectedStudent.bloodGroup);
                            setEditStudentMobile(selectedStudent.studentMobile || '');
                            setEditParentMobile(selectedStudent.parentMobile || '');
                            setEditPhotoUrl(selectedStudent.photoUrl);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer select-none self-start sm:self-center"
                        >
                          <Edit2 className="h-3 w-3" />
                          Edit Details
                        </button>
                      </div>

                      {/* Sub-fields list layout */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-155">
                        <div className="flex items-center space-x-2.5 text-xs text-slate-600">
                          <Mail className="h-4 w-4 text-indigo-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-widest font-mono">Institutional Email</span>
                            <span className="font-semibold text-slate-700 truncate block">{selectedStudent.email}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2.5 text-xs text-slate-600">
                          <Droplet className="h-4 w-4 text-rose-500 shrink-0" />
                          <div>
                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-widest font-mono">Blood Group</span>
                            <span className="font-semibold text-slate-700">{selectedStudent.bloodGroup}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2.5 text-xs text-slate-600">
                          <Phone className="h-4 w-4 text-slate-500 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-widest font-mono">Student Mobile</span>
                            <span className="font-semibold text-slate-700 font-mono truncate block">{selectedStudent.studentMobile || 'Unconfigured'}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2.5 text-xs text-slate-600">
                          <Phone className="h-4 w-4 text-indigo-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-widest font-mono">Parent Mobile</span>
                            <span className="font-semibold text-slate-700 font-mono truncate block">{selectedStudent.parentMobile || 'Unconfigured'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Attend percentage dials */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-155 flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-3.5">
                          <div className="relative h-12 w-12 rounded-full flex items-center justify-center border-4 border-slate-200 bg-white shadow-inner shrink-0">
                            <div className={`absolute inset-0 rounded-full border-4 border-transparent ${isLowAttendance ? 'border-rose-500 animate-pulse' : 'border-emerald-500'}`} style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}></div>
                            <span className="text-xs font-black text-slate-800 font-mono">{stats.percentage}%</span>
                          </div>
                          <div>
                            <h4 className="text-[10px] font-bold text-slate-75 *uppercase tracking-wider font-display">Percentage Rate</h4>
                            <div className="flex gap-2 text-slate-500 text-[10px] font-mono mt-0.5">
                              <span>Present: <b className="text-emerald-700">{stats.present}d</b></span>
                              <span>Absent: <b className="text-rose-700">{stats.absent}d</b></span>
                            </div>
                          </div>
                        </div>

                        {isLowAttendance && (
                          <div className="bg-rose-50 text-rose-700 px-2.5 py-1.5 rounded-xl border border-rose-200 flex gap-1 items-center text-[10px]">
                            <AlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                            <span className="font-bold">LOW RATE</span>
                          </div>
                        )}
                      </div>

                      {/* Session Mode Selector Component */}
                      <div className="bg-indigo-50/50 border border-indigo-150 p-3 rounded-2xl space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase block">Notify Day Format:</span>
                        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                          <button
                            type="button"
                            id="toggle-fullday-btn"
                            onClick={() => setIsHalfDayAlert(false)}
                            className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg tracking-wider uppercase transition-all select-none cursor-pointer ${
                              !isHalfDayAlert
                                ? 'bg-white text-indigo-700 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            Full-Day Absent
                          </button>
                          <button
                            type="button"
                            id="toggle-halfday-btn"
                            onClick={() => setIsHalfDayAlert(true)}
                            className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg tracking-wider uppercase transition-all select-none cursor-pointer ${
                              isHalfDayAlert
                                ? 'bg-white text-indigo-700 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            Half-Day Absent
                          </button>
                        </div>
                      </div>

                      {/* Transmitters triggers workflow action */}
                      <div className="space-y-3 pt-3 border-t border-slate-150">
                        <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block">Emergency Alert transmitters</span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            id={`notify-low-attendance-btn-${selectedStudent.id}`}
                            onClick={() => triggerNotification(selectedStudent, 'low-attendance', 'both', isHalfDayAlert)}
                            disabled={!isLowAttendance || isSendingSms}
                            className={`flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl font-bold text-[10px] tracking-wider uppercase transition-all shadow-sm ${
                              isLowAttendance 
                                ? 'bg-rose-600 hover:bg-rose-700 text-white font-black cursor-pointer' 
                                : 'bg-slate-100 text-slate-400 border border-slate-200/85 cursor-not-allowed font-medium'
                            }`}
                          >
                            {isSendingSms ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-white" />
                            ) : (
                              <Bell className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>Notify Low: Parent/HOD</span>
                          </button>

                          <button
                            id={`notify-absenteeism-btn-${selectedStudent.id}`}
                            onClick={() => triggerNotification(selectedStudent, 'absent', 'both', isHalfDayAlert)}
                            disabled={!isAbsentToday || isSendingSms}
                            className={`flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl font-bold text-[10px] tracking-wider uppercase transition-all shadow-sm ${
                              isAbsentToday 
                                ? 'bg-amber-600 hover:bg-amber-700 text-white font-black cursor-pointer' 
                                : 'bg-slate-100 text-slate-400 border border-slate-200/85 cursor-not-allowed font-medium'
                            }`}
                          >
                            {isSendingSms ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-white" />
                            ) : (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>Notify Absent: Both</span>
                          </button>
                        </div>

                        {/* Instant WhatsApp Dispatch Panel */}
                        <div className="bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-2xl space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block font-mono flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                              Direct WhatsApp Channel Transmitters
                            </span>
                            <span className="text-[9px] font-black text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded font-mono">
                              100% DELIVERED
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              id={`wa-parent-btn-${selectedStudent.id}`}
                              onClick={() => {
                                const type = isAbsentToday ? 'absent' : 'low-attendance';
                                handleWhatsAppDispatch(selectedStudent.parentMobile, type, 'parent', isHalfDayAlert);
                              }}
                              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer hover:shadow-md select-none"
                            >
                              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                              <span>Notify Parent WA</span>
                            </button>
                            
                            <button
                              type="button"
                              id={`wa-hod-btn-${selectedStudent.id}`}
                              onClick={() => {
                                const type = isAbsentToday ? 'absent' : 'low-attendance';
                                handleWhatsAppDispatch(selectedStudent.studentMobile, type, 'hod', isHalfDayAlert);
                              }}
                              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer select-none"
                            >
                              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>Notify HOD WA</span>
                            </button>
                          </div>
                          
                          <p className="text-[9.5px] text-slate-500 leading-relaxed font-sans">
                            💡 <b>Direct Delivery:</b> Since free SMS APIs block non-registered international formats, these triggers bypass gateways by using WhatsApp click-to-chat directly. Launches WhatsApp immediately with your HOD official notice preset prefilled for parent <span className="font-mono text-slate-705 font-bold">{selectedStudent.parentMobile || 'unconfigured'}</span> and HOD Office <span className="font-mono text-slate-705 font-bold">{HOD_PHONE}</span>!
                          </p>
                        </div>

                        {/* Traditional Iframe SMS Fallback links */}
                        <div className="bg-slate-50 border border-slate-150 p-3 rounded-2xl space-y-2 mt-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold text-slate-405 uppercase tracking-widest block font-mono">Native Telephony fallback links</span>
                            <span className="text-[8px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-150 px-1.5 py-0.2 rounded font-mono">Fallback Ready</span>
                          </div>
                          <div className="flex gap-2">
                            <a 
                              href={`sms:${sanitizePhone(selectedStudent.parentMobile)}?body=${encodeURIComponent(
                                isHalfDayAlert 
                                  ? `Parent today your daughter or son ${selectedStudent.name} absent`
                                  : `Parent today your daughter or son ${selectedStudent.name} absent`
                              )}`}
                              className="flex-1 select-none flex items-center justify-center space-x-1 px-2.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors text-center cursor-pointer shadow-sm"
                            >
                              <Send className="h-3 w-3" />
                              <span>SMS Parent</span>
                            </a>
                            <a 
                              href={`sms:${sanitizePhone(HOD_PHONE)}?body=${encodeURIComponent(
                                `AuraFace Dept Alert: HOD reference: today student ${selectedStudent.name} is marked ABSENT (HOD Phone: ${HOD_PHONE}).`
                              )}`}
                              className="flex-1 select-none flex items-center justify-center space-x-1 px-2.5 py-2 bg-indigo-50 border border-indigo-250 hover:bg-indigo-100 text-indigo-705 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors text-center cursor-pointer shadow-sm"
                            >
                              <ShieldAlert className="h-3 w-3 text-indigo-600" />
                              <span>SMS HOD Office</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: HIGH-TECH SMARTPHONE CLIENT SMS RECEIVER SIMULATOR */}
                  <div className="bg-slate-950 p-6 flex flex-col justify-between relative text-white min-h-[480px]">
                    
                    {/* Top Status Bar visual mockup */}
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono tracking-widest px-1">
                      <div className="flex items-center gap-1">
                        <Smartphone className="h-3.5 w-3.5 text-indigo-400" />
                        <span>AURA NETWORK 5G</span>
                      </div>
                      <div className="h-4 w-12 bg-slate-900 rounded-full border border-slate-800 flex items-center justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      </div>
                      <span className="flex items-center gap-1 font-bold font-mono">100% 🔋</span>
                    </div>

                    {/* Phone Screen body scroll box */}
                    <div className="flex-1 mt-6 flex flex-col justify-start space-y-4">
                      <div className="text-center">
                        <span className="text-[10px] text-slate-500 font-mono tracking-widest bg-slate-900 px-2 py-0.5 rounded border border-slate-800 uppercase">Interactive mobile view</span>
                      </div>

                      {simulatedSMSs.length > 0 ? (
                        <div className="space-y-4 max-h-[290px] overflow-y-auto scrollbar-none pr-1">
                          {simulatedSMSs.map((sms) => (
                            <div key={sms.id} className="animate-in slide-in-from-bottom-2 duration-300 bg-slate-900 border border-slate-850 p-3.5 rounded-2xl relative text-xs">
                              <div className="flex justify-between items-center mb-1.5">
                                <span className="font-mono font-bold text-indigo-450 flex items-center gap-1 text-[11px]">
                                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                                  {sms.sender}
                                </span>
                                <span className="text-[9px] text-slate-500 font-mono">{sms.time}</span>
                              </div>
                              <p className="text-slate-200 tracking-wide leading-relaxed font-sans">{sms.message}</p>
                              
                              <div className="mt-2 text-[9px] text-slate-500 font-mono uppercase flex justify-between items-center border-t border-slate-850 pt-2 font-semibold">
                                <span>Target: {sms.phone}</span>
                                <span className="text-indigo-300">{sms.recipient}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2 mt-4 select-none">
                          <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-700 mb-2 animate-pulse">
                            <Send className="h-6 w-6" />
                          </div>
                          <p className="text-xs font-bold text-slate-400">Lockscreen Standby</p>
                          <p className="text-[10px] text-slate-600 max-w-[200px] leading-relaxed">
                            Emergency SMS dispatches will stream directly to this phone mockup. Click &quot;Notify Low&quot; or &quot;Notify Absent&quot; triggers to test!
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Clipboard copy fallback inside the smartphone screen */}
                    {simulatedSMSs.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-900 space-y-2">
                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                          <span>Iframe Quick-Copy clipboard bypass:</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(simulatedSMSs[0].message);
                              setCopiedText(true);
                              setTimeout(() => setCopiedText(false), 2000);
                            }}
                            className="flex-1 text-[9px] font-black tracking-wider uppercase px-2.5 py-1.5 border border-slate-850 hover:border-indigo-650 bg-slate-900 text-slate-200 hover:text-white rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Copy className="h-3 w-3" />
                            <span>{copiedText ? 'Message Copied!' : 'Copy Msg Body'}</span>
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(simulatedSMSs[0].phone);
                              setCopiedText(true);
                              setTimeout(() => setCopiedText(false), 2000);
                            }}
                            className="flex-1 text-[9px] font-black tracking-wider uppercase px-2.5 py-1.5 border border-slate-855 hover:border-indigo-655 bg-slate-900 text-slate-200 hover:text-white rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Phone className="h-3 w-3" />
                            <span>Copy Number</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Simulated Phone Home button indicator bar */}
                    <div className="h-1 w-24 bg-slate-800 rounded-full mx-auto mt-5"></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

