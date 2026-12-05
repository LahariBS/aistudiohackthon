import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, LogOut, School } from 'lucide-react';
import {
  AssignmentsView,
  AttendanceView,
  EventCalendarView,
  NoticeBoardView,
  QuickCalendarNoticeStrip,
  RemarksView,
  ScoresView,
  TimetableView,
} from './components/SchoolSections';
import {
  AuthenticationFlow,
  RoleSelectionScreen,
} from './components/RoleSelectionAndAuth';
import {
  ParentAiAssistantView,
  TeachersDirectoryView,
} from './components/ParentPortalExtras';
import {
  ParentInboxView,
  StudentsVaultManager,
  TeacherDataEntryHub,
  TeacherSubstitutionView,
} from './components/TeacherWorkspace';
import { OfflineIndicator, PWAInstallButton } from './components/PwaControls';
import { FloatingRobotMascot } from './components/FloatingRobotMascot';
import type {
  AuthUser,
  MenuSection,
  ParentExtraSection,
  PortalPayload,
  PublicOverviewPayload,
  TeacherExtraSection,
  UserRole,
} from './types';

type AppStage = 'overview' | 'role-select' | 'auth' | 'portal';

const CORE_MENU_ITEMS: Array<{ id: MenuSection; label: string }> = [
  { id: 'notice-board', label: 'Notice Board' },
  { id: 'timetable', label: 'Class Timetable' },
  { id: 'remarks', label: 'Remark' },
  { id: 'events', label: 'Event Calendar' },
  { id: 'scores', label: 'Score' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'assignments', label: 'Assignment' },
];

