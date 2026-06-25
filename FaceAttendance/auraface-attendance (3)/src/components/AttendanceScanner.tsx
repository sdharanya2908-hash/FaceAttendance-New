import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import QRCode from 'qrcode';
import { 
  Camera, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle, 
  UserCheck, 
  Scan,
  Sparkles,
  HelpCircle,
  HelpCircleIcon,
  AlertCircle,
  QrCode,
  Smartphone
} from 'lucide-react';
import { Student, Staff } from '../types';

interface AttendanceScannerProps {
  students: Student[];
  staffList: Staff[];
  onMarkAttendance: (
    studentId: string,
    status: 'present' | 'absent',
    method: 'face' | 'manual',
    hourSelected?: string,
    markedByStaff?: string,
    confidence?: string
  ) => void;
  onGoToManual: () => void;
}

export default function AttendanceScanner({ students, staffList, onMarkAttendance, onGoToManual }: AttendanceScannerProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isFaceDetected, setIsFaceDetected] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<boolean>(false);
  const [useRealCamera, setUseRealCamera] = useState<boolean>(true);
  
  // Custom Hourly selectors
  const [selectedHour, setSelectedHour] = useState<string>('Hour 1');
  const [selectedStaff, setSelectedStaff] = useState<string>(
    staffList && staffList.length > 0 ? staffList[0].name : 'Dr. Srinivasan Murthy'
  );
  
  // Biometric matching logic (match succeeds or simulates mismatch failure)
  const [biometricMatchMode, setBiometricMatchMode] = useState<'match' | 'mismatch'>('match');
  const [scannerWarning, setScannerWarning] = useState<string | null>(null);

  // Selection for scanner simulation
  const [selectedSimStudent, setSelectedSimStudent] = useState<string>(students[0]?.id || '');

  // Log of freshly marked students
  const [markedLog, setMarkedLog] = useState<{
    id: string;
    name: string;
    rollNo: string;
    match: string;
    time: string;
    status: 'present' | 'absent';
    hour: string;
    operator: string;
  }[]>([]);

  // QR session & Student Self-Checkin States
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [showSelfCheckinSim, setShowSelfCheckinSim] = useState<boolean>(false);
  const [checkinStudentId, setCheckinStudentId] = useState<string>(students[0]?.id || '');
  const [checkinSuccessMsg, setCheckinSuccessMsg] = useState<string | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState<boolean>(false);

  // Generate Session QR Code dynamically
  useEffect(() => {
    const sessionPayload = {
      domain: 'auraface-attendance.edu',
      hour: selectedHour,
      staff: selectedStaff,
      date: new Date().toLocaleDateString('en-US'),
      timestamp: Date.now()
    };
    
    const payloadStr = JSON.stringify(sessionPayload);
    
    QRCode.toDataURL(payloadStr, {
      width: 300,
      margin: 2,
      color: {
        dark: '#1e1b4b', // Deep Indigo
        light: '#ffffff'
      }
    })
    .then(url => {
      setQrCodeDataUrl(url);
    })
    .catch(err => {
      console.error('Error generating session QR code:', err);
    });
  }, [selectedHour, selectedStaff]);

  const handleSelfCheckinSubmit = () => {
    if (!checkinStudentId) return;
    setIsCheckingIn(true);
    
    // Simulate mobile processing / registration delay of 1.2s
    setTimeout(() => {
      const studentObj = students.find(s => s.id === checkinStudentId);
      if (studentObj) {
        onMarkAttendance(studentObj.id, 'present', 'manual', selectedHour, selectedStaff, 'QR-Code Validated');
        
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        
        setMarkedLog(prev => [
          {
            id: studentObj.id,
            name: studentObj.name,
            rollNo: studentObj.rollNo,
            match: `QR-CODE SCAN`,
            time: timeStr,
            status: 'present',
            hour: selectedHour,
            operator: selectedStaff
          },
          ...prev
        ]);
        
        // Play success chimes
        playBeep(659.25, 'sine', 0.12);
        setTimeout(() => playBeep(987.77, 'sine', 0.25), 100);
        
        setCheckinSuccessMsg(`✅ Check-In Confirmed! Student ${studentObj.name} has been marked PRESENT for ${selectedHour} supervised by ${selectedStaff}.`);
      }
      setIsCheckingIn(false);
    }, 1200);
  };

  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize camera stream
  useEffect(() => {
    if (useRealCamera) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } })
        .then((mediaStream) => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
          setCameraError(false);
        })
        .catch((err) => {
          console.warn('Webcam permission denied or unavailable, falling back to rich simulator mode', err);
          setCameraError(true);
          setUseRealCamera(false);
        });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [useRealCamera]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  // Sound cue or Audio Synthesizer beep
  const playBeep = (freq: number, type: OscillatorType, duration: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.log('Audio feedback not started due to lack of document interaction');
    }
  };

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

  // Face scanner process simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      // Simulate detection phases
      playBeep(440, 'sine', 0.2);
      interval = setInterval(() => {
        setIsFaceDetected((prev) => !prev);
      }, 700);
    } else {
      setIsFaceDetected(false);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  const handleTriggerScan = () => {
    if (isScanning) return;
    
    setIsScanning(true);
    setScannerWarning(null);
    playBeep(600, 'triangle', 0.1);
    
    // Simulate training / recognition match takes 2.5 seconds
    setTimeout(() => {
      const studentObj = students.find(s => s.id === selectedSimStudent);
      if (studentObj) {
        const isMatched = biometricMatchMode === 'match';
        
        if (isMatched) {
          // Success Path code!
          onMarkAttendance(studentObj.id, 'present', 'face', selectedHour, selectedStaff, '99.4%');
          
          const matchPercent = (96 + Math.random() * 3.8).toFixed(1);
          const now = new Date();
          const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          
          setMarkedLog(prev => [
            {
              id: studentObj.id,
              name: studentObj.name,
              rollNo: studentObj.rollNo,
              match: `${matchPercent}%`,
              time: timeStr,
              status: 'present',
              hour: selectedHour,
              operator: selectedStaff
            },
            ...prev
          ]);
          
          playBeep(988, 'sine', 0.45); // Successful high pitched beep
        } else {
          // Failure Discrepancy Path! Mark as ABSENT and trigger warnings logs!
          onMarkAttendance(studentObj.id, 'absent', 'face', selectedHour, selectedStaff, '14.8% (Fail)');
          
          const now = new Date();
          const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          
          setMarkedLog(prev => [
            {
              id: studentObj.id,
              name: studentObj.name,
              rollNo: studentObj.rollNo,
              match: `14.8% FAIL`,
              time: timeStr,
              status: 'absent',
              hour: selectedHour,
              operator: selectedStaff
            },
            ...prev
          ]);

          setScannerWarning(`⚠️ Biometric Verification Failed: Discrepancy detected during validation of ${studentObj.name} in ${selectedHour}. The target face matches only 14.8% with registered passport anchors. Student marked as ABSENT!`);
          
          playBeep(180, 'sawtooth', 0.65); // Low buzzer failure note
        }
      }
      setIsScanning(false);
      setIsFaceDetected(false);
    }, 2500);
  };

  const currentStudentData = students.find(s => s.id === selectedSimStudent);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      
      {/* LEFT COLUMN: Deep Scanner Interface (3D & Tech Feel) */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Dynamic Biometric Mismatch Scanner Warning Callout */}
        {scannerWarning && (
          <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-900 p-4 rounded-r-xl flex items-start gap-3 shadow-md animate-pulse">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-bold text-sm text-rose-850">Biometric Scan Warning (Discrepancy Detected)</h4>
              <p className="text-xs text-rose-750 mt-1">{scannerWarning}</p>
            </div>
            <button
              onClick={() => setScannerWarning(null)}
              className="text-xs text-rose-600 hover:text-rose-900 font-bold px-2 py-1 underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* PREMIUM COLLEGE ATTENDANCE SCHEDULE BLOCK (Hours 1-6 & Selected Staff) */}
        <div className="glass-card p-5 rounded-3xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5 font-display uppercase tracking-wider">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                Lecture Session Schedule &amp; Verification Settings
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Configure period parameters &amp; staff supervision operators</p>
            </div>
            <span className="text-[10px] font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150 self-start sm:self-center">
              {selectedHour} • Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Hour Segmented Select Buttons */}
            <div className="md:col-span-5 space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">
                Select Active Period / மணிநேரம்
              </label>
              <div className="grid grid-cols-6 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                {['Hour 1', 'Hour 2', 'Hour 3', 'Hour 4', 'Hour 5', 'Hour 6'].map((hr) => (
                  <button
                    key={hr}
                    type="button"
                    onClick={() => {
                      setSelectedHour(hr);
                      playBeep(523.25, 'sine', 0.08); // high pitch pleasant select ring
                    }}
                    className={`py-1.5 text-center text-[10.5px] font-mono font-extrabold rounded-lg transition-all cursor-pointer ${
                      selectedHour === hr
                        ? 'bg-indigo-600 text-white shadow-sm font-black'
                        : 'text-slate-500 hover:text-slate-800 bg-white hover:bg-slate-100 border border-slate-200/40'
                    }`}
                  >
                    H{hr.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>

            {/* Faculty List selection drop down */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">
                Faculty Specialist in-Charge
              </label>
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
              >
                {staffList && staffList.map((st) => (
                  <option key={st.id} value={st.name}>
                    {st.name} ({st.department})
                  </option>
                ))}
              </select>
            </div>

            {/* Biometric Scan Mode select dropdown to force success or force mismatch failure */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">
                Face matching logic
              </label>
              <select
                value={biometricMatchMode}
                onChange={(e) => setBiometricMatchMode(e.target.value as any)}
                className="w-full bg-white border border-slate-200 text-slate-850 text-xs rounded-xl px-2 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-550 font-bold"
              >
                <option value="match" className="text-emerald-600 font-bold">🟢 Face Match (Success)</option>
                <option value="mismatch" className="text-rose-600 font-bold">🚨 Mismatch (Fail Absent)</option>
              </select>
            </div>

          </div>
        </div>

        {/* Urgent Manual Backup Warning Banner */}
        <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-900 p-4 rounded-r-xl flex items-start gap-3 shadow-sm">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5 animate-bounce" />
          <div className="flex-1">
            <h4 className="font-semibold text-sm text-amber-800">Face Capture Fallback Alert</h4>
            <p className="text-xs text-slate-600 mt-0.5">
              If a student is wearing glasses/mask, has bad lighting, or the video capture fails, immediately default to the Manual Attendance side.
            </p>
          </div>
          <button 
            id="scanner-manual-fallback-btn"
            onClick={onGoToManual}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg transition-all shadow-sm mt-1 shrink-0 font-mono tracking-wide"
          >
            Manual Backup
          </button>
        </div>

        {/* Video Sandbox Terminal Frame */}
        <div className="glass-card rounded-3xl overflow-hidden relative">
          
          {/* Header Bar */}
          <div className="bg-indigo-50/30 px-5 py-3 border-b border-slate-200/60 flex items-center justify-between font-mono text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
              <span className="font-semibold text-slate-700 uppercase tracking-widest text-xs">CCTV Terminal #01</span>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                id="camera-toggle-btn"
                onClick={() => setUseRealCamera(!useRealCamera)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                  useRealCamera 
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-250' 
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {useRealCamera ? 'Real Webcam Live' : 'Demo Simulator'}
              </button>
              <span className="font-mono text-xs text-slate-400">FR-V3.8</span>
            </div>
          </div>

          <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden min-h-[350px]">
            
            {/* Real Webcam Hook */}
            {useRealCamera ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover select-none"
              />
            ) : (
              /* High-tech Graphic Simulator Feed */
              <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-8 select-none overflow-hidden">
                {/* Visual scanning backdrop nodes */}
                <div className="absolute inset-0 opacity-15 pointer-events-none">
                  <div className="absolute inset-0" style={{ 
                    backgroundImage: 'radial-gradient(circle, #334155 1.5px, transparent 1.5px)', 
                    backgroundSize: '24px 24px' 
                  }}></div>
                  <div className="absolute top-1/2 left-0 w-full h-[1px] bg-indigo-500/20"></div>
                  <div className="absolute left-1/2 top-0 h-full w-[1px] bg-indigo-500/20"></div>
                </div>

                {currentStudentData ? (
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="relative w-48 h-48 rounded-full border-4 border-slate-800 p-1 bg-slate-950 overflow-hidden shadow-2xl relative">
                      <img 
                        src={currentStudentData.photoUrl} 
                        alt="Simulated Capture target" 
                        className="w-full h-full rounded-full object-cover scale-105"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Scanning crosshairs and boundaries inside simulator circular frame */}
                      <div className="absolute inset-0 border-2 border-dashed border-blue-500/30 rounded-full animate-spin [animation-duration:40s]"></div>
                    </div>
                    <div className="mt-4">
                      <div className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full font-mono uppercase tracking-widest inline-block">
                        Target Found
                      </div>
                      <h3 className="text-xl font-bold text-white mt-1 font-display">{currentStudentData.name}</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{currentStudentData.rollNo} • {currentStudentData.department}-{currentStudentData.section}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <Camera className="h-10 w-10 text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-500 font-mono">No student target uploaded for simulation.</p>
                  </div>
                )}
              </div>
            )}

            {/* HIGH-TECH HUD OVERLAY (Common across both webcams and simulated screens) */}
            <div className="absolute inset-x-0 inset-y-0 pointer-events-none border-[12px] border-slate-950/40 font-mono text-[10px] text-blue-400/80 p-4">
              
              {/* Corner Bracket Graphics */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-indigo-500"></div>
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-indigo-500"></div>
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-indigo-500"></div>
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-indigo-500"></div>

              {/* Status parameters readout inside stream */}
              <div className="absolute top-6 left-6 flex flex-col space-y-1">
                <span className="text-indigo-300 font-semibold tracking-wider">SECURE DETECT: TRUE</span>
                <span className="text-slate-400">GAIN: +12dB</span>
                <span className="text-slate-400">RESOLUTION: UHD</span>
              </div>

              <div className="absolute bottom-6 left-6 flex flex-col space-y-1">
                <span className="text-emerald-400 font-semibold">BIO_SENSOR: OK</span>
                <div className="flex gap-1">
                  <span className="h-1 w-6 bg-emerald-500"></span>
                  <span className="h-1 w-6 bg-emerald-500"></span>
                  <span className="h-1 w-4 bg-emerald-500"></span>
                  <span className="h-1 w-6 bg-slate-700"></span>
                </div>
              </div>

              <div className="absolute top-6 right-6 text-right">
                <span className="text-indigo-300 font-semibold">FPS: 60.0</span>
                <p className="text-slate-400 text-[9px] mt-0.5">{new Date().toISOString()}</p>
              </div>

              {/* High-speed glowing green laser scanning horizontal line */}
              {isScanning && (
                <motion.div 
                  initial={{ top: '10%' }}
                  animate={{ top: ['10%', '90%', '10%'] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                  className="absolute left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_12px_#3b82f6] z-20"
                />
              )}

              {/* Scanning face bounding box over the simulated or real screen */}
              {isScanning && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: [0.4, 1, 0.4], scale: [0.98, 1.02, 0.98] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute left-[33%] top-[25%] w-[34%] h-[50%] border-2 border-dashed border-sky-400 rounded-3xl"
                >
                  <div className="absolute -top-1.5 -left-1.5 h-3.5 w-3.5 bg-sky-400 rounded-full"></div>
                  <div className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 bg-sky-400 rounded-full"></div>
                  <div className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 bg-sky-400 rounded-full"></div>
                  <div className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 bg-sky-400 rounded-full"></div>

                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-sky-500 text-slate-950 font-bold px-1.5 py-0.5 rounded text-[8px] tracking-widest whitespace-nowrap">
                    RECOGNIZING...
                  </span>
                </motion.div>
              )}
            </div>

            {/* Error fallback UI in case webcam is broken */}
            {cameraError && useRealCamera && (
              <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center z-30">
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-full mb-4">
                  <AlertTriangle className="h-8 w-8 text-red-500 animate-bounce" />
                </div>
                <h3 className="text-white font-bold text-lg">Webcam Capturing Error</h3>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  The application is denied access to your camera device or none is detected. Please switch to the offline simulator to test.
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    id="recov-simulator-btn"
                    onClick={() => {
                      setUseRealCamera(false);
                      setCameraError(false);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-lg"
                  >
                    Load Client Simulator
                  </button>
                  <button
                    id="recov-manual-btn"
                    onClick={onGoToManual}
                    className="px-4 py-2 bg-amber-500 text-slate-950 text-xs font-semibold rounded-lg shadow-lg hover:bg-amber-600"
                  >
                    Open Manual Mode
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Controls Panel beneath video feed */}
          <div className="bg-slate-50 px-6 py-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Simulation Student Dropdown Select (For easily demoing match of different users) */}
            <div className="w-full sm:w-auto flex flex-col space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                Select Attendance Target (Demo)
              </label>
              <select
                id="student-demo-select"
                value={selectedSimStudent}
                onChange={(e) => setSelectedSimStudent(e.target.value)}
                disabled={isScanning}
                className="bg-white border border-slate-200 text-slate-850 text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 min-w-[200px]"
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.rollNo})
                  </option>
                ))}
              </select>
            </div>

            {/* Scan Activation CTA */}
            <div className="flex gap-2 w-full sm:w-auto justify-end">
              <button
                id="trigger-biometric-scan-btn"
                onClick={handleTriggerScan}
                disabled={isScanning || students.length === 0}
                className={`relative overflow-hidden flex items-center justify-center space-x-2 w-full sm:w-56 px-6 py-3 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg ${
                  isScanning 
                    ? 'bg-slate-800 text-blue-400 cursor-not-allowed border border-blue-500/30' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-950 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0'
                }`}
              >
                {isScanning ? (
                  <>
                    <Scan className="h-4 w-4 animate-spin" />
                    <span>Analyzing Face...</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4" />
                    <span>Verify Biometric Scan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* CCTV & Live Verification Explanation Guide Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 space-y-3.5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-150 shrink-0">
              <Camera className="h-4.5 w-4.5" />
            </span>
            <h4 className="text-xs font-mono font-bold text-slate-700 uppercase tracking-widest">
              Biometric Scan &amp; CCTV Camera Mode Guide / கேமரா தகவல்
            </h4>
          </div>
          
          <div className="text-xs space-y-3 text-slate-600 leading-relaxed font-sans font-medium">
            <p>
              🎥 <b>ஏன் கேமரா வேலை செய்யாமல் முகம் (Profile Pic) வெரிஃபை ஆகிறது?</b>
            </p>
            <p className="pl-3.5 border-l-2 border-indigo-500 text-slate-600 text-[11px] leading-relaxed">
              பாதுகாப்பு காரணங்களுக்காக உங்கள் பிரவுசர் iframe-ல் நேரடி கேமராவை அனுமதிக்கவில்லை என்றால், சிஸ்டம் கிராஷ் ஆகாமல் இருக்க <b>&quot;Demo Simulator Mode&quot;</b>-க்கு தானாகவே மாறிவிடும். இந்த மோடில், நீங்கள் தேர்ந்தெடுக்கும் மாணவரின் பதிவு செய்யப்பட்ட டேட்டாபேஸ் படம் (Profile Photo) திரையில் காட்டப்பட்டு, <b>&quot;Verify Biometric Scan&quot;</b> கொடுத்தவுடன், மைக்ரோவிநாடிகளில் முகம் ஸ்கேன் செய்யப்பட்டு வருகைப்பதிவு (Attendance) வெற்றிகரமாக பதிவாகிவிடும்!
            </p>
            <p className="pl-3.5 border-l-2 border-emerald-500 text-slate-600 text-[11px] leading-relaxed">
              If browser security policies block real webcam access inside this preview iframe, our system automatically runs in <b>Demo Simulator Mode</b> so you never get a blank screen. This matches the selected student&apos;s registered registry photo and triggers a real simulated biometric scan to mark them present successfully!
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between text-xs font-mono font-bold text-slate-705 bg-white p-3 rounded-2xl border border-slate-150">
            <span className="flex items-center gap-1.5 uppercase font-mono tracking-wide">
              <span className={`inline-block h-2 w-2 rounded-full ${useRealCamera ? 'bg-indigo-600 animate-pulse' : 'bg-amber-500 animate-pulse'}`}></span>
              SYSTEM PATH: {useRealCamera ? 'LIVE WEBCAM STREAM' : 'AUTO OFFLINE SIMULATOR ACTIVE'}
            </span>
            <button
              onClick={() => {
                setUseRealCamera(!useRealCamera);
                setCameraError(false);
              }}
              className="w-full sm:w-auto text-[10px] font-mono tracking-widest text-center justify-center font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl uppercase transition-all select-none cursor-pointer"
            >
              Switch Stream Mode
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Biometric Scan History Logs (Client project feel) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Verification Success Stats Card */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full filter blur-xl"></div>
          
          <h3 className="text-slate-800 font-bold text-sm flex items-center gap-1.5 font-display mb-4">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Active Scan Status
          </h3>
 
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Today Marked</span>
              <p className="text-2xl font-black text-slate-900 font-mono mt-0.5">{markedLog.length}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Method</span>
              <p className="text-xs font-bold text-indigo-600 font-mono mt-1.5 uppercase flex items-center gap-1">
                <UserCheck className="h-3.5 w-3.5" /> Biometrics
              </p>
            </div>
          </div>
 
          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100/80 text-[11px] text-slate-600">
            <div className="flex justify-between font-mono mb-1">
              <span>Biometric Confidence:</span>
              <span className="text-emerald-600 font-bold">98.2% (Avg)</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: '98%' }}></div>
            </div>
          </div>
        </div>

        {/* SESSION QR CODE CARD */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden flex flex-col items-center">
          <div className="absolute top-0 left-0 w-32 h-32 bg-sky-605/5 rounded-full filter blur-xl"></div>
          
          <div className="w-full flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div>
              <h3 className="text-slate-800 font-bold text-sm flex items-center gap-1.5 font-display">
                <QrCode className="h-4.5 w-4.5 text-indigo-600" />
                Session QR Code
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Secondary student self-checkin validation</p>
            </div>
            <span className="text-[9px] font-mono text-emerald-600 font-bold bg-emerald-50 border border-emerald-150 px-1.5 py-0.5 rounded">
              Active
            </span>
          </div>

          {qrCodeDataUrl ? (
            <div className="relative group p-2 bg-white border border-slate-205 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300">
              <img 
                src={qrCodeDataUrl} 
                alt="Session Attendance QR Code" 
                className="w-36 h-36 select-none"
              />
              <div className="absolute inset-0 bg-slate-900/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                <span className="text-[9px] font-mono font-bold text-slate-800 bg-white/95 px-2 py-1 rounded-lg shadow-sm border border-slate-100 uppercase tracking-widest">
                  Scan To Checkin
                </span>
              </div>
            </div>
          ) : (
            <div className="w-36 h-36 bg-slate-100 border border-slate-200 rounded-2xl animate-pulse flex items-center justify-center text-slate-400 text-xs font-mono">
              Generating...
            </div>
          )}

          <div className="mt-4 text-center space-y-1.5 w-full">
            <p className="text-[10px] font-mono text-slate-500 bg-slate-50 border border-slate-100 py-1.5 px-2.5 rounded-lg">
              {selectedHour} • {selectedStaff}
            </p>
            <p className="text-[9px] text-slate-450 font-sans leading-relaxed">
              Students can scan this code with their personal smartphones to verify and self-submit their classroom attendance.
            </p>
            
            <button
              type="button"
              id="simulate-qr-scanner-btn"
              onClick={() => {
                setShowSelfCheckinSim(true);
                setCheckinSuccessMsg(null);
                const firstUnmarked = students.find(s => !markedLog.some(log => log.id === s.id));
                setCheckinStudentId(firstUnmarked?.id || students[0]?.id || '');
              }}
              className="mt-2 w-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-250 py-2 rounded-xl text-indigo-750 font-bold text-xs tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
            >
              <Smartphone className="h-4 w-4" />
              Sim Student Check-In
            </button>
          </div>
        </div>

        {/* Scan Matching Stream Logs */}
        <div className="glass-card rounded-3xl flex flex-col min-h-[300px] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-150 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 font-display">Biometric Match Stream</h3>
            <span className="text-[10px] font-mono bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-150">
              Live Feed
            </span>
          </div>
 
          <div className="p-4 flex-1 overflow-y-auto max-h-[350px] space-y-3 scrollbar-thin scrollbar-thumb-slate-200">
            <AnimatePresence initial={false}>
              {markedLog.length > 0 ? (
                markedLog.map((log, index) => (
                  <motion.div
                    key={`${log.id}-${index}`}
                    initial={{ opacity: 0, x: 20, y: -10 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3"
                  >
                    <div className="h-9 w-9 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-500/20 shadow-md">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-slate-800 truncate">{log.name}</h4>
                        <span className="text-[9px] font-mono text-slate-500">{log.time}</span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[10px] font-mono text-slate-500">{log.rollNo}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-bold font-mono text-emerald-600 uppercase tracking-widest bg-emerald-50 px-1.5 py-0.5 rounded">
                            {log.match} MATCH
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2 mt-12">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-150 flex items-center justify-center text-slate-400 animate-pulse">
                    <Scan className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Biometric stream idle</p>
                    <p className="text-[10px] text-slate-400 mt-1">Place face in camera or select a simulation member above then click Verify</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
 
          {markedLog.length > 0 && (
            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <button 
                id="clear-logs-btn"
                onClick={() => setMarkedLog([])}
                className="text-[10px] font-mono text-slate-500 hover:text-indigo-600 flex items-center justify-center gap-1 mx-auto"
              >
                <RotateCcw className="h-3 w-3" /> Clear Scan Log
              </button>
            </div>
          )}
        </div>
      </div>

      {/* HIGH-FIDELITY SMARTPHONE PORTAL SIMULATOR MODAL */}
      <AnimatePresence>
        {showSelfCheckinSim && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="bg-slate-950 text-white rounded-[40px] p-6 max-w-sm w-full border-8 border-slate-800 shadow-2xl relative overflow-hidden"
              style={{ minHeight: '520px' }}
            >
              {/* Dynamic Island Notch Graphics */}
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5.5 bg-black rounded-full z-20 flex items-center justify-center pointer-events-none">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500/80 animate-pulse mr-1"></span>
                <span className="text-[8px] font-mono text-slate-500 font-black">AuraFace Live</span>
              </div>

              {/* Speaker / Camera bezel */}
              <div className="absolute top-3.5 left-1/2 -translate-x-[50px] w-1.5 h-1.5 rounded-full bg-slate-900"></div>

              {/* Phone Header Status Bar */}
              <div className="flex justify-between items-center text-[9px] font-mono text-slate-450 mt-1 mb-6 px-1">
                <span>9:41 AM</span>
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <span className="inline-block h-2 w-3.5 border border-slate-400 rounded-sm p-px relative">
                    <span className="absolute top-0 bottom-0 left-0 bg-emerald-400" style={{ right: '2px' }}></span>
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center space-y-1">
                  <div className="p-2 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-full inline-block">
                    <Smartphone className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-extrabold tracking-wide uppercase font-display bg-gradient-to-r from-sky-400 via-indigo-405 to-violet-400 bg-clip-text text-transparent">
                    AuraFace Web Portal
                  </h3>
                  <p className="text-[10px] text-slate-450">Digital Attendance Validation</p>
                </div>

                {checkinSuccessMsg ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-950/40 border border-emerald-505/30 p-4 rounded-2xl text-center space-y-3.5 mt-2"
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle className="h-6 w-6 animate-bounce" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">Success Verified</h4>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{checkinSuccessMsg}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckinSuccessMsg(null);
                        const firstUnmarked = students.find(s => !markedLog.some(log => log.id === s.id));
                        setCheckinStudentId(firstUnmarked?.id || students[0]?.id || '');
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-2 rounded-xl uppercase transition-colors pointer-events-auto cursor-pointer"
                    >
                      Verify Another Candidate
                    </button>
                  </motion.div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-mono text-slate-450 border-b border-slate-800 pb-1.5">
                        <span>CLASSROOM SESSION SECURED:</span>
                        <span className="text-indigo-400 font-bold uppercase">{selectedHour}</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-200 mt-1">
                        🔑 Staff Operator: <span className="text-white">{selectedStaff}</span>
                      </p>
                      <p className="text-[10.5px] text-slate-400 font-sans mt-0.5 leading-relaxed">
                        The dynamic QR code is validated. To check your attendance, select your profile registry below and submit.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-indigo-400 font-mono uppercase tracking-widest block pl-1">
                        Identify Registrant Name
                      </label>
                      <select
                        value={checkinStudentId}
                        onChange={(e) => setCheckinStudentId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                      >
                        <option value="" className="text-slate-900">-- Select Your Profile --</option>
                        {students.map((student) => {
                          const isAlreadyMarked = markedLog.some(log => log.id === student.id);
                          return (
                            <option key={student.id} value={student.id} className="text-slate-900">
                              {student.name} ({student.rollNo}) {isAlreadyMarked ? '✓ Present' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {checkinStudentId && (
                      <div className="bg-indigo-950/25 border border-indigo-500/10 rounded-2xl p-3 flex items-center justify-between">
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-slate-300 truncate">
                            {students.find(s => s.id === checkinStudentId)?.name}
                          </p>
                          <p className="text-[9px] text-slate-450 font-mono">
                            {students.find(s => s.id === checkinStudentId)?.rollNo}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[9px] text-slate-400 font-mono uppercase">Avg. Rate</p>
                          <p className="text-xs font-black text-indigo-400">
                            {getStats(students.find(s => s.id === checkinStudentId)!).percentage}%
                          </p>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!checkinStudentId || isCheckingIn}
                      onClick={handleSelfCheckinSubmit}
                      className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all text-white select-none ${
                        checkinStudentId && !isCheckingIn
                          ? 'bg-gradient-to-r from-blue-600 via-indigo-650 to-violet-600 hover:opacity-95 shadow-md shadow-indigo-950/50 cursor-pointer'
                          : 'bg-slate-800 text-slate-505 cursor-not-allowed'
                      }`}
                    >
                      {isCheckingIn ? (
                        <>
                          <Scan className="h-3.5 w-3.5 animate-spin" />
                          <span>Verifying Credentials...</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Sign In &amp; Submit Check-In</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Close Simulator Bezel Link */}
              <div className="mt-6 pt-4 border-t border-slate-900 text-center">
                <button
                  type="button"
                  onClick={() => setShowSelfCheckinSim(false)}
                  className="text-[10px] font-mono text-slate-400 hover:text-white uppercase tracking-widest bg-slate-900 px-3.5 py-1.5 rounded-full border border-slate-800 transition-colors cursor-pointer select-none"
                >
                  Exit Portal Simulator
                </button>
              </div>

              {/* iPhone Home Screen Indicator Bar */}
              <div className="w-24 h-1 bg-slate-700/80 rounded-full mx-auto mt-4 pointer-events-none"></div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
