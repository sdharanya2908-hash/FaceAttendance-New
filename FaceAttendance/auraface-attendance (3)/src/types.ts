export interface Student {
  id: string;
  name: string;
  rollNo: string;
  department: string;
  section: string;
  email: string;
  bloodGroup: string;
  studentMobile: string;
  parentMobile: string;
  photoUrl: string;
  isActive: boolean;
  attendanceHistory: { [dateKey: string]: 'present' | 'absent' | 'not-marked' };
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  department: string;
  role: 'Staff' | 'Admin';
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  rollNo: string;
  department: string;
  section: string;
  status: 'present' | 'absent';
  timestamp: string;
  method: 'face' | 'manual';
}

export interface NotificationLog {
  id: string;
  studentId: string;
  studentName: string;
  recipient: 'Parent' | 'HOD' | 'Both';
  type: 'Absent' | 'LowAttendance';
  timestamp: string;
  status: 'sent' | 'pending';
  message: string;
}
