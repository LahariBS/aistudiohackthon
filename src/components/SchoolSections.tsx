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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Notice Board</h2>
          <p className="text-sm text-[#a3a8c3]">
            Official school announcements, examination circulars, and parent updates.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c0b1d] p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === cat
                  ? 'bg-[#7c5cff] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-10 text-center text-sm text-slate-400">
          No notices found under {filter}.
        </div>
      ) : (
        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#14132b]/90">
          {filtered.map((notice) => (
            <article key={notice.id} className="p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span
                    className={`font-semibold ${
                      notice.category === 'Urgent'
                        ? 'text-rose-400'
                        : notice.category === 'Exam'
                        ? 'text-amber-300'
                        : 'text-violet-300'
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
                    className="whitespace-nowrap shrink-0 text-xs font-semibold text-violet-300 hover:text-violet-200 hover:underline"
                  >
                    Translate to Kannada / Hindi
                  </button>
                )}
              </div>
              <h3 className="mt-2 text-base font-semibold text-white">
                {notice.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {notice.content}
              </p>
              <p className="mt-3 text-xs text-slate-400">Posted by {notice.postedBy}</p>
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Class Timetable</h2>
          <p className="text-sm text-[#a3a8c3]">
            Weekly period schedule with live faculty substitution updates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0c0b1d] p-1">
          <button
            type="button"
            onClick={() => setSelectedDay('All')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedDay === 'All'
                ? 'bg-[#7c5cff] text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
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
                  ? 'bg-[#7c5cff] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {substitutions.length > 0 && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <ArrowRightLeft className="h-4 w-4 text-amber-300" />
            <span>Active Teacher Substitutions ({substitutions.length})</span>
          </div>
          <div className="mt-2 divide-y divide-amber-400/20">
            {substitutions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs text-amber-100"
              >
                <div>
                  <span className="font-semibold">
                    {sub.day} · Period {sub.period} ({sub.timeRange}) · {sub.className}
                  </span>
                  <span className="mx-2 text-amber-300">/</span>
                  <span>
                    {sub.substituteTeacherName} covering for {sub.absentTeacherName}
                  </span>
                  {sub.notes && (
                    <span className="mt-0.5 block text-amber-200/80">{sub.notes}</span>
                  )}
                </div>
                <span className="font-mono font-semibold text-amber-300">
                  {sub.date} · {sub.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#14132b]/90">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#0c0b1d] text-xs font-semibold text-slate-300">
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
          <tbody className="divide-y divide-white/10">
            {visibleSlots.map((slot) => {
              const activeSub = substitutions.find(
                (s) =>
                  s.day === slot.day &&
                  s.period === slot.period &&
                  s.className === slot.className
              );
              return (
                <tr key={slot.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-medium text-white">{slot.day}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-300">
                    P{slot.period}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-xs text-slate-400">
                    {slot.timeRange}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{slot.className}</td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {slot.subject}
                  </td>
                  <td className="px-4 py-3">
                    {activeSub ? (
                      <div>
                        <span className="font-semibold text-amber-300">
                          {activeSub.substituteTeacherName} (Substitute)
                        </span>
                        <span className="block text-xs text-slate-400 line-through">
                          {slot.teacherName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-300">{slot.teacherName}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-400">{slot.room}</td>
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
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">
          {studentLabel ? `Teacher Remarks · ${studentLabel}` : 'Academic Remarks & Interventions'}
        </h2>
        <p className="text-sm text-[#a3a8c3]">
          Faculty observations, commendations, and personalized intervention guidance.
        </p>
      </div>

      {remarks.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-10 text-center text-sm text-slate-400">
          No remarks have been recorded yet.
        </div>
      ) : (
        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#14132b]/90">
          {remarks.map((rem, idx) => (
            <div key={rem.id || idx} className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  {rem.studentName && (
                    <>
                      <span className="font-semibold text-white">{rem.studentName}</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="font-medium text-slate-300">{rem.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold uppercase tracking-wide ${
                      rem.category === 'intervention'
                        ? 'text-amber-300'
                        : rem.category === 'commendation'
                        ? 'text-emerald-400'
                        : 'text-violet-300'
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
                    className="whitespace-nowrap shrink-0 text-xs font-semibold text-violet-300 hover:underline"
                  >
                    Translate to Kannada / Hindi
                  </button>
                )}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{rem.text}</p>
              <p className="mt-2 text-xs text-slate-400">Logged by {rem.teacherName}</p>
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
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">Event Calendar</h2>
        <p className="text-sm text-[#a3a8c3]">
          Scheduled parent-teacher meetings, academic fairs, sports days, and cultural events.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="flex gap-4 rounded-xl border border-white/10 bg-[#14132b]/90 p-5"
          >
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-white/10 bg-[#0c0b1d] text-center">
              <span className="text-[11px] font-semibold uppercase text-violet-300">
                {new Date(evt.date + 'T00:00:00').toLocaleDateString('en-US', {
                  month: 'short',
                })}
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-white">
                {evt.date.slice(8, 10)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-violet-300">{evt.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{evt.date}</span>
              </div>
              <h3 className="mt-1 text-base font-semibold text-white">{evt.title}</h3>
              <p className="mt-1 text-sm text-slate-300">{evt.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              {studentLabel ? `Academic Scores · ${studentLabel}` : 'Academic Scores'}
            </h2>
            <p className="text-sm text-[#a3a8c3]">
              Subject-wise exam performance and progress indicators.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#14132b]/90 px-4 py-2 text-right">
            <span className="block text-xs text-slate-400">Overall Average</span>
            <span className="font-mono text-xl font-bold tabular-nums text-violet-300">
              {averagePct}%
            </span>
          </div>
        </div>

        {scores.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-10 text-center text-sm text-slate-400">
            No exam scores recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#14132b]/90">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#0c0b1d] text-xs font-semibold text-slate-300">
                <tr>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Assessment</th>
                  <th className="px-4 py-3 text-right">Marks</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Faculty Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {scores.map((sc) => {
                  const pct = Math.round((sc.score / sc.maxScore) * 100);
                  const needsSupport = pct < 70;
                  return (
                    <tr key={sc.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-semibold text-white">
                        {sc.subject}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{sc.examTitle}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-white">
                        {sc.score} / {sc.maxScore}
                      </td>
                      <td className="w-48 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full ${
                                needsSupport ? 'bg-amber-400' : 'bg-[#7c5cff]'
                              }`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                          <span
                            className={`font-mono text-xs tabular-nums font-semibold ${
                              needsSupport ? 'text-amber-300' : 'text-violet-300'
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-400">
                        {sc.date}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-300">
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
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">School Assessment Scores Overview</h2>
        <p className="text-sm text-[#a3a8c3]">
          Class-wide average and top scores across recent assessments. Sign in to view individual marks.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#14132b]/90">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#0c0b1d] text-xs font-semibold text-slate-300">
            <tr>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Assessment</th>
              <th className="px-4 py-3 text-right">Class Average</th>
              <th className="px-4 py-3 text-right">Highest Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {(summaryScores || []).map((row, idx) => (
              <tr key={idx} className="hover:bg-white/[0.03]">
                <td className="px-4 py-3 font-semibold text-white">{row.subject}</td>
                <td className="px-4 py-3 text-slate-300">{row.examTitle}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-violet-300">
                  {row.avgScore} / {row.maxScore}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-300">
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
        <div className="border-b border-white/10 pb-4">
          <h2 className="text-xl font-bold text-white">
            {studentLabel ? `Attendance Record · ${studentLabel}` : 'Attendance Record'}
          </h2>
          <p className="text-sm text-[#a3a8c3]">
            Daily attendance ledger retrieved from individual student storage.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-4">
            <span className="text-xs text-slate-400">Attendance Rate</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-violet-300">
              {rate}%
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-4">
            <span className="text-xs text-slate-400">Days Present</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
              {present}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-4">
            <span className="text-xs text-slate-400">Days Late</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-300">
              {late}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-4">
            <span className="text-xs text-slate-400">Days Absent</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-400">
              {absent}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#14132b]/90">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-[#0c0b1d] text-xs font-semibold text-slate-300">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Marked By</th>
                <th className="px-4 py-3">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {attendance.map((entry) => (
                <tr key={entry.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-mono tabular-nums text-white">
                    {entry.date}
                  </td>
                  <td className="px-4 py-3">
                    {entry.status === 'present' && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Present
                      </span>
                    )}
                    {entry.status === 'late' && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                        <Clock className="h-4 w-4" />
                        Late
                      </span>
                    )}
                    {entry.status === 'absent' && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-rose-400">
                        <XCircle className="h-4 w-4" />
                        Absent
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{entry.markedBy}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">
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
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">Campus Attendance Summary</h2>
        <p className="text-sm text-[#a3a8c3]">
          Aggregate attendance snapshot across enrolled students. Sign in for day-by-day individual logs.
        </p>
      </div>
      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
            <span className="text-xs text-slate-400">Overall Attendance</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-violet-300">
              {summary.overallRate}%
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
            <span className="text-xs text-slate-400">Present Entries</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
              {summary.presentCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
            <span className="text-xs text-slate-400">Absent Entries</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-400">
              {summary.absentCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
            <span className="text-xs text-slate-400">Active Students</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Assignments</h2>
          <p className="text-sm text-[#a3a8c3]">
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
            className="w-full rounded-lg border border-white/15 bg-[#0c0b1d] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#14132b]/90">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-start justify-between gap-4 p-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-violet-300">{item.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{item.className}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Due {item.dueDate}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold ${
                    item.status === 'Completed' ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-slate-300">{item.description}</p>
              <p className="mt-2 text-xs text-slate-400">
                Assigned by {item.assignedBy}
              </p>
            </div>

            {onToggleAssignment && (
              <button
                type="button"
                onClick={() => onToggleAssignment(item.id)}
                className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  item.status === 'Completed'
                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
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
      <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Latest Notices</h3>
          <span className="text-xs font-mono text-slate-400">{notices.length} active</span>
        </div>
        <div className="mt-4 divide-y divide-white/10">
          {notices.slice(0, 3).map((n) => (
            <div key={n.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-violet-300">{n.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{n.date}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-white">{n.title}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Upcoming Events</h3>
          <Calendar className="h-4 w-4 text-violet-300" />
        </div>
        <div className="mt-4 divide-y divide-white/10">
          {events.slice(0, 3).map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{e.title}</p>
                <p className="text-xs text-slate-400">{e.location}</p>
              </div>
              <span className="whitespace-nowrap shrink-0 font-mono text-xs font-semibold tabular-nums text-violet-300">
                {e.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