export default function App() {
  const [stage, setStage] = useState<AppStage>('overview');
  const [selectedRole, setSelectedRole] = useState<UserRole>('parent');

  // Public overview state
  const [overview, setOverview] = useState<PublicOverviewPayload | null>(null);
  const [overviewTab, setOverviewTab] = useState<MenuSection>('notice-board');
  const [loadingOverview, setLoadingOverview] = useState(true);

  // Authenticated portal state (Bearer token stored strictly in React memory)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [portalData, setPortalData] = useState<PortalPayload | null>(null);
  const [portalTab, setPortalTab] = useState<
    MenuSection | ParentExtraSection | TeacherExtraSection
  >('notice-board');
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [translatePreset, setTranslatePreset] = useState<string | undefined>(undefined);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const res = await fetch('/api/public/overview');
      if (res.ok) {
        const data: PublicOverviewPayload = await res.json();
        setOverview(data);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const loadPortalData = useCallback(
    async (token: string, studentId?: string) => {
      const qs = studentId ? `?studentId=${encodeURIComponent(studentId)}` : '';
      const res = await fetch(`/api/portal/data${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data: PortalPayload = await res.json();
        setPortalData(data);
        if (data.activeStudent) {
          setSelectedChildId(data.activeStudent.profile.id);
        }
      }
    },
    []
  );

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleAuthenticated(token: string, user: AuthUser) {
    setAuthToken(token);
    setCurrentUser(user);
    await loadPortalData(token);

    if (user.role === 'teacher') {
      setPortalTab('students-vault');
    } else if (user.role === 'parent') {
      setPortalTab('scores');
    } else {
      setPortalTab('notice-board');
    }
    setStage('portal');
  }

  async function handleSignOut() {
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setAuthToken(null);
    setCurrentUser(null);
    setPortalData(null);
    setTranslatePreset(undefined);
    setStage('overview');
    loadOverview();
  }

  async function handleToggleAssignment(assignmentId: string) {
    if (!authToken) return;
    const res = await fetch(`/api/student/assignments/${assignmentId}/toggle`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      loadPortalData(authToken, selectedChildId);
    }
  }

  if (stage === 'role-select') {
    return (
      <RoleSelectionScreen
        onSelectRole={(role) => {
          setSelectedRole(role);
          setStage('auth');
        }}
        onBack={() => setStage('overview')}
      />
    );
  }

  if (stage === 'auth') {
    return (
      <AuthenticationFlow
        role={selectedRole}
        onBackToRoles={() => setStage('role-select')}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  // ---------- Authenticated Role Portal ----------
  if (stage === 'portal' && currentUser && portalData && authToken) {
    const activeStudent = portalData.activeStudent;

    // Student gets ONLY the 7 core menu bar options as requested
    const roleMenuItems: Array<{
      id: MenuSection | ParentExtraSection | TeacherExtraSection;
      label: string;
    }> =
      currentUser.role === 'student'
        ? CORE_MENU_ITEMS
        : currentUser.role === 'parent'
        ? [
            ...CORE_MENU_ITEMS,
            { id: 'teachers', label: 'Teachers & Contact' },
            { id: 'ai-assistant', label: 'AI Assistant (KN/HI)' },
          ]
        : [
            ...CORE_MENU_ITEMS,
            { id: 'students-vault', label: 'Students & Vaults' },
            { id: 'data-entry', label: 'Data Entry' },
            { id: 'substitutions', label: 'Substitutions' },
            { id: 'parent-inbox', label: 'Parent Inbox' },
          ];

    const childAttendanceRate = activeStudent
      ? (() => {
          const total = activeStudent.vault.attendance.length;
          if (total === 0) return 100;
          const ok = activeStudent.vault.attendance.filter((a) => a.status !== 'absent').length;
          return Math.round((ok / total) * 100);
        })()
      : 100;

    const childAvgScore = activeStudent
      ? (() => {
          const list = activeStudent.vault.scores;
          if (list.length === 0) return 0;
          return Math.round(
            list.reduce((acc, s) => acc + (s.score / s.maxScore) * 100, 0) / list.length
          );
        })()
      : 0;

    return (
      <div className="min-h-screen bg-[#0b0a1a] bg-[radial-gradient(ellipse_at_top,_rgba(124,92,255,0.16),_transparent_58%)] text-slate-100">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d0c21]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-6 py-3.5">
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              VidyaBridge
            </span>

            <nav
              aria-label="Portal Navigation"
              className="flex flex-1 items-center gap-5 overflow-x-auto text-sm font-medium text-slate-300"
            >
              {roleMenuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPortalTab(item.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                    portalTab === item.id
                      ? 'border-violet-400 font-semibold text-white'
                      : 'border-transparent hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleSignOut}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1320px] px-6 py-8 space-y-8">
          {/* Role context bar */}
          {currentUser.role !== 'student' && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                  {currentUser.role === 'parent' ? 'Parent & Child Intervention Portal' : 'Teacher Academic Command Center'}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h1 className="text-xl font-bold text-white">
                    Welcome, {currentUser.fullName}
                  </h1>
                  <PWAInstallButton variant="compact" />
                </div>
                <p className="text-xs text-slate-400">{currentUser.email}</p>
              </div>

              {currentUser.role === 'parent' && activeStudent && (
                <div className="flex flex-wrap items-center gap-6">
                  {portalData.students.length > 1 && (
                    <select
                      value={selectedChildId}
                      onChange={(e) => {
                        setSelectedChildId(e.target.value);
                        loadPortalData(authToken, e.target.value);
                      }}
                      className="rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-xs font-semibold text-white"
                    >
                      {portalData.students.map((s) => (
                        <option key={s.profile.id} value={s.profile.id}>
                          {s.profile.name} ({s.profile.className})
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">Child</span>
                    <span className="text-sm font-bold text-white">
                      {activeStudent.profile.name} · {activeStudent.profile.className}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">Score Avg</span>
                    <span className="font-mono text-lg font-bold tabular-nums text-violet-300">
                      {childAvgScore}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">Attendance</span>
                    <span className="font-mono text-lg font-bold tabular-nums text-white">
                      {childAttendanceRate}%
                    </span>
                  </div>
                </div>
              )}

              {currentUser.role === 'teacher' && (
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">Enrolled Students</span>
                    <span className="font-mono text-lg font-bold tabular-nums text-white">
                      {portalData.students.length}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">Active Substitutions</span>
                    <span className="font-mono text-lg font-bold tabular-nums text-amber-300">
                      {portalData.substitutions.length}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Core 7 views */}
          {portalTab === 'notice-board' && (
            <NoticeBoardView
              notices={portalData.notices}
              onTranslateClick={
                currentUser.role === 'parent'
                  ? (text) => {
                      setTranslatePreset(text);
                      setPortalTab('ai-assistant');
                    }
                  : undefined
              }
            />
          )}

          {portalTab === 'timetable' && (
            <TimetableView
              timetable={portalData.timetable}
              substitutions={portalData.substitutions}
            />
          )}

          {portalTab === 'remarks' && (
            <RemarksView
              remarks={
                currentUser.role === 'teacher'
                  ? portalData.students.flatMap((s) =>
                      s.vault.remarks.map((r) => ({
                        ...r,
                        studentName: s.profile.name,
                        className: s.profile.className,
                      }))
                    )
                  : activeStudent?.vault.remarks || []
              }
              studentLabel={
                currentUser.role !== 'teacher' ? activeStudent?.profile.name : undefined
              }
              onTranslateClick={
                currentUser.role === 'parent'
                  ? (text) => {
                      setTranslatePreset(text);
                      setPortalTab('ai-assistant');
                    }
                  : undefined
              }
            />
          )}

          {portalTab === 'events' && <EventCalendarView events={portalData.events} />}

          {portalTab === 'scores' && (
            <ScoresView
              scores={activeStudent?.vault.scores}
              studentLabel={activeStudent?.profile.name}
            />
          )}

          {portalTab === 'attendance' && (
            <AttendanceView
              attendance={activeStudent?.vault.attendance}
              studentLabel={activeStudent?.profile.name}
            />
          )}

          {portalTab === 'assignments' && (
            <AssignmentsView
              assignments={portalData.assignments}
              onToggleAssignment={
                currentUser.role === 'student' ? handleToggleAssignment : undefined
              }
            />
          )}

          {/* Parent extra views */}
          {currentUser.role === 'parent' && portalTab === 'teachers' && (
            <TeachersDirectoryView
              teachers={portalData.teachers}
              studentName={activeStudent?.profile.name || 'your child'}
              parentMessages={portalData.parentMessages}
              token={authToken}
              onMessageSent={() => loadPortalData(authToken, selectedChildId)}
            />
          )}

          {currentUser.role === 'parent' && portalTab === 'ai-assistant' && (
            <ParentAiAssistantView
              token={authToken}
              activeStudent={activeStudent}
              notices={portalData.notices}
              initialTranslateText={translatePreset}
            />
          )}

          {/* Teacher extra views */}
          {currentUser.role === 'teacher' && portalTab === 'students-vault' && (
            <StudentsVaultManager
              students={portalData.students}
              token={authToken}
              onDataChanged={() => loadPortalData(authToken, selectedChildId)}
            />
          )}

          {currentUser.role === 'teacher' && portalTab === 'data-entry' && (
            <TeacherDataEntryHub
              students={portalData.students}
              token={authToken}
              onDataChanged={() => loadPortalData(authToken, selectedChildId)}
            />
          )}

          {currentUser.role === 'teacher' && portalTab === 'substitutions' && (
            <TeacherSubstitutionView
              teachers={portalData.teachers}
              substitutions={portalData.substitutions}
              token={authToken}
              onDataChanged={() => loadPortalData(authToken, selectedChildId)}
            />
          )}

          {currentUser.role === 'teacher' && portalTab === 'parent-inbox' && (
            <ParentInboxView messages={portalData.parentMessages} />
          )}
        </main>

        {currentUser.role === 'parent' && portalTab !== 'ai-assistant' && (
          <button
            type="button"
            onClick={() => setPortalTab('ai-assistant')}
            aria-label="Open Parent AI Assistant"
            title="Open Parent AI Assistant (Kannada / Hindi)"
            className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-violet-400/35 bg-[#171535] shadow-[0_0_26px_rgba(124,92,255,0.45)] transition-transform hover:scale-105"
          >
            <FloatingRobotMascot size="compact" />
          </button>
        )}

        <OfflineIndicator />
      </div>
    );
  }

  // ---------- 1st Dashboard: Public Overview with 7-item Top Menu Bar + Get Started ----------
  return (
    <div className="min-h-screen bg-[#0b0a1a] bg-[radial-gradient(ellipse_at_top_right,_rgba(124,92,255,0.22),_transparent_52%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.12),_transparent_55%)] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d0c21]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
          <button
            type="button"
            onClick={() => setOverviewTab('notice-board')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            VidyaBridge
          </button>

          <nav
            aria-label="Primary School Menu"
            className="flex flex-1 items-center gap-6 overflow-x-auto text-sm font-medium text-slate-300"
          >
            {CORE_MENU_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOverviewTab(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                  overviewTab === item.id
                    ? 'border-violet-400 font-semibold text-white'
                    : 'border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setStage('role-select')}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#7c5cff] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(124,92,255,0.4)] transition-colors hover:bg-[#6c49f5]"
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-6 py-10 space-y-10">
        {/* Hero Overview */}
        <section className="grid items-center gap-8 rounded-2xl border border-white/10 bg-gradient-to-br from-[#141230]/95 via-[#100e26]/95 to-[#0b0a1a] p-8 sm:p-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-semibold text-violet-300">
                {overview?.schoolName || 'VidyaBridge Public Academy'} · {overview?.academicTerm || 'Academic Year 2026 - Term II'}
              </p>
              <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl [text-wrap:balance] leading-[1.12]">
                <span className="block text-[#8b5cf6]">Your</span>
                <span className="text-white">Smart School Management </span>
                <span className="font-semibold text-slate-300">
                  and Intervention Assistant
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#a3a8c3]">
                Unified academic transparency for parents, teachers, and students. Track daily attendance, exam progress, teacher remarks, live timetable substitutions, and multilingual parent support in Kannada and Hindi.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => setStage('role-select')}
                className="whitespace-nowrap inline-flex items-center gap-2 rounded-xl bg-[#7c5cff] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_26px_rgba(124,92,255,0.45)] transition-colors hover:bg-[#6c49f5]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <PWAInstallButton variant="hero" />
              <span className="text-xs text-slate-400">
                Parent · Teacher · Student portals with 2-step Gmail verification
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <FloatingRobotMascot size="hero" />
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
              <School className="h-3.5 w-3.5 text-violet-400" />
              <span>
                {overview
                  ? `Live Campus Snapshot · ${overview.attendanceSummary.overallRate}% Attendance · ${overview.notices.length} Active Notices`
                  : 'Loading school snapshot...'}
              </span>
            </div>
          </div>
        </section>

        {/* Full-width summary strip */}
        {overview && (
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
              <span className="text-xs text-slate-400">Campus Attendance</span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-violet-300">
                {overview.attendanceSummary.overallRate}%
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
              <span className="text-xs text-slate-400">Active Students</span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                {overview.attendanceSummary.totalStudents}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
              <span className="text-xs text-slate-400">Active Assignments</span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                {overview.assignments.filter((a) => a.status === 'Active').length}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
              <span className="text-xs text-slate-400">Substitutions Today</span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-300">
                {overview.substitutions.length}
              </p>
            </div>
          </section>
        )}

        {/* Active Section from the 7-Item Top Menu Bar */}
        {loadingOverview || !overview ? (
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-10 text-center text-sm text-slate-400">
            Loading school dashboard data...
          </div>
        ) : (
          <section className="space-y-8">
            {overviewTab === 'notice-board' && (
              <>
                <NoticeBoardView notices={overview.notices} />
                <QuickCalendarNoticeStrip
                  events={overview.events}
                  notices={overview.notices}
                />
              </>
            )}
            {overviewTab === 'timetable' && (
              <TimetableView
                timetable={overview.timetable}
                substitutions={overview.substitutions}
              />
            )}
            {overviewTab === 'remarks' && (
              <RemarksView
                remarks={overview.summaryRemarks.map((r, i) => ({
                  id: `pub-rem-${i}`,
                  studentName: r.studentName,
                  className: r.className,
                  subject: r.subject,
                  category: r.category,
                  teacherName: r.teacherName,
                  teacherId: '',
                  date: r.date,
                  text: r.text,
                }))}
              />
            )}
            {overviewTab === 'events' && (
              <EventCalendarView events={overview.events} />
            )}
            {overviewTab === 'scores' && (
              <ScoresView summaryScores={overview.summaryScores} />
            )}
            {overviewTab === 'attendance' && (
              <AttendanceView summary={overview.attendanceSummary} />
            )}
            {overviewTab === 'assignments' && (
              <AssignmentsView assignments={overview.assignments} />
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#0d0c21]/70">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-slate-400">
          <span>
            VidyaBridge Public Academy · Smart School Management & Intervention Assistant
          </span>
          <a
            href="/api/project-export.zip"
            download="vidyabridge-project.zip"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-violet-300 transition-colors hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white"
          >
            Download Project ZIP (for PPT)
          </a>
        </div>
      </footer>

      <button
        type="button"
        onClick={() => setStage('role-select')}
        aria-label="Open Portal Assistant"
        title="Get Started with VidyaBridge"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-violet-400/35 bg-[#171535] shadow-[0_0_26px_rgba(124,92,255,0.45)] transition-transform hover:scale-105"
      >
        <FloatingRobotMascot size="compact" />
      </button>

      <OfflineIndicator />
    </div>
  );
}
