import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AssignmentItem,
  AttendanceEntry,
  NoticeItem,
  ParentMessage,
  SchoolEvent,
  ScoreEntry,
  StudentProfile,
  StudentRemark,
  StudentVault,
  StudentWithVault,
  TeacherProfile,
  TeacherSubstitution,
  TimetableSlot,
  UserRole,
} from '../src/types.ts';

export interface StoredUserRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  passwordHash: string;
  salt: string;
  linkedStudentId?: string;
  teacherId?: string;
  createdAt: string;
}

interface CoreDatabase {
  users: StoredUserRecord[];
  teachers: TeacherProfile[];
  students: StudentProfile[];
  notices: NoticeItem[];
  timetable: TimetableSlot[];
  substitutions: TeacherSubstitution[];
  events: SchoolEvent[];
  assignments: AssignmentItem[];
  parentMessages: ParentMessage[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STUDENTS_DIR = path.resolve(DATA_DIR, 'students');
const CORE_FILE = path.resolve(DATA_DIR, 'school_core.json');

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{2,64}$/;

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuf);
}

function resolveStudentVaultPath(studentId: string): string {
  if (!SAFE_ID_PATTERN.test(studentId)) {
    throw new Error('Invalid student identifier');
  }
  const resolved = path.resolve(STUDENTS_DIR, `${studentId}.json`);
  if (!resolved.startsWith(STUDENTS_DIR + path.sep)) {
    throw new Error('Invalid student storage path');
  }
  return resolved;
}

function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STUDENTS_DIR)) {
    fs.mkdirSync(STUDENTS_DIR, { recursive: true });
  }
}

