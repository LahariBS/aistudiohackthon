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
            ? 'whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/25'
            : 'whitespace-nowrap shrink-0 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-violet-400/60 hover:bg-violet-500/15'
        }
      >
        <Download className="h-4 w-4 text-violet-300" />
        Install App
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#14132b] p-6 text-slate-100">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/15">
                  <Smartphone className="h-5 w-5 text-violet-300" />
                </div>
                <div>
                  <h3 id="pwa-install-title" className="text-base font-bold text-white">
                    Install VidyaBridge App
                  </h3>
                  <p className="text-xs text-slate-400">Install on PC, Android, or iPhone</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="mt-4 rounded-lg border border-violet-400/30 bg-violet-500/15 p-3.5">
                <p className="text-xs font-semibold text-violet-200">
                  Browsers block app installation inside a preview frame.
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Open VidyaBridge in a full browser tab first, then click <strong>Install App</strong> or the install icon in your address bar.
                </p>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c5cff] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6c49f5]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open in New Tab to Install
                </a>
              </div>
            )}

            <div className="mt-4 space-y-3 text-xs text-slate-300">
              <div className="rounded-lg border border-white/10 bg-[#0c0b1d] p-3">
                <p className="flex items-center gap-1.5 font-semibold text-white">
                  <Monitor className="h-3.5 w-3.5 text-violet-300" />
                  Install on PC (Chrome or Edge)
                </p>
                <ol className="mt-1.5 space-y-1">
                  <li>1. Open this app in its own Chrome or Edge tab (outside the preview frame).</li>
                  <li>
                    2. Click the <strong>Install</strong> icon on the right side of the address bar, or open <strong>⋮ Menu → Cast, save, and share → Install page as app</strong>.
                  </li>
                </ol>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#0c0b1d] p-3">
                <p className="flex items-center gap-1.5 font-semibold text-white">
                  <Smartphone className="h-3.5 w-3.5 text-violet-300" />
                  {isIOS ? 'Install on iPhone / iPad (Safari)' : 'Install on Mobile Phone'}
                </p>
                {isIOS ? (
                  <ol className="mt-1.5 space-y-1">
                    <li>1. Publish the app using AI Studio <strong>Publish / Share</strong>, then open that link in <strong>Safari</strong>.</li>
                    <li>2. Tap the <strong>Share</strong> icon and choose <strong>Add to Home Screen</strong>.</li>
                  </ol>
                ) : (
                  <ol className="mt-1.5 space-y-1">
                    <li>1. Click <strong>Publish</strong> in AI Studio so the public link works on your phone, then open it directly in <strong>Chrome</strong> (not inside WhatsApp).</li>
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
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-violet-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied Link' : 'Copy Current Link'}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 rounded-lg bg-[#7c5cff] py-2.5 text-xs font-semibold text-white hover:bg-[#6c49f5]"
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
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/35 bg-[#1e1a36] px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-sm"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-300" />
      <span>Offline Mode — Cached school overview data is active.</span>
    </div>
  );
};
