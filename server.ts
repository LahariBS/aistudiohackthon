import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  addStudentRecord,
  appendStudentAttendance,
  appendStudentRemark,
  appendStudentScore,
  getAllStudentsWithVaults,
  hashPassword,
  initializeStore,
  readCore,
  readStudentVault,
  verifyPassword,
  writeCore,
  type StoredUserRecord,
} from './server/store.ts';
import type {
  AuthUser,
  PortalPayload,
  PublicOverviewPayload,
  TeacherSubstitution,
  UserRole,
} from './src/types.ts';

dotenv.config();
initializeStore();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const SESSIONS_FILE = path.resolve(process.cwd(), 'data', 'sessions.json');

interface PendingTwoFactorChallenge {
  challengeId: string;
  userId: string;
  email: string;
  role: UserRole;
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

interface StoredSession {
  tokenHash: string;
  userId: string;
  expiresAt: number;
}

const pendingChallenges = new Map<string, PendingTwoFactorChallenge>();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function readSessions(): StoredSession[] {
  try {
    if (!fs.existsSync(SESSIONS_FILE)) return [];
    const list = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8')) as StoredSession[];
    const now = Date.now();
    return Array.isArray(list) ? list.filter((s) => s.expiresAt > now) : [];
  } catch {
    return [];
  }
}

function writeSessions(sessions: StoredSession[]): void {
  const dir = path.dirname(SESSIONS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf8');
}

function saveSessionToken(token: string, userId: string): void {
  const sessions = readSessions();
  sessions.push({
    tokenHash: hashToken(token),
    userId,
    expiresAt: Date.now() + 12 * 60 * 60 * 1000,
  });
  writeSessions(sessions);
}

function deleteSessionToken(token: string): void {
  const targetHash = hashToken(token);
  const sessions = readSessions().filter((s) => s.tokenHash !== targetHash);
  writeSessions(sessions);
}

function hashOtp(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function toAuthUser(u: StoredUserRecord): AuthUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    linkedStudentId: u.linkedStudentId,
    teacherId: u.teacherId,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidRole(role: unknown): role is UserRole {
  return role === 'parent' || role === 'teacher' || role === 'student';
}

function getAuthenticatedUser(req: Request): StoredUserRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const targetHash = hashToken(token);
  const sessions = readSessions();
  const session = sessions.find((s) => s.tokenHash === targetHash);
  if (!session || session.expiresAt < Date.now()) {
    return null;
  }
  const core = readCore();
  return core.users.find((u) => u.id === session.userId) ?? null;
}

interface AuthedRequest extends Request {
  currentUser?: StoredUserRecord;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in and verify your 2-step code.' });
    return;
  }
  req.currentUser = user;
  next();
}

function requireTeacher(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.currentUser || req.currentUser.role !== 'teacher') {
    res.status(403).json({ error: 'Teacher role authorization required for this action.' });
    return;
  }
  next();
}

