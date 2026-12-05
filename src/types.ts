export type UserRole = 'parent' | 'teacher' | 'student';

export type MenuSection =
  | 'notice-board'
  | 'timetable'
  | 'remarks'
  | 'events'
  | 'scores'
  | 'attendance'
  | 'assignments';

export type ParentExtraSection = 'teachers' | 'ai-assistant';
export type TeacherExtraSection = 'students-vault' | 'data-entry' | 'substitutions' | 'parent-inbox';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  linkedStudentId?: string;
  teacherId?: string;
}

export interface TeacherProfile {
  id: string;
  name: string;
  subject: string;
  classesTaught: string[];
  phone: string;
  email: string;
  qualification: string;
  experienceYears: number;
  officeHours: string;
  avatarUrl: string;
  bio: string;
}

export interface StudentProfile {
  id: string;
  rollNumber: string;
  name: string;
  className: string;
  section: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  storageKey: string;
  createdAt: string;
}

export interface StudentRemark {
  id: string;
  date: string;
  subject: string;
  category: 'academic' | 'behavioral' | 'intervention' | 'commendation';
  teacherName: string;
  teacherId: string;
  text: string;
}

export interface AttendanceEntry {
  id: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  markedBy: string;
  note?: string;
}

export interface ScoreEntry {
  id: string;
  subject: string;
  examTitle: string;
  score: number;
  maxScore: number;
  date: string;
  teacherName: string;
  remarks?: string;
}

export interface StudentVault {
  studentId: string;
  storagePath: string;
  updatedAt: string;
  remarks: StudentRemark[];
  attendance: AttendanceEntry[];
  scores: ScoreEntry[];
}

export interface StudentWithVault {
  profile: StudentProfile;
  vault: StudentVault;
}

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  category: 'Academic' | 'Exam' | 'Holiday' | 'Urgent' | 'General';
  targetAudience: 'All' | 'Parents' | 'Students' | 'Teachers';
  date: string;
  postedBy: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  period: number;
  timeRange: string;
  className: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  room: string;
}

export interface TeacherSubstitution {
  id: string;
  date: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  period: number;
  timeRange: string;
  className: string;
  subject: string;
  absentTeacherId: string;
  absentTeacherName: string;
  substituteTeacherId: string;
  substituteTeacherName: string;
  notes: string;
  status: 'Confirmed' | 'Pending';
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: 'Academic' | 'Sports' | 'Cultural' | 'PTM';
  description: string;
}

export interface AssignmentItem {
  id: string;
  subject: string;
  className: string;
  title: string;
  description: string;
  dueDate: string;
  assignedBy: string;
  status: 'Active' | 'Completed';
}

export interface ParentMessage {
  id: string;
  parentName: string;
  parentEmail: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  message: string;
  channel: 'Portal' | 'Phone Callback' | 'WhatsApp';
  timestamp: string;
  status: 'Sent' | 'Acknowledged';
}

export interface PublicOverviewPayload {
  schoolName: string;
  academicTerm: string;
  notices: NoticeItem[];
  timetable: TimetableSlot[];
  substitutions: TeacherSubstitution[];
  events: SchoolEvent[];
  assignments: AssignmentItem[];
  summaryRemarks: Array<{
    studentName: string;
    className: string;
    subject: string;
    category: StudentRemark['category'];
    teacherName: string;
    date: string;
    text: string;
  }>;
  summaryScores: Array<{
    subject: string;
    examTitle: string;
    avgScore: number;
    maxScore: number;
    topScore: number;
  }>;
  attendanceSummary: {
    overallRate: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    totalStudents: number;
  };
}

export interface PortalPayload {
  user: AuthUser;
  notices: NoticeItem[];
  timetable: TimetableSlot[];
  substitutions: TeacherSubstitution[];
  events: SchoolEvent[];
  assignments: AssignmentItem[];
  teachers: TeacherProfile[];
  students: StudentWithVault[];
  activeStudent?: StudentWithVault;
  parentMessages: ParentMessage[];
}