function buildSeedData(): { core: CoreDatabase; vaults: Record<string, StudentVault> } {
  const parentCred = hashPassword('Parent@123');
  const teacherCred = hashPassword('Teacher@123');
  const studentCred = hashPassword('Student@123');

  const teachers: TeacherProfile[] = [
    {
      id: 'tch-kavitha',
      name: 'Mrs. Kavitha Rao',
      subject: 'Mathematics',
      classesTaught: ['Grade 8-A', 'Grade 8-B', 'Grade 9-A'],
      phone: '+91 98450 41208',
      email: 'kavitha.rao@vidyabridge.edu',
      qualification: 'M.Sc. Mathematics, B.Ed.',
      experienceYears: 12,
      officeHours: 'Mon - Fri, 3:30 PM - 4:30 PM',
      avatarUrl: '/src/assets/images/teacher_kavitha_portrait_1796434567112.jpg',
      bio: 'Class teacher for Grade 8-A. Specializes in foundational algebra interventions and visual problem solving.',
    },
    {
      id: 'tch-rajesh',
      name: 'Mr. Rajesh Nair',
      subject: 'Science & Physics',
      classesTaught: ['Grade 8-A', 'Grade 9-A', 'Grade 10-A'],
      phone: '+91 98451 77319',
      email: 'rajesh.nair@vidyabridge.edu',
      qualification: 'M.Sc. Physics, B.Ed.',
      experienceYears: 14,
      officeHours: 'Tue & Thu, 2:45 PM - 4:00 PM',
      avatarUrl: '/src/assets/images/teacher_rajesh_portrait_1796434567190.jpg',
      bio: 'Leads hands-on laboratory experiments and science fair mentorship across middle and high school.',
    },
    {
      id: 'tch-ananya',
      name: 'Ms. Ananya Deshmukh',
      subject: 'English & Literature',
      classesTaught: ['Grade 8-A', 'Grade 8-B'],
      phone: '+91 98802 65430',
      email: 'ananya.d@vidyabridge.edu',
      qualification: 'M.A. English Literature, CELTA',
      experienceYears: 8,
      officeHours: 'Mon, Wed, Fri, 1:30 PM - 2:30 PM',
      avatarUrl: '/src/assets/images/teacher_ananya_portrait_1796434566954.jpg',
      bio: 'Focuses on structured reading fluency, expressive writing, and bilingual comprehension support.',
    },
    {
      id: 'tch-vikram',
      name: 'Mr. Vikram Hegde',
      subject: 'Computer Science',
      classesTaught: ['Grade 8-A', 'Grade 9-A', 'Grade 10-A'],
      phone: '+91 97409 88214',
      email: 'vikram.hegde@vidyabridge.edu',
      qualification: 'B.E. Computer Science, M.Tech',
      experienceYears: 9,
      officeHours: 'Mon - Fri, 4:00 PM - 5:00 PM',
      avatarUrl: '/src/assets/images/teacher_vikram_portrait_1796434567837.jpg',
      bio: 'Coordinates coding clubs, robotics workshops, and digital literacy interventions.',
    },
  ];

  const students: StudentProfile[] = [
    {
      id: 'stu-101',
      rollNumber: '8A-01',
      name: 'Aarav Sharma',
      className: 'Grade 8-A',
      section: 'A',
      parentName: 'Priya Sharma',
      parentEmail: 'parent.demo@gmail.com',
      parentPhone: '+91 99001 23456',
      storageKey: 'data/students/stu-101.json',
      createdAt: '2026-06-01T08:00:00.000Z',
    },
    {
      id: 'stu-102',
      rollNumber: '8A-02',
      name: 'Diya Kulkarni',
      className: 'Grade 8-A',
      section: 'A',
      parentName: 'Suresh Kulkarni',
      parentEmail: 'suresh.k@gmail.com',
      parentPhone: '+91 99002 34567',
      storageKey: 'data/students/stu-102.json',
      createdAt: '2026-06-01T08:05:00.000Z',
    },
    {
      id: 'stu-103',
      rollNumber: '8A-03',
      name: 'Rohan Gowda',
      className: 'Grade 8-A',
      section: 'A',
      parentName: 'Lakshmi Gowda',
      parentEmail: 'lakshmi.g@gmail.com',
      parentPhone: '+91 99003 45678',
      storageKey: 'data/students/stu-103.json',
      createdAt: '2026-06-01T08:10:00.000Z',
    },
    {
      id: 'stu-104',
      rollNumber: '8A-04',
      name: 'Meera Iyer',
      className: 'Grade 8-A',
      section: 'A',
      parentName: 'Karthik Iyer',
      parentEmail: 'karthik.i@gmail.com',
      parentPhone: '+91 99004 56789',
      storageKey: 'data/students/stu-104.json',
      createdAt: '2026-06-01T08:15:00.000Z',
    },
  ];

  const vaults: Record<string, StudentVault> = {
    'stu-101': {
      studentId: 'stu-101',
      storagePath: 'data/students/stu-101.json',
      updatedAt: '2026-12-04T10:00:00.000Z',
      remarks: [
        {
          id: 'rem-101-1',
          date: '2026-12-03',
          subject: 'Mathematics',
          category: 'intervention',
          teacherName: 'Mrs. Kavitha Rao',
          teacherId: 'tch-kavitha',
          text: 'Aarav participates well in class, but needs extra practice on linear equations word problems before next Friday’s unit test. Recommended 20 minutes of guided worksheet practice daily.',
        },
        {
          id: 'rem-101-2',
          date: '2026-11-29',
          subject: 'Science & Physics',
          category: 'commendation',
          teacherName: 'Mr. Rajesh Nair',
          teacherId: 'tch-rajesh',
          text: 'Demonstrated strong curiosity during the optics prism lab and helped peers organize experimental readings neatly.',
        },
        {
          id: 'rem-101-3',
          date: '2026-11-22',
          subject: 'English & Literature',
          category: 'academic',
          teacherName: 'Ms. Ananya Deshmukh',
          teacherId: 'tch-ananya',
          text: 'Reading comprehension has improved steadily. Continue summarizing one news article each weekend to sharpen vocabulary.',
        },
      ],
      attendance: [
        { id: 'att-101-1', date: '2026-12-04', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-101-2', date: '2026-12-03', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-101-3', date: '2026-12-02', status: 'late', markedBy: 'Mrs. Kavitha Rao', note: 'Arrived 10 mins late due to rain' },
        { id: 'att-101-4', date: '2026-12-01', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-101-5', date: '2026-11-28', status: 'absent', markedBy: 'Mrs. Kavitha Rao', note: 'Parent informed — mild fever' },
        { id: 'att-101-6', date: '2026-11-27', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-101-7', date: '2026-11-26', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-101-8', date: '2026-11-25', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
      ],
      scores: [
        { id: 'scr-101-1', subject: 'Mathematics', examTitle: 'Unit Test 2', score: 68, maxScore: 100, date: '2026-11-30', teacherName: 'Mrs. Kavitha Rao', remarks: 'Focus on algebraic word problems' },
        { id: 'scr-101-2', subject: 'Science & Physics', examTitle: 'Unit Test 2', score: 86, maxScore: 100, date: '2026-11-28', teacherName: 'Mr. Rajesh Nair', remarks: 'Excellent lab diagram accuracy' },
        { id: 'scr-101-3', subject: 'English & Literature', examTitle: 'Mid-Term Essay', score: 82, maxScore: 100, date: '2026-11-24', teacherName: 'Ms. Ananya Deshmukh', remarks: 'Clear structure and expression' },
        { id: 'scr-101-4', subject: 'Computer Science', examTitle: 'Python Lab Assessment', score: 91, maxScore: 100, date: '2026-11-20', teacherName: 'Mr. Vikram Hegde', remarks: 'Clean logic and debugging' },
      ],
    },
    'stu-102': {
      studentId: 'stu-102',
      storagePath: 'data/students/stu-102.json',
      updatedAt: '2026-12-04T10:00:00.000Z',
      remarks: [
        {
          id: 'rem-102-1',
          date: '2026-12-02',
          subject: 'Mathematics',
          category: 'commendation',
          teacherName: 'Mrs. Kavitha Rao',
          teacherId: 'tch-kavitha',
          text: 'Consistently solves advanced geometry exercises and assists classmates during peer study sessions.',
        },
      ],
      attendance: [
        { id: 'att-102-1', date: '2026-12-04', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-102-2', date: '2026-12-03', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-102-3', date: '2026-12-02', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-102-4', date: '2026-12-01', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
      ],
      scores: [
        { id: 'scr-102-1', subject: 'Mathematics', examTitle: 'Unit Test 2', score: 94, maxScore: 100, date: '2026-11-30', teacherName: 'Mrs. Kavitha Rao' },
        { id: 'scr-102-2', subject: 'Science & Physics', examTitle: 'Unit Test 2', score: 89, maxScore: 100, date: '2026-11-28', teacherName: 'Mr. Rajesh Nair' },
        { id: 'scr-102-3', subject: 'English & Literature', examTitle: 'Mid-Term Essay', score: 90, maxScore: 100, date: '2026-11-24', teacherName: 'Ms. Ananya Deshmukh' },
      ],
    },
    'stu-103': {
      studentId: 'stu-103',
      storagePath: 'data/students/stu-103.json',
      updatedAt: '2026-12-04T10:00:00.000Z',
      remarks: [
        {
          id: 'rem-103-1',
          date: '2026-12-01',
          subject: 'Science & Physics',
          category: 'intervention',
          teacherName: 'Mr. Rajesh Nair',
          teacherId: 'tch-rajesh',
          text: 'Missed two consecutive lab submissions and attendance dipped below 80% this fortnight. Parent callback scheduled.',
        },
      ],
      attendance: [
        { id: 'att-103-1', date: '2026-12-04', status: 'absent', markedBy: 'Mrs. Kavitha Rao', note: 'Unexplained absence' },
        { id: 'att-103-2', date: '2026-12-03', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-103-3', date: '2026-12-02', status: 'absent', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-103-4', date: '2026-12-01', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
      ],
      scores: [
        { id: 'scr-103-1', subject: 'Mathematics', examTitle: 'Unit Test 2', score: 58, maxScore: 100, date: '2026-11-30', teacherName: 'Mrs. Kavitha Rao' },
        { id: 'scr-103-2', subject: 'Science & Physics', examTitle: 'Unit Test 2', score: 62, maxScore: 100, date: '2026-11-28', teacherName: 'Mr. Rajesh Nair' },
      ],
    },
    'stu-104': {
      studentId: 'stu-104',
      storagePath: 'data/students/stu-104.json',
      updatedAt: '2026-12-04T10:00:00.000Z',
      remarks: [
        {
          id: 'rem-104-1',
          date: '2026-12-03',
          subject: 'Computer Science',
          category: 'commendation',
          teacherName: 'Mr. Vikram Hegde',
          teacherId: 'tch-vikram',
          text: 'Built a working sensor alert prototype in the Robotics Club workshop.',
        },
      ],
      attendance: [
        { id: 'att-104-1', date: '2026-12-04', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-104-2', date: '2026-12-03', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
        { id: 'att-104-3', date: '2026-12-02', status: 'present', markedBy: 'Mrs. Kavitha Rao' },
      ],
      scores: [
        { id: 'scr-104-1', subject: 'Computer Science', examTitle: 'Python Lab Assessment', score: 96, maxScore: 100, date: '2026-11-20', teacherName: 'Mr. Vikram Hegde' },
        { id: 'scr-104-2', subject: 'Mathematics', examTitle: 'Unit Test 2', score: 85, maxScore: 100, date: '2026-11-30', teacherName: 'Mrs. Kavitha Rao' },
      ],
    },
  };

  const notices: NoticeItem[] = [
    {
      id: 'not-1',
      title: 'Term-II Parent Teacher Meeting & Intervention Review',
      content: 'Parents of Grade 8 to Grade 10 are invited on Saturday, December 12 from 9:30 AM to 1:00 PM to review mid-term scores, attendance records, and subject intervention plans.',
      category: 'Academic',
      targetAudience: 'Parents',
      date: '2026-12-04',
      postedBy: 'Mrs. Kavitha Rao',
    },
    {
      id: 'not-2',
      title: 'Mathematics & Science Unit Test 3 Schedule Released',
      content: 'Unit Test 3 for Grade 8-A will be conducted on December 15 (Mathematics) and December 17 (Science & Physics). Revision worksheets are posted in the Assignments section.',
      category: 'Exam',
      targetAudience: 'All',
      date: '2026-12-03',
      postedBy: 'Principal Academic Office',
    },
    {
      id: 'not-3',
      title: 'Annual Science & Robotics Exhibition Registration',
      content: 'Students interested in showcasing working models in the December 19 Science Fair must submit team names to Mr. Rajesh Nair or Mr. Vikram Hegde by December 10.',
      category: 'General',
      targetAudience: 'Students',
      date: '2026-12-01',
      postedBy: 'Mr. Rajesh Nair',
    },
  ];

  const timetable: TimetableSlot[] = [
    { id: 'tt-1', day: 'Mon', period: 1, timeRange: '08:30 - 09:20', className: 'Grade 8-A', subject: 'Mathematics', teacherId: 'tch-kavitha', teacherName: 'Mrs. Kavitha Rao', room: 'Room 204' },
    { id: 'tt-2', day: 'Mon', period: 2, timeRange: '09:25 - 10:15', className: 'Grade 8-A', subject: 'Science & Physics', teacherId: 'tch-rajesh', teacherName: 'Mr. Rajesh Nair', room: 'Physics Lab' },
    { id: 'tt-3', day: 'Mon', period: 3, timeRange: '10:35 - 11:25', className: 'Grade 8-A', subject: 'English & Literature', teacherId: 'tch-ananya', teacherName: 'Ms. Ananya Deshmukh', room: 'Room 204' },
    { id: 'tt-4', day: 'Mon', period: 4, timeRange: '11:30 - 12:20', className: 'Grade 8-A', subject: 'Computer Science', teacherId: 'tch-vikram', teacherName: 'Mr. Vikram Hegde', room: 'CS Lab 1' },
    { id: 'tt-5', day: 'Tue', period: 1, timeRange: '08:30 - 09:20', className: 'Grade 8-A', subject: 'English & Literature', teacherId: 'tch-ananya', teacherName: 'Ms. Ananya Deshmukh', room: 'Room 204' },
    { id: 'tt-6', day: 'Tue', period: 2, timeRange: '09:25 - 10:15', className: 'Grade 8-A', subject: 'Mathematics', teacherId: 'tch-kavitha', teacherName: 'Mrs. Kavitha Rao', room: 'Room 204' },
    { id: 'tt-7', day: 'Wed', period: 1, timeRange: '08:30 - 09:20', className: 'Grade 8-A', subject: 'Science & Physics', teacherId: 'tch-rajesh', teacherName: 'Mr. Rajesh Nair', room: 'Physics Lab' },
    { id: 'tt-8', day: 'Thu', period: 2, timeRange: '09:25 - 10:15', className: 'Grade 8-A', subject: 'Computer Science', teacherId: 'tch-vikram', teacherName: 'Mr. Vikram Hegde', room: 'CS Lab 1' },
    { id: 'tt-9', day: 'Fri', period: 1, timeRange: '08:30 - 09:20', className: 'Grade 8-A', subject: 'Mathematics', teacherId: 'tch-kavitha', teacherName: 'Mrs. Kavitha Rao', room: 'Room 204' },
  ];

  const substitutions: TeacherSubstitution[] = [
    {
      id: 'sub-1',
      date: '2026-12-04',
      day: 'Fri',
      period: 1,
      timeRange: '08:30 - 09:20',
      className: 'Grade 8-A',
      subject: 'Mathematics (Linear Equations Practice)',
      absentTeacherId: 'tch-kavitha',
      absentTeacherName: 'Mrs. Kavitha Rao',
      substituteTeacherId: 'tch-vikram',
      substituteTeacherName: 'Mr. Vikram Hegde',
      notes: 'Covering Chapter 6 practice worksheet #4 while Mrs. Kavitha attends District Curriculum Workshop.',
      status: 'Confirmed',
    },
  ];

  const events: SchoolEvent[] = [
    {
      id: 'evt-1',
      title: 'Parent-Teacher Intervention Meet',
      date: '2026-12-12',
      time: '09:30 AM - 01:00 PM',
      location: 'Main Academic Block',
      category: 'PTM',
      description: 'One-on-one progress review between parents and subject teachers.',
    },
    {
      id: 'evt-2',
      title: 'Inter-House Athletics & Sports Day',
      date: '2026-12-16',
      time: '08:00 AM - 02:30 PM',
      location: 'School Track Ground',
      category: 'Sports',
      description: 'Track events, relay races, and team sports finals.',
    },
    {
      id: 'evt-3',
      title: 'Annual STEM & Robotics Fair',
      date: '2026-12-19',
      time: '10:00 AM - 03:30 PM',
      location: 'Auditorium & Innovation Lab',
      category: 'Academic',
      description: 'Student science experiments, coding demos, and robotics showcase.',
    },
    {
      id: 'evt-4',
      title: 'Winter Cultural & Kannada Literary Day',
      date: '2026-12-22',
      time: '10:30 AM - 01:30 PM',
      location: 'Heritage Hall',
      category: 'Cultural',
      description: 'Multilingual recitations, drama, and music performances.',
    },
  ];

  const assignments: AssignmentItem[] = [
    {
      id: 'asg-1',
      subject: 'Mathematics',
      className: 'Grade 8-A',
      title: 'Linear Equations Practice Sheet #4',
      description: 'Solve problems 1 to 15 from Chapter 6 showing step-by-step substitution and verification.',
      dueDate: '2026-12-08',
      assignedBy: 'Mrs. Kavitha Rao',
      status: 'Active',
    },
    {
      id: 'asg-2',
      subject: 'Science & Physics',
      className: 'Grade 8-A',
      title: 'Optics & Refraction Lab Report',
      description: 'Draw ray diagrams for convex lenses and attach observation table readings.',
      dueDate: '2026-12-10',
      assignedBy: 'Mr. Rajesh Nair',
      status: 'Active',
    },
    {
      id: 'asg-3',
      subject: 'English & Literature',
      className: 'Grade 8-A',
      title: 'Persuasive Essay Draft: Sustainable Campuses',
      description: 'Write a 350-word essay with three supporting arguments and a concluding call to action.',
      dueDate: '2026-12-11',
      assignedBy: 'Ms. Ananya Deshmukh',
      status: 'Active',
    },
    {
      id: 'asg-4',
      subject: 'Computer Science',
      className: 'Grade 8-A',
      title: 'Python Loops & Functions Mini-Quiz',
      description: 'Complete the 5-problem practice notebook on nested loops and list comprehensions.',
      dueDate: '2026-12-05',
      assignedBy: 'Mr. Vikram Hegde',
      status: 'Completed',
    },
  ];

  const parentMessages: ParentMessage[] = [
    {
      id: 'msg-1',
      parentName: 'Priya Sharma',
      parentEmail: 'parent.demo@gmail.com',
      studentName: 'Aarav Sharma',
      teacherId: 'tch-kavitha',
      teacherName: 'Mrs. Kavitha Rao',
      subject: 'Extra practice worksheet request for Unit Test 3',
      message: 'Namaste Ma’am, could you please share two extra solved examples for linear equations word problems so Aarav can practice at home?',
      channel: 'Portal',
      timestamp: '2026-12-03T16:20:00.000Z',
      status: 'Acknowledged',
    },
  ];

  const users: StoredUserRecord[] = [
    {
      id: 'usr-parent-demo',
      email: 'parent.demo@gmail.com',
      fullName: 'Priya Sharma',
      role: 'parent',
      passwordHash: parentCred.hash,
      salt: parentCred.salt,
      linkedStudentId: 'stu-101',
      createdAt: '2026-06-01T08:00:00.000Z',
    },
    {
      id: 'usr-teacher-demo',
      email: 'teacher.demo@gmail.com',
      fullName: 'Mrs. Kavitha Rao',
      role: 'teacher',
      passwordHash: teacherCred.hash,
      salt: teacherCred.salt,
      teacherId: 'tch-kavitha',
      createdAt: '2026-06-01T08:00:00.000Z',
    },
    {
      id: 'usr-student-demo',
      email: 'student.demo@gmail.com',
      fullName: 'Aarav Sharma',
      role: 'student',
      passwordHash: studentCred.hash,
      salt: studentCred.salt,
      linkedStudentId: 'stu-101',
      createdAt: '2026-06-01T08:00:00.000Z',
    },
  ];

  return {
    core: {
      users,
      teachers,
      students,
      notices,
      timetable,
      substitutions,
      events,
      assignments,
      parentMessages,
    },
    vaults,
  };
}

export function initializeStore(): void {
  ensureDirectories();
  if (!fs.existsSync(CORE_FILE)) {
    const { core, vaults } = buildSeedData();
    fs.writeFileSync(CORE_FILE, JSON.stringify(core, null, 2), 'utf8');
    for (const [studentId, vault] of Object.entries(vaults)) {
      const vaultPath = resolveStudentVaultPath(studentId);
      fs.writeFileSync(vaultPath, JSON.stringify(vault, null, 2), 'utf8');
    }
  }
}

export function readCore(): CoreDatabase {
  initializeStore();
  const raw = fs.readFileSync(CORE_FILE, 'utf8');
  return JSON.parse(raw) as CoreDatabase;
}

export function writeCore(core: CoreDatabase): void {
  ensureDirectories();
  fs.writeFileSync(CORE_FILE, JSON.stringify(core, null, 2), 'utf8');
}

export function readStudentVault(studentId: string): StudentVault {
  initializeStore();
  const vaultPath = resolveStudentVaultPath(studentId);
  if (!fs.existsSync(vaultPath)) {
    const emptyVault: StudentVault = {
      studentId,
      storagePath: `data/students/${studentId}.json`,
      updatedAt: new Date().toISOString(),
      remarks: [],
      attendance: [],
      scores: [],
    };
    fs.writeFileSync(vaultPath, JSON.stringify(emptyVault, null, 2), 'utf8');
    return emptyVault;
  }
  return JSON.parse(fs.readFileSync(vaultPath, 'utf8')) as StudentVault;
}

export function writeStudentVault(studentId: string, vault: StudentVault): void {
  ensureDirectories();
  const vaultPath = resolveStudentVaultPath(studentId);
  vault.updatedAt = new Date().toISOString();
  fs.writeFileSync(vaultPath, JSON.stringify(vault, null, 2), 'utf8');
}

export function getAllStudentsWithVaults(): StudentWithVault[] {
  const core = readCore();
  return core.students.map((profile) => ({
    profile,
    vault: readStudentVault(profile.id),
  }));
}

export function addStudentRecord(input: {
  name: string;
  rollNumber: string;
  className: string;
  section: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
}): StudentWithVault {
  const core = readCore();
  const cleanId = `stu-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const profile: StudentProfile = {
    id: cleanId,
    rollNumber: input.rollNumber.trim(),
    name: input.name.trim(),
    className: input.className.trim(),
    section: input.section.trim() || 'A',
    parentName: input.parentName.trim(),
    parentEmail: input.parentEmail.trim().toLowerCase(),
    parentPhone: input.parentPhone.trim(),
    storageKey: `data/students/${cleanId}.json`,
    createdAt: new Date().toISOString(),
  };

  const vault: StudentVault = {
    studentId: cleanId,
    storagePath: `data/students/${cleanId}.json`,
    updatedAt: new Date().toISOString(),
    remarks: [],
    attendance: [],
    scores: [],
  };

  core.students.push(profile);
  writeCore(core);
  writeStudentVault(cleanId, vault);

  return { profile, vault };
}

export function appendStudentRemark(studentId: string, remark: Omit<StudentRemark, 'id'>): StudentVault {
  const vault = readStudentVault(studentId);
  vault.remarks.unshift({
    id: `rem-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
    ...remark,
  });
  writeStudentVault(studentId, vault);
  return vault;
}

export function appendStudentAttendance(studentId: string, entry: Omit<AttendanceEntry, 'id'>): StudentVault {
  const vault = readStudentVault(studentId);
  const existingIdx = vault.attendance.findIndex((item) => item.date === entry.date);
  const newEntry: AttendanceEntry = {
    id: `att-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
    ...entry,
  };
  if (existingIdx >= 0) {
    vault.attendance[existingIdx] = newEntry;
  } else {
    vault.attendance.unshift(newEntry);
  }
  writeStudentVault(studentId, vault);
  return vault;
}

export function appendStudentScore(studentId: string, score: Omit<ScoreEntry, 'id'>): StudentVault {
  const vault = readStudentVault(studentId);
  vault.scores.unshift({
    id: `scr-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
    ...score,
  });
  writeStudentVault(studentId, vault);
  return vault;
}
