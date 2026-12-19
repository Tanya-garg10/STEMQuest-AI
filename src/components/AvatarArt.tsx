import React, { useState } from 'react';
import {
  Award,
  Compass,
  Flame,
  Lightbulb,
  Moon,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { AvatarId } from '../types';

export const BrandLogoMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sqLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7C3AED" />
        <stop offset="55%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#FACC15" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="36" height="36" rx="12" fill="url(#sqLogoGrad)" />
    <ellipse cx="20" cy="21" rx="12" ry="4.5" transform="rotate(-24 20 21)" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8" />
    <circle cx="20" cy="20" r="6.5" fill="#FFFFFF" />
    <path d="M20 14.5l1.5 3.6 3.9.4-3 2.5.9 3.8-3.3-2-3.3 2 .9-3.8-3-2.5 3.9-.4z" fill="#6D28D9" />
    <circle cx="31" cy="11" r="2.2" fill="#FEF08A" />
  </svg>
);

export const CartoonAvatar: React.FC<{
  avatar: AvatarId;
  size?: number;
  className?: string;
}> = ({ avatar, size = 56, className = '' }) => {
  const palette: Record<AvatarId, { bg: string; accent: string; secondary: string }> = {
    astronaut: { bg: '#5B21B6', accent: '#38BDF8', secondary: '#FACC15' },
    inventor: { bg: '#D97706', accent: '#FEF08A', secondary: '#6D28D9' },
    pilot: { bg: '#0284C7', accent: '#FACC15', secondary: '#A78BFA' },
    stargazer: { bg: '#7E22CE', accent: '#FDE047', secondary: '#7DD3FC' },
    botanist: { bg: '#059669', accent: '#A7F3D0', secondary: '#FCD34D' },
    coder: { bg: '#1D4ED8', accent: '#67E8F9', secondary: '#C4B5FD' },
  };
  const p = palette[avatar];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`rounded-full shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="40" fill={p.bg} />
      <circle cx="18" cy="18" r="2.5" fill="rgba(255,255,255,0.45)" />
      <circle cx="64" cy="22" r="2" fill="rgba(255,255,255,0.35)" />
      <circle cx="60" cy="60" r="3" fill="rgba(255,255,255,0.2)" />
      {/* Shoulders */}
      <path d="M16 74c2-14 12-21 24-21s22 7 24 21z" fill="#F8FAFC" />
      <path d="M31 54h18v12H31z" fill={p.accent} opacity="0.35" />
      {/* Head / Helmet */}
      {avatar === 'astronaut' && (
        <>
          <circle cx="40" cy="36" r="19" fill="#FFFFFF" />
          <rect x="25" y="25" width="30" height="20" rx="10" fill="#0F172A" />
          <path d="M31 35c1.5-2.5 4.5-2.5 6 0M43 35c1.5-2.5 4.5-2.5 6 0" stroke="#7DD3FC" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M35 40c2.5 2 7.5 2 10 0" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <line x1="40" y1="17" x2="40" y2="11" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="9" r="3.5" fill={p.secondary} />
        </>
      )}
      {avatar === 'inventor' && (
        <>
          <circle cx="40" cy="36" r="16" fill="#FDE68A" />
          <path d="M24 32c0-11 32-11 32 0 0-3-5-6-16-6s-16 3-16 6z" fill="#3B2F2F" />
          {/* Goggles */}
          <rect x="24" y="28" width="32" height="10" rx="5" fill="#4C1D95" />
          <circle cx="33" cy="33" r="5" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="47" cy="33" r="5" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="33" cy="33" r="2" fill="#0F172A" />
          <circle cx="47" cy="33" r="2" fill="#0F172A" />
          <path d="M34 45c3 3 9 3 12 0" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="58" cy="18" r="4" fill="#FEF08A" />
        </>
      )}
      {avatar === 'pilot' && (
        <>
          <circle cx="40" cy="36" r="16" fill="#FCD5B5" />
          <path d="M23 35c0-13 34-13 34 0v6h-5v-4H28v4h-5z" fill="#1E3A8A" />
          <rect x="27" y="25" width="26" height="8" rx="4" fill="#FACC15" opacity="0.85" />
          <circle cx="34" cy="38" r="2.2" fill="#0F172A" />
          <circle cx="46" cy="38" r="2.2" fill="#0F172A" />
          <path d="M35 45c2.5 2.5 7.5 2.5 10 0" stroke="#9A3412" strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </>
      )}
      {avatar === 'stargazer' && (
        <>
          <circle cx="40" cy="36" r="16" fill="#F3D1B0" />
          <path d="M22 30l18-17 18 17z" fill="#312E81" />
          <circle cx="40" cy="22" r="2.8" fill="#FDE047" />
          <circle cx="34" cy="36" r="2.2" fill="#0F172A" />
          <circle cx="46" cy="36" r="2.2" fill="#0F172A" />
          <circle cx="34" cy="36" r="6" fill="none" stroke="#FDE047" strokeWidth="1.8" />
          <circle cx="46" cy="36" r="6" fill="none" stroke="#FDE047" strokeWidth="1.8" />
          <path d="M35 45c3 2.5 7 2.5 10 0" stroke="#7C2D12" strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </>
      )}
      {avatar === 'botanist' && (
        <>
          <circle cx="40" cy="36" r="16" fill="#EAC1A0" />
          <path d="M23 33c0-13 34-13 34 0 0-5-7-8-17-8s-17 3-17 8z" fill="#14532D" />
          <path d="M40 16c-5-6 0-11 7-7 2 5-2 9-7 7z" fill="#4ADE80" />
          <circle cx="34" cy="37" r="2.2" fill="#0F172A" />
          <circle cx="46" cy="37" r="2.2" fill="#0F172A" />
          <path d="M35 44c2.8 2.8 7.2 2.8 10 0" stroke="#7C2D12" strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </>
      )}
      {avatar === 'coder' && (
        <>
          <rect x="24" y="21" width="32" height="29" rx="14" fill="#FDE68A" />
          <path d="M23 30c0-10 34-10 34 0v-3H23z" fill="#1E293B" />
          <rect x="24" y="31" width="32" height="9" rx="3" fill="#0F172A" />
          <circle cx="33" cy="35.5" r="2.4" fill="#67E8F9" />
          <circle cx="47" cy="35.5" r="2.4" fill="#67E8F9" />
          <path d="M35 44c2.5 2 7.5 2 10 0" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
};

export const BadgeEmblem: React.FC<{ badgeId: string; earned: boolean; className?: string }> = ({
  badgeId,
  earned,
  className = 'w-12 h-12',
}) => {
  const iconMap: Record<string, React.ReactNode> = {
    'first-spark': <Zap className="w-5 h-5" />,
    'insulator-detective': <ShieldCheck className="w-5 h-5" />,
    'moon-walker': <Moon className="w-5 h-5" />,
    'galileo-star': <Compass className="w-5 h-5" />,
    'liftoff-hero': <Flame className="w-5 h-5" />,
    'space-pioneer': <Rocket className="w-5 h-5" />,
    'quiz-whiz': <Lightbulb className="w-5 h-5" />,
    'mission-master': <Trophy className="w-5 h-5" />,
  };

  const colorMap: Record<string, string> = {
    'first-spark': 'bg-amber-100 text-amber-700 border-amber-300',
    'insulator-detective': 'bg-orange-100 text-orange-700 border-orange-300',
    'moon-walker': 'bg-sky-100 text-sky-700 border-sky-300',
    'galileo-star': 'bg-cyan-100 text-cyan-700 border-cyan-300',
    'liftoff-hero': 'bg-violet-100 text-violet-700 border-violet-300',
    'space-pioneer': 'bg-indigo-100 text-indigo-700 border-indigo-300',
    'quiz-whiz': 'bg-emerald-100 text-emerald-700 border-emerald-300',
    'mission-master': 'bg-purple-100 text-purple-700 border-purple-300',
  };

  return (
    <div
      className={`${className} rounded-2xl border-2 flex items-center justify-center shrink-0 transition-transform ${
        earned ? colorMap[badgeId] || 'bg-violet-100 text-violet-700 border-violet-300' : 'bg-slate-100 text-slate-400 border-slate-200'
      }`}
    >
      {iconMap[badgeId] || <Award className="w-5 h-5" />}
    </div>
  );
};

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-violet-900 via-indigo-900 to-sky-900 text-white p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-8 h-8 text-amber-300" />
        {fallbackLabel && <span className="text-sm font-medium opacity-90">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
