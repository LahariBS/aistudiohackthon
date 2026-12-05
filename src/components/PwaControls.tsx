import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let earlyDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptSubscribers = new Set<(event: BeforeInstallPromptEvent | null) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    earlyDeferredPrompt = e as BeforeInstallPromptEvent;
    promptSubscribers.forEach((cb) => cb(earlyDeferredPrompt));
  });

  window.addEventListener('appinstalled', () => {
    earlyDeferredPrompt = null;
    promptSubscribers.forEach((cb) => cb(null));
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => earlyDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    if (earlyDeferredPrompt) {
      setDeferredPrompt(earlyDeferredPrompt);
    }

    const listener = (evt: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(evt);
    };
    promptSubscribers.add(listener);

    const handleAppInstalled = () => {
      setIsInstalled(true);
      earlyDeferredPrompt = null;
      setDeferredPrompt(null);
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      promptSubscribers.delete(listener);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    const promptEvent = deferredPrompt ?? earlyDeferredPrompt;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      earlyDeferredPrompt = null;
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!(deferredPrompt ?? earlyDeferredPrompt),
    isInstalled,
    isIOS,
    isInIframe,
    install,
  };
}

export const PWAInstallButton: React.FC<{ variant?: 'hero' | 'compact' }> = ({
  variant = 'hero',
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'compact'
            ? 'whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100'
            : 'whitespace-nowrap shrink-0 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-600 hover:bg-teal-50/40'
        }
      >
        <Download className="h-4 w-4 text-teal-700" />
        Install App
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50">
                  <Smartphone className="h-5 w-5 text-teal-700" />
                </div>
                <div>
                  <h3 id="pwa-install-title" className="text-base font-bold text-slate-900">
                    Install VidyaBridge App
                  </h3>
                  <p className="text-xs text-slate-500">Install on PC, Android, or iPhone</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50/70 p-3.5">
                <p className="text-xs font-semibold text-teal-950">
                  Browsers block app installation inside a preview frame.
                </p>
                <p className="mt-1 text-xs text-teal-900/90">
                  Open VidyaBridge in a full browser tab first, then click <strong>Install App</strong> or the install icon in your address bar.
                </p>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open in New Tab to Install
                </a>
              </div>
            )}

            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Monitor className="h-3.5 w-3.5 text-teal-700" />
                  Install on PC (Chrome or Edge)
                </p>
                <ol className="mt-1.5 space-y-1">
                  <li>1. Open this app in its own Chrome or Edge tab (outside the preview frame).</li>
                  <li>
                    2. Click the <strong>Install</strong> icon on the right side of the address bar, or open <strong>⋮ Menu → Cast, save, and share → Install page as app</strong>.
                  </li>
                </ol>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Smartphone className="h-3.5 w-3.5 text-teal-700" />
                  {isIOS ? 'Install on iPhone / iPad (Safari)' : 'Install on Mobile Phone'}
                </p>
                {isIOS ? (
                  <ol className="mt-1.5 space-y-1">
                    <li>1. Publish the app using AI Studio <strong>Share / Deploy</strong>, then open that link in <strong>Safari</strong>.</li>
                    <li>2. Tap the <strong>Share</strong> icon and choose <strong>Add to Home Screen</strong>.</li>
                  </ol>
                ) : (
                  <ol className="mt-1.5 space-y-1">
                    <li>1. Click <strong>Share / Deploy</strong> in AI Studio so the public link works on your phone, then open it directly in <strong>Chrome</strong> (not inside WhatsApp).</li>
                    <li>
                      2. Tap <strong>Install App</strong> or open Chrome’s <strong>⋮ Menu → Add to Home screen / Install app</strong>.
                    </li>
                  </ol>
                )}
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.origin);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  } catch {
                    // ignore clipboard rejection
                  }
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-teal-700" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied Link' : 'Copy Current Link'}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 rounded-lg bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-sm"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-700" />
      <span>Offline Mode — Cached school overview data is active.</span>
    </div>
  );
};
