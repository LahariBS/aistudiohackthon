import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Database,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  ParentMessage,
  StudentWithVault,
  TeacherProfile,
  TeacherSubstitution,
} from '../types';

export function StudentsVaultManager({
  students,
  token,
  onDataChanged,
}: {
  students: StudentWithVault[];
  token: string;
  onDataChanged: () => void;
}) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(students[0]?.profile.id || '');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Student form fields
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [className, setClassName] = useState('Grade 8-A');
  const [section, setSection] = useState('A');
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Quick vault entry inside selected student
  const [remarkSubject, setRemarkSubject] = useState('Mathematics');
  const [remarkCategory, setRemarkCategory] = useState<'academic' | 'behavioral' | 'intervention' | 'commendation'>('academic');
  const [remarkText, setRemarkText] = useState('');
  const [attStatus, setAttStatus] = useState<'present' | 'absent' | 'late'>('present');
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attNote, setAttNote] = useState('');

  const filtered = students.filter(
    (s) =>
      s.profile.name.toLowerCase().includes(search.toLowerCase()) ||
      s.profile.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.profile.className.toLowerCase().includes(search.toLowerCase())
  );

  const selectedStudent =
    students.find((s) => s.profile.id === selectedId) || students[0];

  async function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('');
    const res = await fetch('/api/teacher/students', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        rollNumber,
        className,
        section,
        parentName,
        parentEmail,
        parentPhone,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || 'Could not add student.');
      return;
    }
    setStatusMsg(`Added ${data.profile.name} with dedicated storage ${data.profile.storageKey}`);
    setSelectedId(data.profile.id);
    setName('');
    setRollNumber('');
    setParentName('');
    setParentEmail('');
    setParentPhone('');
    setShowAddForm(false);
    onDataChanged();
  }

  async function handleQuickRemark(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudent) return;
    const res = await fetch(`/api/teacher/students/${selectedStudent.profile.id}/remarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        subject: remarkSubject,
        category: remarkCategory,
        text: remarkText,
      }),
    });
    if (res.ok) {
      setRemarkText('');
      setStatusMsg(`Saved remark to ${selectedStudent.vault.storagePath}`);
      onDataChanged();
    }
  }

  async function handleQuickAttendance(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudent) return;
    const res = await fetch(`/api/teacher/students/${selectedStudent.profile.id}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: attDate,
        status: attStatus,
        note: attNote,
      }),
    });
    if (res.ok) {
      setAttNote('');
      setStatusMsg(`Saved attendance (${attStatus}) to ${selectedStudent.vault.storagePath}`);
      onDataChanged();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Student List & Separate Per-Student Storage Vaults
          </h2>
          <p className="text-sm text-[#a3a8c3]">
            Add students and manage each student’s dedicated storage file for remarks, attendance, and scores.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-[#7c5cff] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(124,92,255,0.35)] hover:bg-[#6c49f5]"
        >
          <UserPlus className="h-4 w-4" />
          {showAddForm ? 'Close Form' : 'Add Student'}
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-4 py-2.5 text-xs font-medium text-violet-200">
          {statusMsg}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddStudent}
          className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-white">
            Enroll New Student & Initialize Separate Storage
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200">Student Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karthik Shetty"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Roll Number *</label>
              <input
                type="text"
                required
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g. 8A-05"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Class / Section</label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Parent Name</label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. Mahesh Shetty"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Parent Gmail</label>
              <input
                type="email"
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
                placeholder="parent@gmail.com"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Parent Phone</label>
              <input
                type="text"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                placeholder="+91 98450 00000"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
          >
            <Plus className="h-4 w-4" />
            Save Student & Create Storage Vault
          </button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student by name or roll no..."
              className="w-full rounded-lg border border-white/15 bg-[#0c0b1d] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#14132b]/90">
            {filtered.map((s) => {
              const presentCount = s.vault.attendance.filter((a) => a.status !== 'absent').length;
              const attRate =
                s.vault.attendance.length > 0
                  ? Math.round((presentCount / s.vault.attendance.length) * 100)
                  : 100;
              const isSelected = selectedStudent?.profile.id === s.profile.id;

              return (
                <button
                  key={s.profile.id}
                  type="button"
                  onClick={() => setSelectedId(s.profile.id)}
                  className={`flex w-full items-center justify-between gap-3 p-4 text-left transition-colors ${
                    isSelected ? 'bg-violet-500/15' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono font-semibold text-violet-300">
                        {s.profile.rollNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{s.profile.className}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-bold text-white">
                      {s.profile.name}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                      {s.vault.storagePath}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block font-mono text-xs font-bold tabular-nums text-white">
                      {attRate}% Att.
                    </span>
                    <span className="block text-[11px] text-slate-400">
                      {s.vault.remarks.length} remarks
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {selectedStudent && (
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                    <Database className="h-3.5 w-3.5" />
                    <span className="font-mono">{selectedStudent.vault.storagePath}</span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-white">
                    {selectedStudent.profile.name} ({selectedStudent.profile.rollNumber})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Parent: {selectedStudent.profile.parentName} · {selectedStudent.profile.parentPhone} · {selectedStudent.profile.parentEmail}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0c0b1d] px-2.5 py-1 font-mono text-xs text-slate-200">
                  <FolderOpen className="h-3.5 w-3.5 text-violet-300" />
                  Isolated Record
                </span>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <form onSubmit={handleQuickRemark} className="space-y-3 rounded-lg border border-white/10 bg-[#0c0b1d] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Store Remark in Student Vault
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={remarkSubject}
                      onChange={(e) => setRemarkSubject(e.target.value)}
                      placeholder="Subject"
                      className="rounded-md border border-white/15 bg-[#14132b] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                    <select
                      value={remarkCategory}
                      onChange={(e) =>
                        setRemarkCategory(
                          e.target.value as 'academic' | 'behavioral' | 'intervention' | 'commendation'
                        )
                      }
                      className="rounded-md border border-white/15 bg-[#14132b] px-2 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                    >
                      <option value="academic">Academic</option>
                      <option value="intervention">Intervention</option>
                      <option value="commendation">Commendation</option>
                      <option value="behavioral">Behavioral</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={remarkText}
                    onChange={(e) => setRemarkText(e.target.value)}
                    placeholder="Write remark for this student..."
                    className="w-full rounded-md border border-white/15 bg-[#14132b] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-md border border-white/15 bg-white/10 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                  >
                    Save Remark
                  </button>
                </form>

                <form onSubmit={handleQuickAttendance} className="space-y-3 rounded-lg border border-white/10 bg-[#0c0b1d] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Store Attendance in Student Vault
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={attDate}
                      onChange={(e) => setAttDate(e.target.value)}
                      className="rounded-md border border-white/15 bg-[#14132b] px-2.5 py-1.5 text-xs font-mono text-white focus:border-violet-400 focus:outline-none"
                    />
                    <select
                      value={attStatus}
                      onChange={(e) =>
                        setAttStatus(e.target.value as 'present' | 'absent' | 'late')
                      }
                      className="rounded-md border border-white/15 bg-[#14132b] px-2 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={attNote}
                    onChange={(e) => setAttNote(e.target.value)}
                    placeholder="Optional note (e.g. fever / permission)"
                    className="w-full rounded-md border border-white/15 bg-[#14132b] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-md bg-[#7c5cff] py-1.5 text-xs font-semibold text-white hover:bg-[#6c49f5]"
                  >
                    Save Attendance
                  </button>
                </form>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Stored Remarks ({selectedStudent.vault.remarks.length})
                  </h4>
                  <div className="mt-2 space-y-2">
                    {selectedStudent.vault.remarks.slice(0, 4).map((r) => (
                      <div key={r.id} className="rounded-lg border border-white/10 bg-[#0c0b1d] p-3 text-xs">
                        <div className="flex items-center justify-between text-slate-400">
                          <span className="font-semibold text-white">{r.subject} · {r.category}</span>
                          <span className="font-mono">{r.date}</span>
                        </div>
                        <p className="mt-1 text-slate-300">{r.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Stored Attendance Logs ({selectedStudent.vault.attendance.length})
                  </h4>
                  <div className="mt-2 space-y-1.5">
                    {selectedStudent.vault.attendance.slice(0, 6).map((a) => (
                      <div key={a.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0c0b1d] px-3 py-2 text-xs">
                        <span className="font-mono text-slate-200">{a.date}</span>
                        <span
                          className={`font-semibold uppercase ${
                            a.status === 'present'
                              ? 'text-emerald-400'
                              : a.status === 'late'
                              ? 'text-amber-300'
                              : 'text-rose-400'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TeacherDataEntryHub({
  students,
  token,
  onDataChanged,
}: {
  students: StudentWithVault[];
  token: string;
  onDataChanged: () => void;
}) {
  const [tab, setTab] = useState<'marks' | 'attendance' | 'notice' | 'assignment' | 'event'>('marks');
  const [feedback, setFeedback] = useState('');

  // Marks state
  const [markStudentId, setMarkStudentId] = useState(students[0]?.profile.id || '');
  const [markSubject, setMarkSubject] = useState('Mathematics');
  const [markExam, setMarkExam] = useState('Unit Test 3');
  const [markScore, setMarkScore] = useState('85');
  const [markMax, setMarkMax] = useState('100');
  const [markNote, setMarkNote] = useState('');

  // Bulk Attendance state
  const [bulkDate, setBulkDate] = useState(new Date().toISOString().slice(0, 10));
  const [bulkStatuses, setBulkStatuses] = useState<Record<string, 'present' | 'absent' | 'late'>>(
    () => Object.fromEntries(students.map((s) => [s.profile.id, 'present']))
  );

  // Notice state
  const [notTitle, setNotTitle] = useState('');
  const [notCategory, setNotCategory] = useState('Academic');
  const [notAudience, setNotAudience] = useState('All');
  const [notContent, setNotContent] = useState('');

  // Assignment state
  const [asgSubject, setAsgSubject] = useState('Mathematics');
  const [asgClass, setAsgClass] = useState('Grade 8-A');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDue, setAsgDue] = useState('2026-12-15');
  const [asgDesc, setAsgDesc] = useState('');

  // Event state
  const [evtTitle, setEvtTitle] = useState('');
  const [evtDate, setEvtDate] = useState('2026-12-20');
  const [evtTime, setEvtTime] = useState('10:00 AM - 12:30 PM');
  const [evtLocation, setEvtLocation] = useState('Main Auditorium');
  const [evtCategory, setEvtCategory] = useState('Academic');
  const [evtDesc, setEvtDesc] = useState('');

  async function submitMarks(e: React.FormEvent) {
    e.preventDefault();
    setFeedback('');
    const res = await fetch(`/api/teacher/students/${markStudentId}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        subject: markSubject,
        examTitle: markExam,
        score: Number(markScore),
        maxScore: Number(markMax),
        remarks: markNote,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback('Marks saved to student storage.');
      setMarkNote('');
      onDataChanged();
    } else {
      setFeedback(data.error || 'Error saving marks.');
    }
  }

  async function submitBulkAttendance(e: React.FormEvent) {
    e.preventDefault();
    setFeedback('');
    const records = students.map((s) => ({
      studentId: s.profile.id,
      status: bulkStatuses[s.profile.id] || 'present',
    }));
    const res = await fetch('/api/teacher/attendance/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ date: bulkDate, records }),
    });
    if (res.ok) {
      setFeedback(`Attendance recorded for ${records.length} students on ${bulkDate}.`);
      onDataChanged();
    }
  }

  async function submitNotice(e: React.FormEvent) {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/teacher/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: notTitle,
        category: notCategory,
        targetAudience: notAudience,
        content: notContent,
      }),
    });
    if (res.ok) {
      setNotTitle('');
      setNotContent('');
      setFeedback('Notice published to Notice Board.');
      onDataChanged();
    }
  }

  async function submitAssignment(e: React.FormEvent) {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/teacher/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        subject: asgSubject,
        className: asgClass,
        title: asgTitle,
        dueDate: asgDue,
        description: asgDesc,
      }),
    });
    if (res.ok) {
      setAsgTitle('');
      setAsgDesc('');
      setFeedback('Assignment published.');
      onDataChanged();
    }
  }

  async function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/teacher/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: evtTitle,
        date: evtDate,
        time: evtTime,
        location: evtLocation,
        category: evtCategory,
        description: evtDesc,
      }),
    });
    if (res.ok) {
      setEvtTitle('');
      setEvtDesc('');
      setFeedback('Event added to school calendar.');
      onDataChanged();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Teacher Data Entry Hub</h2>
          <p className="text-sm text-[#a3a8c3]">
            Enter student marks, bulk daily attendance, notices, assignments, and school events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0c0b1d] p-1">
          {[
            { id: 'marks', label: 'Marks / Scores' },
            { id: 'attendance', label: 'Bulk Attendance' },
            { id: 'notice', label: 'Post Notice' },
            { id: 'assignment', label: 'Add Assignment' },
            { id: 'event', label: 'Add Event' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as typeof tab);
                setFeedback('');
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-[#7c5cff] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-4 py-2.5 text-xs font-medium text-violet-200">
          {feedback}
        </div>
      )}

      {tab === 'marks' && (
        <form onSubmit={submitMarks} className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Enter Student Marks</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200">Student</label>
              <select
                value={markStudentId}
                onChange={(e) => setMarkStudentId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              >
                {students.map((s) => (
                  <option key={s.profile.id} value={s.profile.id}>
                    {s.profile.rollNumber} — {s.profile.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Subject</label>
              <input
                type="text"
                required
                value={markSubject}
                onChange={(e) => setMarkSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Exam / Assessment</label>
              <input
                type="text"
                required
                value={markExam}
                onChange={(e) => setMarkExam(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Marks Obtained</label>
              <input
                type="number"
                min={0}
                required
                value={markScore}
                onChange={(e) => setMarkScore(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Maximum Marks</label>
              <input
                type="number"
                min={1}
                required
                value={markMax}
                onChange={(e) => setMarkMax(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Faculty Note</label>
              <input
                type="text"
                value={markNote}
                onChange={(e) => setMarkNote(e.target.value)}
                placeholder="Optional feedback"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
          >
            Save Marks to Student Storage
          </button>
        </form>
      )}

      {tab === 'attendance' && (
        <form onSubmit={submitBulkAttendance} className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-base font-bold text-white">
              Class Roll Call (Saves to Each Student’s Separate Storage)
            </h3>
            <input
              type="date"
              value={bulkDate}
              onChange={(e) => setBulkDate(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-1.5 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#0c0b1d]">
            {students.map((s) => {
              const current = bulkStatuses[s.profile.id] || 'present';
              return (
                <div key={s.profile.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                  <div>
                    <span className="font-mono text-xs font-semibold text-violet-300">
                      {s.profile.rollNumber}
                    </span>{' '}
                    <span className="text-sm font-semibold text-white">{s.profile.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(['present', 'absent', 'late'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setBulkStatuses((prev) => ({ ...prev, [s.profile.id]: st }))
                        }
                        className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                          current === st
                            ? st === 'present'
                              ? 'bg-emerald-600 text-white'
                              : st === 'late'
                              ? 'bg-amber-600 text-white'
                              : 'bg-rose-600 text-white'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
          >
            Submit Roll Call for All {students.length} Students
          </button>
        </form>
      )}

      {tab === 'notice' && (
        <form onSubmit={submitNotice} className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Publish New Notice</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-200">Category</label>
              <select
                value={notCategory}
                onChange={(e) => setNotCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              >
                <option value="Academic">Academic</option>
                <option value="Exam">Exam</option>
                <option value="Urgent">Urgent</option>
                <option value="General">General</option>
                <option value="Holiday">Holiday</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-200">Audience</label>
              <select
                value={notAudience}
                onChange={(e) => setNotAudience(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              >
                <option value="All">All</option>
                <option value="Parents">Parents</option>
                <option value="Students">Students</option>
                <option value="Teachers">Teachers</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-200">Notice Title</label>
              <input
                type="text"
                required
                value={notTitle}
                onChange={(e) => setNotTitle(e.target.value)}
                placeholder="e.g. Winter Remedial Workshop"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Notice Details</label>
            <textarea
              rows={3}
              required
              value={notContent}
              onChange={(e) => setNotContent(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
          >
            Publish Notice
          </button>
        </form>
      )}

      {tab === 'assignment' && (
        <form onSubmit={submitAssignment} className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Create New Assignment</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-200">Subject</label>
              <input
                type="text"
                required
                value={asgSubject}
                onChange={(e) => setAsgSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Class</label>
              <input
                type="text"
                required
                value={asgClass}
                onChange={(e) => setAsgClass(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Title</label>
              <input
                type="text"
                required
                value={asgTitle}
                onChange={(e) => setAsgTitle(e.target.value)}
                placeholder="e.g. Algebra Practice Set 5"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Due Date</label>
              <input
                type="date"
                required
                value={asgDue}
                onChange={(e) => setAsgDue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Instructions</label>
            <textarea
              rows={3}
              value={asgDesc}
              onChange={(e) => setAsgDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
          >
            Post Assignment
          </button>
        </form>
      )}

      {tab === 'event' && (
        <form onSubmit={submitEvent} className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Add School Event</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-200">Event Title</label>
              <input
                type="text"
                required
                value={evtTitle}
                onChange={(e) => setEvtTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Category</label>
              <select
                value={evtCategory}
                onChange={(e) => setEvtCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              >
                <option value="Academic">Academic</option>
                <option value="PTM">PTM</option>
                <option value="Sports">Sports</option>
                <option value="Cultural">Cultural</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Date</label>
              <input
                type="date"
                required
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200">Time</label>
              <input
                type="text"
                value={evtTime}
                onChange={(e) => setEvtTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-200">Location</label>
              <input
                type="text"
                value={evtLocation}
                onChange={(e) => setEvtLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Description</label>
            <textarea
              rows={2}
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
          >
            Add Event to Calendar
          </button>
        </form>
      )}
    </div>
  );
}

export function TeacherSubstitutionView({
  teachers,
  substitutions,
  token,
  onDataChanged,
}: {
  teachers: TeacherProfile[];
  substitutions: TeacherSubstitution[];
  token: string;
  onDataChanged: () => void;
}) {
  const [date, setDate] = useState('2026-12-04');
  const [day, setDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'>('Mon');
  const [period, setPeriod] = useState('1');
  const [timeRange, setTimeRange] = useState('08:30 - 09:20');
  const [className, setClassName] = useState('Grade 8-A');
  const [subject, setSubject] = useState('Mathematics');
  const [absentTeacherId, setAbsentTeacherId] = useState(teachers[0]?.id || '');
  const [substituteTeacherId, setSubstituteTeacherId] = useState(teachers[1]?.id || '');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState('');

  async function handleAssignSub(e: React.FormEvent) {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/teacher/substitutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        date,
        day,
        period: Number(period),
        timeRange,
        className,
        subject,
        absentTeacherId,
        substituteTeacherId,
        notes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || 'Could not assign substitution.');
      return;
    }
    setNotes('');
    setFeedback(`Assigned ${data.substituteTeacherName} to cover ${data.className} Period ${data.period}.`);
    onDataChanged();
  }

  async function handleRemoveSub(id: string) {
    await fetch(`/api/teacher/substitutions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    onDataChanged();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">Teacher Substitution Manager</h2>
        <p className="text-sm text-[#a3a8c3]">
          Assign substitute teachers for absent faculty. Updates appear automatically on the school Timetable.
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-4 py-2.5 text-xs font-medium text-violet-200">
          {feedback}
        </div>
      )}

      <form onSubmit={handleAssignSub} className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Assign Teacher Substitution</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-200">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Timetable Day</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as typeof day)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            >
              {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6].map((p) => (
                <option key={p} value={String(p)}>
                  Period {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Time Slot</label>
            <input
              type="text"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Class</label>
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Subject / Topic</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Absent Teacher</label>
            <select
              value={absentTeacherId}
              onChange={(e) => setAbsentTeacherId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Substitute Teacher</label>
            <select
              value={substituteTeacherId}
              onChange={(e) => setSubstituteTeacherId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200">Handover Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Topic / worksheet instructions"
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
        >
          <ArrowRightLeft className="h-3.5 w-3.5" />
          Confirm Substitution
        </button>
      </form>

      <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#14132b]/90">
        {substitutions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No active substitutions scheduled.
          </div>
        ) : (
          substitutions.map((sub) => (
            <div key={sub.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono font-semibold text-amber-300">{sub.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {sub.day} Period {sub.period} ({sub.timeRange})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{sub.className}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-white">
                  {sub.substituteTeacherName} covering for {sub.absentTeacherName} ({sub.subject})
                </p>
                {sub.notes && <p className="mt-0.5 text-xs text-slate-300">{sub.notes}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleRemoveSub(sub.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function ParentInboxView({ messages }: { messages: ParentMessage[] }) {
  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">Parent Messages & Callback Requests</h2>
        <p className="text-sm text-[#a3a8c3]">
          Direct messages submitted by parents from the Faculty Contact Directory.
        </p>
      </div>
      {messages.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-10 text-center text-sm text-slate-400">
          No parent inquiries received yet.
        </div>
      ) : (
        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#14132b]/90">
          {messages.map((m) => (
            <div key={m.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  From <strong className="text-white">{m.parentName}</strong> (Student: {m.studentName}) · To {m.teacherName}
                </span>
                <span className="font-mono">{m.channel} · {m.timestamp.slice(0, 10)}</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-white">{m.subject}</p>
              <p className="mt-1 text-sm text-slate-300">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
