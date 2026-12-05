import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Search,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  AssignmentItem,
  AttendanceEntry,
  NoticeItem,
  SchoolEvent,
  ScoreEntry,
  StudentRemark,
  TeacherSubstitution,
  TimetableSlot,
} from '../types';

export function NoticeBoardView({
  notices,
  onTranslateClick,
}: {
  notices: NoticeItem[];
  onTranslateClick?: (text: string) => void;
}) {
  const [filter, setFilter] = useState<string>('All');
  const categories = ['All', 'Academic', 'Exam', 'General', 'Urgent'];

  const filtered =
    filter === 'All' ? notices : notices.filter((n) => n.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Notice Board</h2>
          <p className="text-sm text-slate-600">
            Official school announcements, examination circulars, and parent updates.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No notices found under {filter}.
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {filtered.map((notice) => (
            <article key={notice.id} className="p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span
                    className={`font-semibold ${
                      notice.category === 'Urgent'
                        ? 'text-red-700'
                        : notice.category === 'Exam'
                        ? 'text-amber-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {notice.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Audience: {notice.targetAudience}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{notice.date}</span>
                </div>
                {onTranslateClick && (
                  <button
                    type="button"
                    onClick={() => onTranslateClick(`${notice.title}\n\n${notice.content}`)}
                    className="whitespace-nowrap shrink-0 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
                  >
                    Translate to Kannada / Hindi
                  </button>
                )}
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                {notice.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {notice.content}
              </p>
              <p className="mt-3 text-xs text-slate-500">Posted by {notice.postedBy}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function TimetableView({
  timetable,
  substitutions,
}: {
  timetable: TimetableSlot[];
  substitutions: TeacherSubstitution[];
}) {
  const days: Array<TimetableSlot['day']> = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const [selectedDay, setSelectedDay] = useState<'All' | TimetableSlot['day']>('All');

  const visibleSlots =
    selectedDay === 'All' ? timetable : timetable.filter((t) => t.day === selectedDay);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Class Timetable</h2>
          <p className="text-sm text-slate-600">
            Weekly period schedule with live faculty substitution updates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSelectedDay('All')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedDay === 'All'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Days
          </button>
          {days.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedDay === d
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {substitutions.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <ArrowRightLeft className="h-4 w-4 text-amber-700" />
            <span>Active Teacher Substitutions ({substitutions.length})</span>
          </div>
          <div className="mt-2 divide-y divide-amber-200/70">
            {substitutions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs text-amber-950"
              >
                <div>
                  <span className="font-semibold">
                    {sub.day} · Period {sub.period} ({sub.timeRange}) · {sub.className}
                  </span>
                  <span className="mx-2 text-amber-700">/</span>
                  <span>
                    {sub.substituteTeacherName} covering for {sub.absentTeacherName}
                  </span>
                  {sub.notes && (
                    <span className="block text-amber-800 mt-0.5">{sub.notes}</span>
                  )}
                </div>
                <span className="font-mono font-semibold text-amber-800">
                  {sub.date} · {sub.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Faculty</th>
              <th className="px-4 py-3">Room</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleSlots.map((slot) => {
              const activeSub = substitutions.find(
                (s) =>
                  s.day === slot.day &&
                  s.period === slot.period &&
                  s.className === slot.className
              );
              return (
                <tr key={slot.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">{slot.day}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-700">
                    P{slot.period}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-xs text-slate-600">
                    {slot.timeRange}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{slot.className}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {slot.subject}
                  </td>
                  <td className="px-4 py-3">
                    {activeSub ? (
                      <div>
                        <span className="font-semibold text-amber-800">
                          {activeSub.substituteTeacherName} (Substitute)
                        </span>
                        <span className="block text-xs text-slate-500 line-through">
                          {slot.teacherName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-700">{slot.teacherName}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{slot.room}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RemarksView({
  remarks,
  studentLabel,
  onTranslateClick,
}: {
  remarks: Array<StudentRemark & { studentName?: string; className?: string }>;
  studentLabel?: string;
  onTranslateClick?: (text: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {studentLabel ? `Teacher Remarks · ${studentLabel}` : 'Academic Remarks & Interventions'}
        </h2>
        <p className="text-sm text-slate-600">
          Faculty observations, commendations, and personalized intervention guidance.
        </p>
      </div>

      {remarks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No remarks have been recorded yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {remarks.map((rem, idx) => (
            <div key={rem.id || idx} className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {rem.studentName && (
                    <>
                      <span className="font-semibold text-slate-900">{rem.studentName}</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="font-medium text-slate-700">{rem.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold uppercase tracking-wide ${
                      rem.category === 'intervention'
                        ? 'text-amber-700'
                        : rem.category === 'commendation'
                        ? 'text-emerald-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {rem.category === 'intervention' && (
                      <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />
                    )}
                    {rem.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{rem.date}</span>
                </div>
                {onTranslateClick && (
                  <button
                    type="button"
                    onClick={() =>
                      onTranslateClick(
                        `Subject: ${rem.subject} (${rem.category})\nTeacher: ${rem.teacherName}\nRemark: ${rem.text}`
                      )
                    }
                    className="whitespace-nowrap shrink-0 text-xs font-semibold text-teal-700 hover:underline"
                  >
                    Translate to Kannada / Hindi
                  </button>
                )}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-800">{rem.text}</p>
              <p className="mt-2 text-xs text-slate-500">Logged by {rem.teacherName}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EventCalendarView({ events }: { events: SchoolEvent[] }) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">Event Calendar</h2>
        <p className="text-sm text-slate-600">
          Scheduled parent-teacher meetings, academic fairs, sports days, and cultural events.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-center">
              <span className="text-[11px] font-semibold uppercase text-teal-700">
                {new Date(evt.date + 'T00:00:00').toLocaleDateString('en-US', {
                  month: 'short',
                })}
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-slate-900">
                {evt.date.slice(8, 10)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-teal-700">{evt.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{evt.date}</span>
              </div>
              <h3 className="mt-1 text-base font-semibold text-slate-900">{evt.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{evt.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {evt.time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {evt.location}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScoresView({
  scores,
  summaryScores,
  studentLabel,
}: {
  scores?: ScoreEntry[];
  summaryScores?: Array<{
    subject: string;
    examTitle: string;
    avgScore: number;
    maxScore: number;
    topScore: number;
  }>;
  studentLabel?: string;
}) {
  if (scores) {
    const averagePct =
      scores.length > 0
        ? Math.round(
            scores.reduce((acc, s) => acc + (s.score / s.maxScore) * 100, 0) /
              scores.length
          )
        : 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {studentLabel ? `Academic Scores · ${studentLabel}` : 'Academic Scores'}
            </h2>
            <p className="text-sm text-slate-600">
              Subject-wise exam performance and progress indicators.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-right">
            <span className="block text-xs text-slate-500">Overall Average</span>
            <span className="font-mono text-xl font-bold tabular-nums text-slate-900">
              {averagePct}%
            </span>
          </div>
        </div>

        {scores.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No exam scores recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Assessment</th>
                  <th className="px-4 py-3 text-right">Marks</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Faculty Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scores.map((sc) => {
                  const pct = Math.round((sc.score / sc.maxScore) * 100);
                  const needsSupport = pct < 70;
                  return (
                    <tr key={sc.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {sc.subject}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{sc.examTitle}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {sc.score} / {sc.maxScore}
                      </td>
                      <td className="px-4 py-3 w-48">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${
                                needsSupport ? 'bg-amber-500' : 'bg-teal-600'
                              }`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                          <span
                            className={`font-mono text-xs tabular-nums font-semibold ${
                              needsSupport ? 'text-amber-700' : 'text-teal-700'
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                        {sc.date}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {sc.remarks || (needsSupport ? 'Intervention practice advised' : 'On track')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">School Assessment Scores Overview</h2>
        <p className="text-sm text-slate-600">
          Class-wide average and top scores across recent assessments. Sign in to view individual marks.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Assessment</th>
              <th className="px-4 py-3 text-right">Class Average</th>
              <th className="px-4 py-3 text-right">Highest Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(summaryScores || []).map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-semibold text-slate-900">{row.subject}</td>
                <td className="px-4 py-3 text-slate-700">{row.examTitle}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-teal-700">
                  {row.avgScore} / {row.maxScore}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                  {row.topScore} / {row.maxScore}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AttendanceView({
  attendance,
  summary,
  studentLabel,
}: {
  attendance?: AttendanceEntry[];
  summary?: {
    overallRate: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    totalStudents: number;
  };
  studentLabel?: string;
}) {
  if (attendance) {
    const present = attendance.filter((a) => a.status === 'present').length;
    const late = attendance.filter((a) => a.status === 'late').length;
    const absent = attendance.filter((a) => a.status === 'absent').length;
    const rate =
      attendance.length > 0
        ? Math.round(((present + late) / attendance.length) * 100)
        : 100;

    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-xl font-bold text-slate-900">
            {studentLabel ? `Attendance Record · ${studentLabel}` : 'Attendance Record'}
          </h2>
          <p className="text-sm text-slate-600">
            Daily attendance ledger retrieved from individual student storage.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <span className="text-xs text-slate-500">Attendance Rate</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-teal-700">
              {rate}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <span className="text-xs text-slate-500">Days Present</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {present}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <span className="text-xs text-slate-500">Days Late</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
              {late}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <span className="text-xs text-slate-500">Days Absent</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-700">
              {absent}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Marked By</th>
                <th className="px-4 py-3">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attendance.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-900">
                    {entry.date}
                  </td>
                  <td className="px-4 py-3">
                    {entry.status === 'present' && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Present
                      </span>
                    )}
                    {entry.status === 'late' && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                        <Clock className="h-4 w-4" />
                        Late
                      </span>
                    )}
                    {entry.status === 'absent' && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
                        <XCircle className="h-4 w-4" />
                        Absent
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{entry.markedBy}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {entry.note || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">Campus Attendance Summary</h2>
        <p className="text-sm text-slate-600">
          Aggregate attendance snapshot across enrolled students. Sign in for day-by-day individual logs.
        </p>
      </div>
      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs text-slate-500">Overall Attendance</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-teal-700">
              {summary.overallRate}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs text-slate-500">Present Entries</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {summary.presentCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs text-slate-500">Absent Entries</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-700">
              {summary.absentCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs text-slate-500">Active Students</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {summary.totalStudents}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function AssignmentsView({
  assignments,
  onToggleAssignment,
}: {
  assignments: AssignmentItem[];
  onToggleAssignment?: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const filtered = assignments.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.subject.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Assignments</h2>
          <p className="text-sm text-slate-600">
            Homework tasks, lab reports, and submission deadlines.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by subject or title..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-start justify-between gap-4 p-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-teal-700">{item.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{item.className}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Due {item.dueDate}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold ${
                    item.status === 'Completed' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
              <p className="mt-2 text-xs text-slate-500">
                Assigned by {item.assignedBy}
              </p>
            </div>

            {onToggleAssignment && (
              <button
                type="button"
                onClick={() => onToggleAssignment(item.id)}
                className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  item.status === 'Completed'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.status === 'Completed' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Completed
                  </>
                ) : (
                  <>
                    <FileText className="h-3.5 w-3.5" />
                    Mark Complete
                  </>
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function QuickCalendarNoticeStrip({
  events,
  notices,
}: {
  events: SchoolEvent[];
  notices: NoticeItem[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Latest Notices</h3>
          <span className="text-xs font-mono text-slate-500">{notices.length} active</span>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {notices.slice(0, 3).map((n) => (
            <div key={n.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-teal-700">{n.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{n.date}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{n.title}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Upcoming Events</h3>
          <Calendar className="h-4 w-4 text-slate-400" />
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {events.slice(0, 3).map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{e.title}</p>
                <p className="text-xs text-slate-500">{e.location}</p>
              </div>
              <span className="whitespace-nowrap shrink-0 font-mono text-xs font-semibold tabular-nums text-teal-700">
                {e.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
