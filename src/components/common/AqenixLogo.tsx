import React from 'react';

interface AqenixLogoProps {
  compact?: boolean;
  subtitle?: string;
}

export const AqenixLogo: React.FC<AqenixLogoProps> = ({
  compact = false,
  subtitle
}) => {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0c1020] shadow-[0_0_24px_rgba(59,130,246,0.28)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/25 via-indigo-500/10 to-violet-600/25"
        />
        <svg
          className="relative h-5 w-5"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="aqenixMarkGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          <path
            d="M16 4.5L25.5 26H21.4L19.4 21.2H12.6L10.6 26H6.5L16 4.5Z"
            stroke="url(#aqenixMarkGrad)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M13.8 17.5H18.2L16 11.8L13.8 17.5Z"
            fill="url(#aqenixMarkGrad)"
          />
          <circle cx="16" cy="4.5" r="1.7" fill="#60A5FA" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight text-[var(--aq-text)] ${
            compact ? 'text-[15px]' : 'text-[17px]'
          }`}
        >
          AQENIX
        </span>
        {subtitle && (
          <span className="mt-1 text-[10.5px] font-medium tracking-wide text-[var(--aq-text-muted)]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};
