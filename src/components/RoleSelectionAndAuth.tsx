import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  KeyRound,
  Mail,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AuthUser, UserRole } from '../types';

export function RoleSelectionScreen({
  onSelectRole,
  onBack,
}: {
  onSelectRole: (role: UserRole) => void;
  onBack: () => void;
}) {
  const roles: Array<{
    id: UserRole;
    title: string;
    subtitle: string;
    highlights: string[];
    icon: React.ReactNode;
  }> = [
    {
      id: 'parent',
      title: 'Parent',
      subtitle: 'Monitor child progress, attendance, teacher contacts & AI translations',
      highlights: [
        'View child scores, remarks & daily attendance',
        'Full teacher profiles with phone numbers & direct contact',
        'AI Assistant translating school updates to Kannada & Hindi',
      ],
      icon: <Users className="h-6 w-6 text-teal-700" />,
    },
    {
      id: 'teacher',
      title: 'Teacher',
      subtitle: 'Manage student storage vaults, marks, attendance & substitutions',
      highlights: [
        'Add students with dedicated per-student remark & attendance storage',
        'Enter marks, notices, assignments, and daily attendance',
        'Schedule teacher substitutions directly into the timetable',
      ],
      icon: <UserCheck className="h-6 w-6 text-teal-700" />,
    },
    {
      id: 'student',
      title: 'Student',
      subtitle: 'Clean academic menu for your timetable, scores, attendance & tasks',
      highlights: [
        'Streamlined menu bar with Notice Board, Timetable & Events',
        'Check personal remarks, exam scores & attendance record',
        'Track active assignments and mark completions',
      ],
      icon: <GraduationCap className="h-6 w-6 text-teal-700" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to School Overview
        </button>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Step 1 of 3 · Select Your Portal Role
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Are you a Parent, Teacher, or Student?
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            Choose your role to proceed to Gmail authentication and 2-step verification.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRole(r.id)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-teal-600"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-50">
                  {r.icon}
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">{r.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{r.subtitle}</p>
                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  {r.highlights.map((h, i) => (
                    <li key={i} className="leading-relaxed">
                      • {h}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                Continue as {r.title}
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const DEMO_CREDENTIALS: Record<UserRole, { email: string; password: string; name: string }> = {
  parent: {
    email: 'parent.demo@gmail.com',
    password: 'Parent@123',
    name: 'Priya Sharma (Parent of Aarav Sharma)',
  },
  teacher: {
    email: 'teacher.demo@gmail.com',
    password: 'Teacher@123',
    name: 'Mrs. Kavitha Rao (Mathematics Faculty)',
  },
  student: {
    email: 'student.demo@gmail.com',
    password: 'Student@123',
    name: 'Aarav Sharma (Grade 8-A)',
  },
};

export function AuthenticationFlow({
  role,
  onBackToRoles,
  onAuthenticated,
}: {
  role: UserRole;
  onBackToRoles: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
}) {
  const [authStep, setAuthStep] = useState<'credentials' | 'two-factor'>('credentials');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 2-Step Verification state
  const [challengeId, setChallengeId] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [previewCode, setPreviewCode] = useState('');
  const [otpInput, setOtpInput] = useState('');

  const roleTitle = role.charAt(0).toUpperCase() + role.slice(1);
  const demo = DEMO_CREDENTIALS[role];

  async function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login-step1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          role,
          mode,
          fullName: mode === 'signup' ? fullName : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }
      setChallengeId(data.challengeId);
      setMaskedEmail(data.maskedEmail);
      setPreviewCode(data.previewCode || '');
      setOtpInput('');
      setAuthStep('two-factor');
    } catch {
      setError('Network error while connecting to authentication server.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2FA(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, code: otpInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid verification code.');
        setLoading(false);
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setError('Network error while verifying 2-step code.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendCode() {
    setError('');
    try {
      const res = await fetch('/api/auth/resend-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not resend code.');
        return;
      }
      setPreviewCode(data.previewCode || '');
    } catch {
      setError('Failed to resend verification code.');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={authStep === 'two-factor' ? () => setAuthStep('credentials') : onBackToRoles}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {authStep === 'two-factor' ? 'Back to Gmail & Password' : 'Change Role'}
        </button>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-7">
          {authStep === 'credentials' ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Step 2 of 3 · {roleTitle} Sign In
                </p>
                <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError('');
                    }}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      mode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                {mode === 'signin' ? `${roleTitle} Portal Authentication` : `Register ${roleTitle} Gmail`}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Enter your Gmail and password. A 2-step verification code will follow.
              </p>

              {mode === 'signin' && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-900">Quick Demo ({roleTitle}):</span>{' '}
                      <span className="font-mono">{demo.email}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(demo.email);
                        setPassword(demo.password);
                        setError('');
                      }}
                      className="whitespace-nowrap shrink-0 rounded-md bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Fill Demo
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleStep1Submit} className="mt-5 space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rajeshwari Shetty"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Gmail Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
                >
                  {loading ? 'Verifying Credentials...' : 'Continue to 2-Step Verification'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Step 3 of 3 · 2-Step Verification</span>
              </div>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Enter Verification Code
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                We sent a 6-digit security code to <span className="font-semibold text-slate-900">{maskedEmail}</span>.
              </p>

              {previewCode && (
                <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-teal-900">
                      <span className="font-semibold">Gmail Verification Code:</span>{' '}
                      <span className="font-mono text-sm font-bold tracking-widest">
                        {previewCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtpInput(previewCode)}
                      className="whitespace-nowrap shrink-0 rounded-md bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Auto-fill Code
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleVerify2FA} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otpInput.length !== 6}
                  className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : `Verify & Open ${roleTitle} Dashboard`}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    Resend 2-Step Verification Code
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
