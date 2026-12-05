import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clock,
  Languages,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import type {
  NoticeItem,
  ParentMessage,
  StudentWithVault,
  TeacherProfile,
} from '../types';

export function TeachersDirectoryView({
  teachers,
  studentName,
  parentMessages,
  token,
  onMessageSent,
}: {
  teachers: TeacherProfile[];
  studentName: string;
  parentMessages: ParentMessage[];
  token: string;
  onMessageSent: () => void;
}) {
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherProfile | null>(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'Portal' | 'Phone Callback' | 'WhatsApp'>('Portal');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function handleSendContact(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTeacher) return;
    setSending(true);
    setFeedback('');
    try {
      const res = await fetch('/api/parent/contact-teacher', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          teacherId: selectedTeacher.id,
          studentName,
          subject: subject || `Regarding ${studentName}`,
          message,
          channel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || 'Failed to send message.');
      } else {
        setFeedback(`Message sent to ${selectedTeacher.name} via ${channel}.`);
        setMessage('');
        setSubject('');
        onMessageSent();
      }
    } catch {
      setFeedback('Network error sending message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white">
          Faculty Profiles & Direct Teacher Contact
        </h2>
        <p className="text-sm text-[#a3a8c3]">
          View all subject teachers teaching {studentName}, call their direct phone numbers, or send a callback request.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {teachers.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#14132b]/90 p-6"
          >
            <div>
              <div className="flex items-start gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#0c0b1d]">
                  <img
                    src={t.avatarUrl}
                    alt={t.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <User className="h-6 w-6" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-violet-300">{t.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.experienceYears} yrs exp.</span>
                  </div>
                  <h3 className="mt-0.5 text-lg font-bold text-white">{t.name}</h3>
                  <p className="text-xs text-slate-400">{t.qualification}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">{t.bio}</p>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                    <Phone className="h-3.5 w-3.5 text-violet-300" />
                    Phone Number
                  </span>
                  <a
                    href={`tel:${t.phone.replace(/\s+/g, '')}`}
                    className="font-mono font-semibold text-violet-300 hover:underline"
                  >
                    {t.phone}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    Email
                  </span>
                  <span className="font-mono text-slate-300">{t.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Office Hours
                  </span>
                  <span>{t.officeHours}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-200">Classes</span>
                  <span>{t.classesTaught.join(', ')}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`tel:${t.phone.replace(/\s+/g, '')}`}
                className="whitespace-nowrap inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Phone className="h-3.5 w-3.5 text-violet-300" />
                Call {t.phone}
              </a>
              <button
                type="button"
                onClick={() => {
                  setSelectedTeacher(t);
                  setFeedback('');
                }}
                className="whitespace-nowrap inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#7c5cff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Contact Teacher
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedTeacher && (
        <div className="rounded-xl border border-violet-400/30 bg-[#14132b]/95 p-6">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Contact {selectedTeacher.name} ({selectedTeacher.subject})
              </h3>
              <p className="text-xs text-slate-400">
                Direct phone: <span className="font-mono font-semibold text-violet-300">{selectedTeacher.phone}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTeacher(null)}
              className="text-xs font-semibold text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSendContact} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-200">
                  Contact Channel
                </label>
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as 'Portal' | 'Phone Callback' | 'WhatsApp')
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none"
                >
                  <option value="Portal">Portal Message</option>
                  <option value="Phone Callback">Request Phone Callback</option>
                  <option value="WhatsApp">WhatsApp Follow-up</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-200">
                  Topic / Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={`e.g. ${studentName} homework & attendance`}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200">
                Message for {selectedTeacher.name}
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your question, leave note, or callback preference..."
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>

            {feedback && (
              <p className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-xs font-medium text-violet-200">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7c5cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6c49f5] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? 'Sending...' : 'Send Message to Teacher'}
            </button>
          </form>
        </div>
      )}

      {parentMessages.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-6">
          <h3 className="text-base font-bold text-white">Your Recent Messages to Teachers</h3>
          <div className="mt-3 divide-y divide-white/10">
            {parentMessages.map((m) => (
              <div key={m.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    To <strong className="text-white">{m.teacherName}</strong> · {m.channel}
                  </span>
                  <span className="font-mono">{m.timestamp.slice(0, 10)} · {m.status}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-white">{m.subject}</p>
                <p className="mt-0.5 text-sm text-slate-300">{m.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ParentAiAssistantView({
  token,
  activeStudent,
  notices,
  initialTranslateText,
}: {
  token: string;
  activeStudent?: StudentWithVault;
  notices: NoticeItem[];
  initialTranslateText?: string;
}) {
  const [language, setLanguage] = useState<'kn' | 'hi' | 'en'>('kn');
  const [mode, setMode] = useState<'assist' | 'translate'>(
    initialTranslateText ? 'translate' : 'assist'
  );
  const [question, setQuestion] = useState('');
  const [textToTranslate, setTextToTranslate] = useState(
    initialTranslateText ||
      (activeStudent?.vault.remarks[0]
        ? `${activeStudent.vault.remarks[0].subject}: ${activeStudent.vault.remarks[0].text}`
        : '')
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; language: string; content: string }>
  >([]);
  const autoRanRef = useRef<string | null>(null);
  const outputEndRef = useRef<HTMLDivElement | null>(null);

  const langLabels: Record<'kn' | 'hi' | 'en', string> = {
    kn: 'ಕನ್ನಡ (Kannada)',
    hi: 'हिन्दी (Hindi)',
    en: 'English',
  };

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history, loading]);

  const callAssistant = useCallback(
    async (payload: {
      mode: 'assist' | 'translate';
      targetLanguage: 'kn' | 'hi' | 'en';
      question?: string;
      textToTranslate?: string;
    }) => {
      setLoading(true);
      setError('');

      const userPromptLabel =
        payload.mode === 'translate'
          ? `Translate to ${langLabels[payload.targetLanguage]}:\n${payload.textToTranslate}`
          : payload.question || 'Explain child progress & intervention plan';

      const userMsgId = `u-${Date.now()}`;
      const assistantMsgId = `a-${Date.now() + 1}`;

      setHistory((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: 'user',
          language: langLabels[payload.targetLanguage],
          content: userPromptLabel,
        },
        {
          id: assistantMsgId,
          role: 'assistant',
          language: langLabels[payload.targetLanguage],
          content: '',
        },
      ]);

      try {
        const res = await fetch('/api/ai/assist-stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...payload,
            studentId: activeStudent?.profile.id,
          }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || 'AI assistant failed to respond.');
          setHistory((prev) => prev.filter((item) => item.id !== assistantMsgId));
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error('Streaming unavailable');
        }
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const evt of events) {
            const line = evt
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!line) continue;
            const parsed = JSON.parse(line.slice(6));
            if (parsed.type === 'chunk' && parsed.text) {
              setHistory((prev) =>
                prev.map((item) =>
                  item.id === assistantMsgId
                    ? { ...item, content: item.content + parsed.text }
                    : item
                )
              );
            } else if (parsed.type === 'error') {
              setError(parsed.error || 'AI assistant error.');
            }
          }
        }
      } catch {
        setError('Network error reaching AI assistant. Please check your connection and try again.');
        setHistory((prev) => prev.filter((item) => item.id !== assistantMsgId || item.content));
      } finally {
        setLoading(false);
      }
    },
    [token, activeStudent?.profile.id]
  );

  useEffect(() => {
    if (initialTranslateText && autoRanRef.current !== initialTranslateText) {
      autoRanRef.current = initialTranslateText;
      setMode('translate');
      setTextToTranslate(initialTranslateText);
      callAssistant({
        mode: 'translate',
        targetLanguage: language,
        textToTranslate: initialTranslateText,
      });
    }
  }, [initialTranslateText, language, callAssistant]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (mode === 'translate') {
      if (!textToTranslate.trim()) return;
      callAssistant({
        mode: 'translate',
        targetLanguage: language,
        textToTranslate,
      });
    } else {
      const q = question.trim() || 'Summarize my child’s progress, attendance, and study guidance.';
      setQuestion('');
      callAssistant({
        mode: 'assist',
        targetLanguage: language,
        question: q,
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Parent AI Intervention Assistant & Multilingual Translator
          </h2>
          <p className="text-sm text-[#a3a8c3]">
            Translate notices, teacher remarks, and academic progress reports into Kannada or Hindi, or ask for personalized study support.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c0b1d] p-1">
          {(['kn', 'hi', 'en'] as const).map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => setLanguage(lng)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                language === lng
                  ? 'bg-[#7c5cff] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {langLabels[lng]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-[#14132b]/90 p-5">
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c0b1d] p-1">
              <button
                type="button"
                onClick={() => setMode('assist')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'assist' ? 'bg-[#7c5cff] text-white shadow-sm' : 'text-slate-300'
                }`}
              >
                Intervention Assistant
              </button>
              <button
                type="button"
                onClick={() => setMode('translate')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'translate' ? 'bg-[#7c5cff] text-white shadow-sm' : 'text-slate-300'
                }`}
              >
                Translate to {language === 'kn' ? 'Kannada' : language === 'hi' ? 'Hindi' : 'English'}
              </button>
            </div>

            {mode === 'assist' ? (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-200">One-Click Parent Prompts</p>
                  <div className="mt-2 flex flex-col gap-2">
                    {[
                      `Explain ${activeStudent?.profile.name || 'my child'}'s subject scores and where extra practice is needed.`,
                      'Check attendance record and share a weekly home routine.',
                      'Explain the latest teacher remarks and upcoming assignments.',
                    ].map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={loading}
                        onClick={() =>
                          callAssistant({
                            mode: 'assist',
                            targetLanguage: language,
                            question: preset,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#0c0b1d] px-3 py-2 text-left text-xs font-medium text-slate-200 hover:border-violet-400/60 hover:bg-violet-500/10"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200">
                    Ask in English, Kannada, or Hindi
                  </label>
                  <textarea
                    rows={3}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Type your question about scores, attendance, or homework..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c5cff] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6c49f5] disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {loading ? 'Generating Response...' : `Answer in ${langLabels[language]}`}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-200">1-Click Translate School Update</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {notices.slice(0, 2).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          const txt = `${n.title}\n\n${n.content}`;
                          setTextToTranslate(txt);
                          callAssistant({
                            mode: 'translate',
                            targetLanguage: language,
                            textToTranslate: txt,
                          });
                        }}
                        className="rounded-md border border-white/10 bg-[#0c0b1d] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-400/60 disabled:opacity-50"
                      >
                        Notice: {n.title.slice(0, 28)}...
                      </button>
                    ))}
                    {activeStudent?.vault.remarks[0] && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          const txt = `Remark (${activeStudent.vault.remarks[0].subject}): ${activeStudent.vault.remarks[0].text}`;
                          setTextToTranslate(txt);
                          callAssistant({
                            mode: 'translate',
                            targetLanguage: language,
                            textToTranslate: txt,
                          });
                        }}
                        className="rounded-md border border-white/10 bg-[#0c0b1d] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-400/60 disabled:opacity-50"
                      >
                        Latest Teacher Remark
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200">
                    Text to Translate into {langLabels[language]}
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={textToTranslate}
                    onChange={(e) => setTextToTranslate(e.target.value)}
                    placeholder="Paste any notice, remark, or assignment description..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0c0b1d] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !textToTranslate.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c5cff] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6c49f5] disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Languages className="h-3.5 w-3.5" />
                  )}
                  {loading ? 'Translating...' : `Translate to ${langLabels[language]}`}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex h-full min-h-[420px] flex-col rounded-xl border border-white/10 bg-[#14132b]/90 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">
                Assistant Output ({langLabels[language]})
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Clear History
                </button>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-300">
                {error}
              </div>
            )}

            <div className="mt-4 max-h-[520px] flex-1 space-y-4 overflow-y-auto pr-1">
              {history.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center text-sm text-slate-400">
                  <Languages className="h-8 w-8 text-violet-400" />
                  <p className="mt-3 font-medium text-white">
                    Ready to translate and explain {activeStudent?.profile.name || 'your child'}’s updates
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-400">
                    Choose Kannada (ಕನ್ನಡ), Hindi (हिन्दी), or English above and click any quick prompt or paste a notice to translate.
                  </p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 ${
                      item.role === 'user'
                        ? 'border-white/10 bg-[#0c0b1d]'
                        : 'border-violet-400/30 bg-violet-500/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-semibold text-white">
                        {item.role === 'user' ? 'Parent Request' : 'VidyaBridge AI Assistant'}
                      </span>
                      <span>{item.language}</span>
                    </div>
                    {item.role === 'assistant' && !item.content && loading ? (
                      <div className="mt-3 flex items-center gap-2 text-xs font-medium text-violet-300">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Preparing response in {item.language}...</span>
                      </div>
                    ) : (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-100">
                        {item.content}
                      </p>
                    )}
                  </div>
                ))
              )}
              <div ref={outputEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
