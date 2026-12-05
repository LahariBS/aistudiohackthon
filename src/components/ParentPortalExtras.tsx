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
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          Faculty Profiles & Direct Teacher Contact
        </h2>
        <p className="text-sm text-slate-600">
          View all subject teachers teaching {studentName}, call their direct phone numbers, or send a callback request.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {teachers.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
          >
            <div>
              <div className="flex items-start gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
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
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-teal-700">{t.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.experienceYears} yrs exp.</span>
                  </div>
                  <h3 className="mt-0.5 text-lg font-bold text-slate-900">{t.name}</h3>
                  <p className="text-xs text-slate-500">{t.qualification}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">{t.bio}</p>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Phone className="h-3.5 w-3.5 text-teal-700" />
                    Phone Number
                  </span>
                  <a
                    href={`tel:${t.phone.replace(/\s+/g, '')}`}
                    className="font-mono font-semibold text-teal-700 hover:underline"
                  >
                    {t.phone}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Mail className="h-3.5 w-3.5 text-slate-500" />
                    Email
                  </span>
                  <span className="font-mono text-slate-700">{t.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    Office Hours
                  </span>
                  <span>{t.officeHours}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-700">Classes</span>
                  <span>{t.classesTaught.join(', ')}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`tel:${t.phone.replace(/\s+/g, '')}`}
                className="whitespace-nowrap inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50"
              >
                <Phone className="h-3.5 w-3.5 text-teal-700" />
                Call {t.phone}
              </a>
              <button
                type="button"
                onClick={() => {
                  setSelectedTeacher(t);
                  setFeedback('');
                }}
                className="whitespace-nowrap inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Contact Teacher
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedTeacher && (
        <div className="rounded-xl border border-teal-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Contact {selectedTeacher.name} ({selectedTeacher.subject})
              </h3>
              <p className="text-xs text-slate-500">
                Direct phone: <span className="font-mono font-semibold">{selectedTeacher.phone}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTeacher(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSendContact} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Contact Channel
                </label>
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as 'Portal' | 'Phone Callback' | 'WhatsApp')
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="Portal">Portal Message</option>
                  <option value="Phone Callback">Request Phone Callback</option>
                  <option value="WhatsApp">WhatsApp Follow-up</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Topic / Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={`e.g. ${studentName} homework & attendance`}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Message for {selectedTeacher.name}
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your question, leave note, or callback preference..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            {feedback && (
              <p className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? 'Sending...' : 'Send Message to Teacher'}
            </button>
          </form>
        </div>
      )}

      {parentMessages.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">Your Recent Messages to Teachers</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {parentMessages.map((m) => (
              <div key={m.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    To <strong className="text-slate-900">{m.teacherName}</strong> · {m.channel}
                  </span>
                  <span className="font-mono">{m.timestamp.slice(0, 10)} · {m.status}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">{m.subject}</p>
                <p className="mt-0.5 text-sm text-slate-600">{m.message}</p>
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Parent AI Intervention Assistant & Multilingual Translator
          </h2>
          <p className="text-sm text-slate-600">
            Translate notices, teacher remarks, and academic progress reports into Kannada or Hindi, or ask for personalized study support.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['kn', 'hi', 'en'] as const).map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => setLanguage(lng)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                language === lng
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {langLabels[lng]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode('assist')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'assist' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Intervention Assistant
              </button>
              <button
                type="button"
                onClick={() => setMode('translate')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'translate' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Translate to {language === 'kn' ? 'Kannada' : language === 'hi' ? 'Hindi' : 'English'}
              </button>
            </div>

            {mode === 'assist' ? (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-700">One-Click Parent Prompts</p>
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
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 hover:border-teal-600 hover:bg-teal-50/40"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Ask in English, Kannada, or Hindi
                  </label>
                  <textarea
                    rows={3}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Type your question about scores, attendance, or homework..."
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {loading ? 'Generating Response...' : `Answer in ${langLabels[language]}`}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-700">1-Click Translate School Update</p>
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
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-600 disabled:opacity-50"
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
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-600 disabled:opacity-50"
                      >
                        Latest Teacher Remark
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Text to Translate into {langLabels[language]}
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={textToTranslate}
                    onChange={(e) => setTextToTranslate(e.target.value)}
                    placeholder="Paste any notice, remark, or assignment description..."
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !textToTranslate.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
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
          <div className="flex h-full min-h-[420px] flex-col rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Assistant Output ({langLabels[language]})
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Clear History
                </button>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="mt-4 flex-1 space-y-4 overflow-y-auto max-h-[520px] pr-1">
              {history.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center text-sm text-slate-500">
                  <Languages className="h-8 w-8 text-teal-700/60" />
                  <p className="mt-3 font-medium text-slate-800">
                    Ready to translate and explain {activeStudent?.profile.name || 'your child'}’s updates
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-500">
                    Choose Kannada (ಕನ್ನಡ), Hindi (हिन्दी), or English above and click any quick prompt or paste a notice to translate.
                  </p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 ${
                      item.role === 'user'
                        ? 'border-slate-200 bg-slate-50'
                        : 'border-teal-200 bg-teal-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {item.role === 'user' ? 'Parent Request' : 'VidyaBridge AI Assistant'}
                      </span>
                      <span>{item.language}</span>
                    </div>
                    {item.role === 'assistant' && !item.content && loading ? (
                      <div className="mt-3 flex items-center gap-2 text-xs font-medium text-teal-800">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Preparing response in {item.language}...</span>
                      </div>
                    ) : (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-900">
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