// ---------- Public Overview Route (1st Dashboard) ----------
app.get('/api/public/overview', (_req: Request, res: Response) => {
  const core = readCore();
  const allStudents = getAllStudentsWithVaults();

  const summaryRemarks = allStudents
    .flatMap((s) =>
      s.vault.remarks.map((r) => ({
        studentName: s.profile.name,
        className: s.profile.className,
        subject: r.subject,
        category: r.category,
        teacherName: r.teacherName,
        date: r.date,
        text: r.text,
      }))
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const scoreBuckets = new Map<string, { examTitle: string; scores: number[]; maxScore: number }>();
  for (const s of allStudents) {
    for (const sc of s.vault.scores) {
      const key = `${sc.subject}__${sc.examTitle}`;
      const existing = scoreBuckets.get(key) ?? {
        examTitle: sc.examTitle,
        scores: [],
        maxScore: sc.maxScore,
      };
      existing.scores.push(sc.score);
      scoreBuckets.set(key, existing);
    }
  }

  const summaryScores = Array.from(scoreBuckets.entries()).map(([key, bucket]) => {
    const [subject] = key.split('__');
    const sum = bucket.scores.reduce((acc, v) => acc + v, 0);
    return {
      subject,
      examTitle: bucket.examTitle,
      avgScore: Math.round(sum / bucket.scores.length),
      maxScore: bucket.maxScore,
      topScore: Math.max(...bucket.scores),
    };
  });

  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  for (const s of allStudents) {
    for (const a of s.vault.attendance) {
      if (a.status === 'present') presentCount += 1;
      else if (a.status === 'absent') absentCount += 1;
      else if (a.status === 'late') lateCount += 1;
    }
  }
  const totalAttendanceEntries = presentCount + absentCount + lateCount;
  const overallRate =
    totalAttendanceEntries > 0
      ? Math.round(((presentCount + lateCount) / totalAttendanceEntries) * 100)
      : 100;

  const payload: PublicOverviewPayload = {
    schoolName: 'VidyaBridge Public Academy',
    academicTerm: 'Academic Year 2026 - Term II',
    notices: core.notices,
    timetable: core.timetable,
    substitutions: core.substitutions,
    events: core.events,
    assignments: core.assignments,
    summaryRemarks,
    summaryScores,
    attendanceSummary: {
      overallRate,
      presentCount,
      absentCount,
      lateCount,
      totalStudents: core.students.length,
    },
  };

  res.json(payload);
});

// ---------- Auth Step 1: Gmail + Password (Sign In or Sign Up) ----------
app.post('/api/auth/login-step1', (req: Request, res: Response) => {
  const { email, password, role, mode, fullName } = req.body ?? {};

  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    res.status(400).json({ error: 'Please enter a valid Gmail address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }
  if (!isValidRole(role)) {
    res.status(400).json({ error: 'Please select Parent, Teacher, or Student.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const core = readCore();
  let user = core.users.find((u) => u.email === normalizedEmail && u.role === role);

  if (mode === 'signup') {
    if (user) {
      res.status(409).json({ error: 'An account with this Gmail and role already exists. Please switch to Sign In.' });
      return;
    }
    const cleanName =
      typeof fullName === 'string' && fullName.trim().length >= 2
        ? fullName.trim().slice(0, 80)
        : normalizedEmail.split('@')[0];

    const { hash, salt } = hashPassword(password);
    const matchedStudent =
      role === 'parent'
        ? core.students.find((s) => s.parentEmail === normalizedEmail) ?? core.students[0]
        : role === 'student'
        ? core.students[0]
        : undefined;

    const newUser: StoredUserRecord = {
      id: `usr-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
      email: normalizedEmail,
      fullName: cleanName,
      role,
      passwordHash: hash,
      salt,
      linkedStudentId: matchedStudent?.id,
      teacherId: role === 'teacher' ? core.teachers[0]?.id : undefined,
      createdAt: new Date().toISOString(),
    };
    core.users.push(newUser);
    writeCore(core);
    user = newUser;
  } else {
    if (!user) {
      res.status(401).json({
        error: `No ${role} account found for ${normalizedEmail}. Try Create Account or use the quick demo sign-in.`,
      });
      return;
    }
    if (!verifyPassword(password, user.passwordHash, user.salt)) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }
  }

  const otpCode = String(crypto.randomInt(100000, 999999));
  const challengeId = crypto.randomBytes(16).toString('hex');
  pendingChallenges.set(challengeId, {
    challengeId,
    userId: user.id,
    email: user.email,
    role: user.role,
    codeHash: hashOtp(otpCode),
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
  });

  const [localPart, domainPart] = user.email.split('@');
  const maskedEmail = `${localPart.slice(0, 2)}***@${domainPart}`;

  res.json({
    requiresTwoFactor: true,
    challengeId,
    maskedEmail,
    role: user.role,
    previewCode: otpCode,
  });
});

// ---------- Auth Step 2: 2-Step Verification Code ----------
app.post('/api/auth/verify-2fa', (req: Request, res: Response) => {
  const { challengeId, code } = req.body ?? {};
  if (typeof challengeId !== 'string' || typeof code !== 'string') {
    res.status(400).json({ error: 'Verification challenge and 6-digit code are required.' });
    return;
  }

  const challenge = pendingChallenges.get(challengeId);
  if (!challenge) {
    res.status(400).json({ error: 'Verification session expired. Please sign in again.' });
    return;
  }
  if (challenge.expiresAt < Date.now()) {
    pendingChallenges.delete(challengeId);
    res.status(400).json({ error: 'Verification code expired. Please request a new code.' });
    return;
  }
  if (challenge.attempts >= 5) {
    pendingChallenges.delete(challengeId);
    res.status(429).json({ error: 'Too many invalid attempts. Please sign in again.' });
    return;
  }

  const cleanCode = code.trim();
  const submittedHash = Buffer.from(hashOtp(cleanCode), 'hex');
  const expectedHash = Buffer.from(challenge.codeHash, 'hex');
  const matches =
    submittedHash.length === expectedHash.length &&
    crypto.timingSafeEqual(submittedHash, expectedHash);

  if (!matches) {
    challenge.attempts += 1;
    res.status(401).json({ error: 'Invalid 6-digit verification code. Please check and retry.' });
    return;
  }

  pendingChallenges.delete(challengeId);

  const core = readCore();
  const user = core.users.find((u) => u.id === challenge.userId);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  saveSessionToken(token, user.id);

  res.json({
    token,
    user: toAuthUser(user),
  });
});

app.post('/api/auth/resend-2fa', (req: Request, res: Response) => {
  const { challengeId } = req.body ?? {};
  if (typeof challengeId !== 'string') {
    res.status(400).json({ error: 'Invalid verification session.' });
    return;
  }
  const challenge = pendingChallenges.get(challengeId);
  if (!challenge) {
    res.status(404).json({ error: 'Verification session expired. Please sign in again.' });
    return;
  }

  const newOtp = String(crypto.randomInt(100000, 999999));
  challenge.codeHash = hashOtp(newOtp);
  challenge.expiresAt = Date.now() + 10 * 60 * 1000;
  challenge.attempts = 0;

  res.json({
    message: 'A new 6-digit verification code has been issued.',
    previewCode: newOtp,
  });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    deleteSessionToken(token);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  res.json({ user: toAuthUser(req.currentUser!) });
});

// ---------- Role-Scoped Portal Data ----------
app.get('/api/portal/data', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.currentUser!;
  const core = readCore();
  const allStudents = getAllStudentsWithVaults();

  if (user.role === 'teacher') {
    const payload: PortalPayload = {
      user: toAuthUser(user),
      notices: core.notices,
      timetable: core.timetable,
      substitutions: core.substitutions,
      events: core.events,
      assignments: core.assignments,
      teachers: core.teachers,
      students: allStudents,
      activeStudent: allStudents[0],
      parentMessages: core.parentMessages,
    };
    res.json(payload);
    return;
  }

  const requestedStudentId =
    typeof req.query.studentId === 'string' ? req.query.studentId : undefined;

  if (user.role === 'parent') {
    const childPool = allStudents.filter(
      (s) => s.profile.parentEmail === user.email || s.profile.id === user.linkedStudentId
    );
    const availableChildren = childPool.length > 0 ? childPool : [allStudents[0]].filter(Boolean);
    const activeStudent =
      (requestedStudentId && availableChildren.find((s) => s.profile.id === requestedStudentId)) ||
      availableChildren[0];

    const payload: PortalPayload = {
      user: toAuthUser(user),
      notices: core.notices.filter((n) => n.targetAudience === 'All' || n.targetAudience === 'Parents'),
      timetable: core.timetable,
      substitutions: core.substitutions,
      events: core.events,
      assignments: core.assignments,
      teachers: core.teachers,
      students: availableChildren,
      activeStudent,
      parentMessages: core.parentMessages.filter((m) => m.parentEmail === user.email),
    };
    res.json(payload);
    return;
  }

  // Student role: strictly scoped student record + student notices
  const studentRecord =
    allStudents.find((s) => s.profile.id === user.linkedStudentId) ?? allStudents[0];

  const payload: PortalPayload = {
    user: toAuthUser(user),
    notices: core.notices.filter((n) => n.targetAudience === 'All' || n.targetAudience === 'Students'),
    timetable: core.timetable,
    substitutions: core.substitutions,
    events: core.events,
    assignments: core.assignments,
    teachers: core.teachers,
    students: studentRecord ? [studentRecord] : [],
    activeStudent: studentRecord,
    parentMessages: [],
  };
  res.json(payload);
});

// ---------- Teacher Data Entry & Per-Student Separate Storage ----------
app.post('/api/teacher/students', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const { name, rollNumber, className, section, parentName, parentEmail, parentPhone } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof rollNumber !== 'string' || !rollNumber.trim()) {
    res.status(400).json({ error: 'Student name and roll number are required.' });
    return;
  }

  const created = addStudentRecord({
    name,
    rollNumber,
    className: typeof className === 'string' && className.trim() ? className : 'Grade 8-A',
    section: typeof section === 'string' && section.trim() ? section : 'A',
    parentName: typeof parentName === 'string' ? parentName : 'Guardian',
    parentEmail: typeof parentEmail === 'string' ? parentEmail : 'parent@gmail.com',
    parentPhone: typeof parentPhone === 'string' ? parentPhone : '+91 98000 00000',
  });

  res.status(201).json(created);
});

app.get('/api/teacher/students/:id/vault', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const vault = readStudentVault(id);
    res.json(vault);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/teacher/students/:id/remarks', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const studentId = String(req.params.id);
  const { subject, category, text, date } = req.body ?? {};
  if (typeof text !== 'string' || text.trim().length < 3) {
    res.status(400).json({ error: 'Please write a remark of at least 3 characters.' });
    return;
  }

  const allowedCategories = ['academic', 'behavioral', 'intervention', 'commendation'] as const;
  const cleanCategory = allowedCategories.includes(category) ? category : 'academic';

  try {
    const updatedVault = appendStudentRemark(studentId, {
      date: typeof date === 'string' && date ? date : new Date().toISOString().slice(0, 10),
      subject: typeof subject === 'string' && subject.trim() ? subject.trim() : 'General',
      category: cleanCategory,
      teacherName: req.currentUser!.fullName,
      teacherId: req.currentUser!.teacherId || 'tch-kavitha',
      text: text.trim().slice(0, 1000),
    });
    res.status(201).json(updatedVault);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/teacher/students/:id/attendance', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const studentId = String(req.params.id);
  const { date, status, note } = req.body ?? {};
  const allowedStatus = ['present', 'absent', 'late'] as const;
  if (!allowedStatus.includes(status)) {
    res.status(400).json({ error: 'Attendance status must be present, absent, or late.' });
    return;
  }

  try {
    const updatedVault = appendStudentAttendance(studentId, {
      date: typeof date === 'string' && date ? date : new Date().toISOString().slice(0, 10),
      status,
      markedBy: req.currentUser!.fullName,
      note: typeof note === 'string' && note.trim() ? note.trim().slice(0, 200) : undefined,
    });
    res.status(201).json(updatedVault);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/teacher/attendance/bulk', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const { date, records } = req.body ?? {};
  if (!Array.isArray(records) || records.length === 0) {
    res.status(400).json({ error: 'Attendance records array is required.' });
    return;
  }
  const entryDate = typeof date === 'string' && date ? date : new Date().toISOString().slice(0, 10);
  const allowedStatus = new Set(['present', 'absent', 'late']);

  try {
    for (const rec of records) {
      if (typeof rec?.studentId === 'string' && allowedStatus.has(rec?.status)) {
        appendStudentAttendance(rec.studentId, {
          date: entryDate,
          status: rec.status,
          markedBy: req.currentUser!.fullName,
          note: typeof rec.note === 'string' && rec.note.trim() ? rec.note.trim() : undefined,
        });
      }
    }
    res.json({ ok: true, count: records.length, date: entryDate });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/teacher/students/:id/scores', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const studentId = String(req.params.id);
  const { subject, examTitle, score, maxScore, date, remarks } = req.body ?? {};
  const numericScore = Number(score);
  const numericMax = Number(maxScore) || 100;

  if (typeof subject !== 'string' || !subject.trim() || typeof examTitle !== 'string' || !examTitle.trim()) {
    res.status(400).json({ error: 'Subject and exam title are required.' });
    return;
  }
  if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > numericMax) {
    res.status(400).json({ error: `Score must be between 0 and ${numericMax}.` });
    return;
  }

  try {
    const updatedVault = appendStudentScore(studentId, {
      subject: subject.trim(),
      examTitle: examTitle.trim(),
      score: numericScore,
      maxScore: numericMax,
      date: typeof date === 'string' && date ? date : new Date().toISOString().slice(0, 10),
      teacherName: req.currentUser!.fullName,
      remarks: typeof remarks === 'string' && remarks.trim() ? remarks.trim() : undefined,
    });
    res.status(201).json(updatedVault);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post('/api/teacher/notices', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const { title, content, category, targetAudience } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) {
    res.status(400).json({ error: 'Notice title and content are required.' });
    return;
  }
  const core = readCore();
  const newNotice = {
    id: `not-${Date.now().toString(36)}`,
    title: title.trim().slice(0, 140),
    content: content.trim().slice(0, 1500),
    category: ['Academic', 'Exam', 'Holiday', 'Urgent', 'General'].includes(category) ? category : 'General',
    targetAudience: ['All', 'Parents', 'Students', 'Teachers'].includes(targetAudience) ? targetAudience : 'All',
    date: new Date().toISOString().slice(0, 10),
    postedBy: req.currentUser!.fullName,
  };
  core.notices.unshift(newNotice);
  writeCore(core);
  res.status(201).json(newNotice);
});

app.post('/api/teacher/assignments', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const { subject, className, title, description, dueDate } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || typeof subject !== 'string' || !subject.trim()) {
    res.status(400).json({ error: 'Subject and assignment title are required.' });
    return;
  }
  const core = readCore();
  const item = {
    id: `asg-${Date.now().toString(36)}`,
    subject: subject.trim(),
    className: typeof className === 'string' && className.trim() ? className.trim() : 'Grade 8-A',
    title: title.trim().slice(0, 140),
    description: typeof description === 'string' ? description.trim().slice(0, 1000) : '',
    dueDate: typeof dueDate === 'string' && dueDate ? dueDate : new Date().toISOString().slice(0, 10),
    assignedBy: req.currentUser!.fullName,
    status: 'Active' as const,
  };
  core.assignments.unshift(item);
  writeCore(core);
  res.status(201).json(item);
});

app.post('/api/teacher/events', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const { title, date, time, location, category, description } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || typeof date !== 'string' || !date.trim()) {
    res.status(400).json({ error: 'Event title and date are required.' });
    return;
  }
  const core = readCore();
  const evt = {
    id: `evt-${Date.now().toString(36)}`,
    title: title.trim(),
    date: date.trim(),
    time: typeof time === 'string' && time.trim() ? time.trim() : '10:00 AM - 12:00 PM',
    location: typeof location === 'string' && location.trim() ? location.trim() : 'Main Auditorium',
    category: ['Academic', 'Sports', 'Cultural', 'PTM'].includes(category) ? category : 'Academic',
    description: typeof description === 'string' ? description.trim() : '',
  };
  core.events.push(evt);
  core.events.sort((a, b) => a.date.localeCompare(b.date));
  writeCore(core);
  res.status(201).json(evt);
});

app.post('/api/teacher/substitutions', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const {
    date,
    day,
    period,
    timeRange,
    className,
    subject,
    absentTeacherId,
    substituteTeacherId,
    notes,
  } = req.body ?? {};

  const core = readCore();
  const absentTeacher = core.teachers.find((t) => t.id === absentTeacherId);
  const subTeacher = core.teachers.find((t) => t.id === substituteTeacherId);

  if (!absentTeacher || !subTeacher) {
    res.status(400).json({ error: 'Please select both the absent teacher and substitute teacher.' });
    return;
  }
  if (absentTeacher.id === subTeacher.id) {
    res.status(400).json({ error: 'Substitute teacher must be different from the absent teacher.' });
    return;
  }

  const sub: TeacherSubstitution = {
    id: `sub-${Date.now().toString(36)}`,
    date: typeof date === 'string' && date ? date : new Date().toISOString().slice(0, 10),
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].includes(day) ? day : 'Mon',
    period: Number(period) || 1,
    timeRange: typeof timeRange === 'string' && timeRange.trim() ? timeRange.trim() : '08:30 - 09:20',
    className: typeof className === 'string' && className.trim() ? className.trim() : 'Grade 8-A',
    subject: typeof subject === 'string' && subject.trim() ? subject.trim() : absentTeacher.subject,
    absentTeacherId: absentTeacher.id,
    absentTeacherName: absentTeacher.name,
    substituteTeacherId: subTeacher.id,
    substituteTeacherName: subTeacher.name,
    notes: typeof notes === 'string' ? notes.trim().slice(0, 500) : '',
    status: 'Confirmed',
  };

  core.substitutions.unshift(sub);
  writeCore(core);
  res.status(201).json(sub);
});

app.delete('/api/teacher/substitutions/:id', requireAuth, requireTeacher, (req: AuthedRequest, res: Response) => {
  const id = String(req.params.id);
  const core = readCore();
  core.substitutions = core.substitutions.filter((s) => s.id !== id);
  writeCore(core);
  res.json({ ok: true });
});

// ---------- Parent Contact Teacher ----------
app.post('/api/parent/contact-teacher', requireAuth, (req: AuthedRequest, res: Response) => {
  const { teacherId, studentName, subject, message, channel } = req.body ?? {};
  if (typeof teacherId !== 'string' || typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Teacher selection and message are required.' });
    return;
  }
  const core = readCore();
  const teacher = core.teachers.find((t) => t.id === teacherId);
  if (!teacher) {
    res.status(404).json({ error: 'Teacher profile not found.' });
    return;
  }

  const msg = {
    id: `msg-${Date.now().toString(36)}`,
    parentName: req.currentUser!.fullName,
    parentEmail: req.currentUser!.email,
    studentName: typeof studentName === 'string' && studentName.trim() ? studentName.trim() : 'Student',
    teacherId: teacher.id,
    teacherName: teacher.name,
    subject: typeof subject === 'string' && subject.trim() ? subject.trim() : 'Parent Inquiry',
    message: message.trim().slice(0, 1000),
    channel: ['Portal', 'Phone Callback', 'WhatsApp'].includes(channel) ? channel : 'Portal',
    timestamp: new Date().toISOString(),
    status: 'Sent' as const,
  };

  core.parentMessages.unshift(msg);
  writeCore(core);
  res.status(201).json(msg);
});

// ---------- Student Assignment Completion Toggle ----------
app.post('/api/student/assignments/:id/toggle', requireAuth, (req: AuthedRequest, res: Response) => {
  const id = String(req.params.id);
  const core = readCore();
  const item = core.assignments.find((a) => a.id === id);
  if (!item) {
    res.status(404).json({ error: 'Assignment not found.' });
    return;
  }
  item.status = item.status === 'Completed' ? 'Active' : 'Completed';
  writeCore(core);
  res.json(item);
});

// ---------- Gemini AI Parent Assistant & Kannada / Hindi Translator ----------
function buildAiPromptPayload(req: AuthedRequest) {
  const { mode, targetLanguage, textToTranslate, question, studentId } = req.body ?? {};

  const languageLabel =
    targetLanguage === 'kn'
      ? 'Kannada (ಕನ್ನಡ)'
      : targetLanguage === 'hi'
      ? 'Hindi (हिन्दी)'
      : 'English';

  const core = readCore();
  const studentProfile =
    core.students.find((s) => s.id === (studentId || req.currentUser?.linkedStudentId)) ??
    core.students[0];
  const vault = studentProfile ? readStudentVault(studentProfile.id) : null;

  const studentContext =
    studentProfile && vault
      ? JSON.stringify({
          studentName: studentProfile.name,
          className: studentProfile.className,
          rollNumber: studentProfile.rollNumber,
          scores: vault.scores,
          recentRemarks: vault.remarks.slice(0, 5),
          attendanceStats: {
            totalDaysRecorded: vault.attendance.length,
            present: vault.attendance.filter((a) => a.status === 'present').length,
            absent: vault.attendance.filter((a) => a.status === 'absent').length,
            late: vault.attendance.filter((a) => a.status === 'late').length,
          },
          activeSubstitutions: core.substitutions,
          upcomingAssignments: core.assignments.filter((a) => a.status === 'Active'),
        })
      : '{}';

  if (mode === 'translate') {
    if (typeof textToTranslate !== 'string' || !textToTranslate.trim()) {
      return { error: 'Please provide text or select a school notice/remark to translate.' };
    }
    return {
      languageLabel,
      systemInstruction: `You are VidyaBridge's multilingual parent communication assistant. Translate the provided school message, remark, or academic report accurately and warmly into ${languageLabel}. Preserve names, numbers, and dates clearly. Use natural, respectful parent-friendly language in the requested script (${languageLabel}). Do not wrap output in markdown code blocks.`,
      prompt: `Translate the following school update into ${languageLabel}:\n\n${textToTranslate.trim().slice(0, 3000)}`,
    };
  }

  const userQuestion =
    typeof question === 'string' && question.trim()
      ? question.trim().slice(0, 1500)
      : 'Summarize my child’s current academic progress, attendance health, and suggest an intervention plan for home.';

  return {
    languageLabel,
    systemInstruction: `You are VidyaBridge Smart School Intervention Assistant helping a parent understand their child's progress, attendance, teacher remarks, and assignments.
Respond strictly in ${languageLabel} using clear, supportive, practical language (if Kannada, use natural Kannada script ಕನ್ನಡ; if Hindi, use natural Devanagari script हिन्दी).
Ground every statement in the provided student record. Highlight strengths, flag any subject or attendance risk gently, and give 2-3 concrete home support steps. Keep the response concise (under 220 words) with clear bullet points.`,
    prompt: `Student Academic Record Context:\n${studentContext}\n\nParent Question:\n${userQuestion}`,
  };
}

app.post('/api/ai/assist', requireAuth, async (req: AuthedRequest, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: 'GEMINI_API_KEY is not configured in server secrets. Please set it in Settings > Secrets.',
    });
    return;
  }

  const built = buildAiPromptPayload(req);
  if ('error' in built) {
    res.status(400).json({ error: built.error });
    return;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: built.prompt,
      config: {
        systemInstruction: built.systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    res.json({
      reply: response.text ?? '',
      language: built.languageLabel,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI service error';
    res.status(502).json({
      error: `AI assistant error: ${message}`,
    });
  }
});

app.post('/api/ai/assist-stream', requireAuth, async (req: AuthedRequest, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: 'GEMINI_API_KEY is not configured in server secrets. Please set it in Settings > Secrets.',
    });
    return;
  }

  const built = buildAiPromptPayload(req);
  if ('error' in built) {
    res.status(400).json({ error: built.error });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  try {
    res.write(`data: ${JSON.stringify({ type: 'meta', language: built.languageLabel })}\n\n`);
    const stream = await ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: built.prompt,
      config: {
        systemInstruction: built.systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk.text })}\n\n`);
      }
    }
    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI service error';
    res.write(`data: ${JSON.stringify({ type: 'error', error: `AI assistant error: ${message}` })}\n\n`);
    res.end();
  }
});

// ---------- Project Archive Export (for PPT generation / download) ----------
app.get('/api/project-export.zip', (_req: Request, res: Response) => {
  const zipPath = path.resolve(process.cwd(), 'exports', 'vidyabridge-project.zip');
  if (!fs.existsSync(zipPath)) {
    res.status(404).json({ error: 'Project archive is not generated yet.' });
    return;
  }
  res.download(zipPath, 'vidyabridge-project.zip');
});

// ---------- Vite Middleware / Static Serving ----------
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VidyaBridge server listening on http://localhost:${PORT}`);
  });
}

startServer();
