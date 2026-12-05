import React from 'react';

export function FloatingRobotMascot({
  size = 'hero',
}: {
  size?: 'hero' | 'compact';
}) {
  const dimensions =
    size === 'compact' ? 'h-10 w-10' : 'h-64 w-64 sm:h-72 sm:w-72';

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none ${
        size === 'hero' ? 'py-2' : ''
      }`}
    >
      {size === 'hero' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-radial from-violet-500/25 via-indigo-600/10 to-transparent blur-2xl"
        />
      )}

      <svg
        viewBox="0 0 280 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="VidyaBridge floating graduation robot mascot"
        className={`${dimensions} animate-float-robot drop-shadow-[0_18px_32px_rgba(124,92,255,0.28)]`}
      >
        <defs>
          <linearGradient id="capTop" x1="65" y1="22" x2="215" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="capBand" x1="95" y1="60" x2="185" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id="bodyWhite" x1="90" y1="80" x2="195" y2="230" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="laptopScreen" x1="36" y1="186" x2="112" y2="236" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="hoverBeam" x1="140" y1="238" x2="140" y2="286" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {size === 'hero' && (
          <>
            {/* 4-point sparkles */}
            <path
              d="M42 74L46 84L56 88L46 92L42 102L38 92L28 88L38 84L42 74Z"
              fill="#8B5CF6"
              fillOpacity="0.7"
              className="animate-twinkle"
            />
            <path
              d="M236 86L239 94L247 97L239 100L236 108L233 100L225 97L233 94L236 86Z"
              fill="#7C5CFF"
              fillOpacity="0.65"
              className="animate-twinkle"
            />
            {/* Floating cosmic dots */}
            <circle cx="222" cy="42" r="3" fill="#38BDF8" />
            <circle cx="34" cy="148" r="3" fill="#38BDF8" />
            <circle cx="240" cy="186" r="3.5" fill="#38BDF8" />
            <circle cx="72" cy="264" r="2.5" fill="#A78BFA" />
          </>
        )}

        {/* Hover beam cone underneath */}
        <path d="M116 232H164L146 286H134L116 232Z" fill="url(#hoverBeam)" />

        {/* Left & Right headphones */}
        <rect x="64" y="106" width="18" height="36" rx="9" fill="#A78BFA" />
        <rect x="198" y="106" width="18" height="36" rx="9" fill="#A78BFA" />

        {/* Waving Right Arm */}
        <path
          d="M180 182C198 176 212 162 214 144C215 136 205 132 199 139C194 146 186 156 172 162"
          fill="url(#bodyWhite)"
        />

        {/* Robot Body Torso */}
        <ellipse cx="140" cy="202" rx="34" ry="38" fill="url(#bodyWhite)" />
        {/* Chest core glow */}
        <circle cx="140" cy="200" r="10" fill="#BAE6FD" />
        <circle cx="140" cy="200" r="5" fill="#38BDF8" fillOpacity="0.45" />

        {/* Left Arm holding laptop */}
        <path
          d="M108 188C95 190 88 200 94 210C99 218 112 214 116 206"
          fill="url(#bodyWhite)"
        />

        {/* Laptop */}
        <g transform="rotate(-10 82 218)">
          <rect x="38" y="182" width="68" height="44" rx="6" fill="url(#laptopScreen)" />
          <rect x="42" y="186" width="60" height="36" rx="4" fill="#93C5FD" fillOpacity="0.45" />
          <path d="M30 226H114L108 234H36L30 226Z" fill="#E2E8F0" />
        </g>

        {/* Robot Head */}
        <rect x="74" y="74" width="132" height="94" rx="42" fill="url(#bodyWhite)" />
        {/* Dark Visor Screen */}
        <rect x="88" y="88" width="104" height="66" rx="28" fill="#0B1228" />

        {/* Happy Crescent Eyes */}
        <path
          d="M108 119C108 112 122 112 122 119"
          stroke="#22D3EE"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M158 119C158 112 172 112 172 119"
          stroke="#22D3EE"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Rosy Lavender Cheeks */}
        <circle cx="105" cy="133" r="5.5" fill="#C084FC" fillOpacity="0.55" />
        <circle cx="175" cy="133" r="5.5" fill="#C084FC" fillOpacity="0.55" />

        {/* Happy Smile */}
        <path
          d="M126 132C132 140 148 140 154 132"
          stroke="#22D3EE"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Graduation Cap */}
        <path d="M100 66H180V82C160 88 120 88 100 82V66Z" fill="url(#capBand)" />
        <path d="M140 24L214 52L140 80L66 52L140 24Z" fill="url(#capTop)" />
        {/* Cap Top Highlight */}
        <path d="M140 28L204 52L140 74L76 52L140 28Z" fill="#60A5FA" fillOpacity="0.25" />
        {/* Tassel */}
        <circle cx="140" cy="52" r="3.5" fill="#93C5FD" />
        <path d="M140 52L196 63V88" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="196" cy="91" r="4" fill="#93C5FD" />
      </svg>

      {size === 'hero' && (
        <div
          aria-hidden="true"
          className="animate-float-shadow -mt-2 h-3 w-28 rounded-full bg-violet-500/40 blur-md"
        />
      )}
    </div>
  );
}
