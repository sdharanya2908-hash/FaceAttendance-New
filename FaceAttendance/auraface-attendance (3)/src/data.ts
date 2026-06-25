import { Student, Staff } from './types';

export const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'IT', 'MECH', 'CIVIL'];
export const SECTIONS = ['A', 'B', 'C'];
export const BLOOD_GROUPS = ['A+ve', 'A-ve', 'B+ve', 'B-ve', 'O+ve', 'O-ve', 'AB+ve', 'AB-ve'];

export const INITIAL_STAFF: Staff[] = [
  {
    id: 'staff-1',
    name: 'Dr. Srinivasan Murthy',
    email: 'srinivasan.m@college.edu',
    department: 'CSE',
    role: 'Admin',
  },
  {
    id: 'staff-2',
    name: 'Prof. Lakshmi Priya',
    email: 'lakshmi.p@college.edu',
    department: 'CSE',
    role: 'Staff',
  },
  {
    id: 'staff-3',
    name: 'Prof. Rajesh Kumar',
    email: 'rajesh.k@college.edu',
    department: 'ECE',
    role: 'Staff',
  }
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'stud-1',
    name: 'Aadhavan Senthil',
    rollNo: '22CS001',
    department: 'CSE',
    section: 'A',
    email: 'aadhavan.s@college.edu',
    bloodGroup: 'O+ve',
    studentMobile: '+91 80563 87019',
    parentMobile: '+91 75988 12076',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200&auto=format&fit=crop',
    isActive: true,
    attendanceHistory: {
      '2026-05-18': 'present',
      '2026-05-19': 'present',
      '2026-05-20': 'present',
      '2026-05-21': 'present',
      '2026-05-22': 'present',
      '2026-05-25': 'present',
      '2026-05-26': 'present',
    }
  },
  {
    id: 'stud-2',
    name: 'Janani Ramesh',
    rollNo: '22CS014',
    department: 'CSE',
    section: 'A',
    email: 'janani.r@college.edu',
    bloodGroup: 'B+ve',
    studentMobile: '+91 98401 23457',
    parentMobile: '+91 98409 99992',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    isActive: true,
    attendanceHistory: {
      '2026-05-18': 'present',
      '2026-05-19': 'present',
      '2026-05-20': 'present',
      '2026-05-21': 'present',
      '2026-05-22': 'present',
      '2026-05-25': 'present',
      '2026-05-26': 'absent',
    }
  },
  {
    id: 'stud-3',
    name: 'Keerthana Vijay',
    rollNo: '22CS028',
    department: 'CSE',
    section: 'B',
    email: 'keerthu.v@college.edu',
    bloodGroup: 'A+ve',
    studentMobile: '+91 98401 23458',
    parentMobile: '+91 98409 99993',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop',
    isActive: true,
    attendanceHistory: {
      '2026-05-18': 'present',
      '2026-05-19': 'absent',
      '2026-05-20': 'absent',
      '2026-05-21': 'present',
      '2026-05-22': 'absent',
      '2026-05-25': 'present',
      '2026-05-26': 'absent',
    }
  },
  {
    id: 'stud-4',
    name: 'Mithun Kumar',
    rollNo: '22EC012',
    department: 'ECE',
    section: 'A',
    email: 'mithun.k@college.edu',
    bloodGroup: 'O-ve',
    studentMobile: '+91 98401 23459',
    parentMobile: '+91 98409 99994',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    isActive: true,
    attendanceHistory: {
      '2026-05-18': 'present',
      '2026-05-19': 'present',
      '2026-05-20': 'present',
      '2026-05-21': 'absent',
      '2026-05-22': 'present',
      '2026-05-25': 'present',
      '2026-05-26': 'present',
    }
  },
  {
    id: 'stud-5',
    name: 'Preethi Sridhar',
    rollNo: '22IT045',
    department: 'IT',
    section: 'B',
    email: 'preethi.s@college.edu',
    bloodGroup: 'AB+ve',
    studentMobile: '+91 98401 23460',
    parentMobile: '+91 98409 99995',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop',
    isActive: true,
    attendanceHistory: {
      '2026-05-18': 'absent',
      '2026-05-19': 'absent',
      '2026-05-20': 'present',
      '2026-05-21': 'absent',
      '2026-05-22': 'present',
      '2026-05-25': 'absent',
      '2026-05-26': 'present',
    }
  },
  {
    id: 'stud-6',
    name: 'Sanjay Govind',
    rollNo: '22ME004',
    department: 'MECH',
    section: 'A',
    email: 'sanjay.g@college.edu',
    bloodGroup: 'A-ve',
    studentMobile: '+91 98401 23461',
    parentMobile: '+91 98409 99996',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
    isActive: true,
    attendanceHistory: {
      '2026-05-18': 'present',
      '2026-05-19': 'present',
      '2026-05-20': 'present',
      '2026-05-21': 'present',
      '2026-05-22': 'absent',
      '2026-05-25': 'present',
      '2026-05-26': 'present',
    }
  }
];

export const ATTENDANCE_DATES = [
  '2026-05-18',
  '2026-05-19',
  '2026-05-20',
  '2026-05-21',
  '2026-05-22',
  '2026-05-25',
  '2026-05-26',
  '2026-05-27' // Today
];
