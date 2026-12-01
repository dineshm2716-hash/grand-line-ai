import { useState } from 'react';

/* All artwork here is original: generic nautical / pirate imagery (compass, ship, flag, map). */

export function CompassRose({ size = 120, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Compass rose">
      <circle cx="60" cy="60" r="56" fill="none" stroke="var(--gold)" strokeWidth="2" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="var(--gold)" strokeWidth="1" strokeDasharray="2 4" />
      <path d="M60 6 L68 60 L60 114 L52 60 Z" fill="var(--gold)" opacity="0.9" />
      <path d="M6 60 L60 52 L114 60 L60 68 Z" fill="var(--sea)" stroke="var(--gold)" strokeWidth="1.5" />
      <path d="M60 6 L68 60 L60 60 Z" fill="var(--red)" />
      <path d="M24 24 L60 52 L96 96 L68 60 Z" fill="var(--gold)" opacity="0.25" />
      <path d="M96 24 L68 60 L24 96 L52 60 Z" fill="var(--gold)" opacity="0.25" />
      <circle cx="60" cy="60" r="5" fill="var(--navy)" stroke="var(--gold)" strokeWidth="2" />
      <text x="60" y="3" textAnchor="middle" fontSize="0">N</text>
    </svg>
  );
}

export function JollyFlag({ size = 96, className = '' }) {
  return (
    <svg className={className} width={size} height={size * 0.75} viewBox="0 0 96 72" role="img" aria-label="Pirate flag">
      <rect x="2" y="6" width="90" height="60" rx="4" fill="#0b121b" stroke="var(--gold)" strokeWidth="2" />
      <path d="M2 6 Q20 0 48 6 T92 6" fill="none" stroke="var(--gold)" strokeWidth="2" />
      <ellipse cx="48" cy="30" rx="15" ry="13" fill="#F4EFE5" />
      <rect x="40" y="38" width="16" height="9" rx="2" fill="#F4EFE5" />
      <circle cx="42" cy="29" r="4" fill="#0b121b" />
      <circle cx="54" cy="29" r="4" fill="#0b121b" />
      <path d="M48 34 L45 40 L51 40 Z" fill="#0b121b" />
      <path d="M43 47 V43 M48 47 V43 M53 47 V43" stroke="#0b121b" strokeWidth="1.5" />
      <path d="M20 54 L76 22 M20 22 L76 54" stroke="#F4EFE5" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
      <circle cx="20" cy="54" r="3.5" fill="#F4EFE5" />
      <circle cx="76" cy="54" r="3.5" fill="#F4EFE5" />
      <circle cx="20" cy="22" r="3.5" fill="#F4EFE5" />
      <circle cx="76" cy="22" r="3.5" fill="#F4EFE5" />
      <ellipse cx="48" cy="28" rx="15" ry="12" fill="#F4EFE5" />
      <circle cx="42" cy="28" r="4" fill="#0b121b" />
      <circle cx="54" cy="28" r="4" fill="#0b121b" />
    </svg>
  );
}

export function ShipArt({ width = 320, className = '' }) {
  return (
    <svg className={className} width={width} height={width * 0.78} viewBox="0 0 320 250" role="img" aria-label="Sailing ship">
      <defs>
        <linearGradient id="sail" x1="0" x2="1">
          <stop offset="0" stopColor="#F4EFE5" />
          <stop offset="1" stopColor="#E9D8B5" />
        </linearGradient>
      </defs>
      <rect x="157" y="22" width="5" height="150" fill="#5a3f2b" />
      <path d="M162 22 L196 14 L162 30 Z" fill="var(--red)" />
      <path d="M100 40 Q160 30 160 40 L160 100 Q130 112 100 100 Z" fill="url(#sail)" stroke="#bda772" strokeWidth="1.5" />
      <path d="M164 44 Q222 34 226 46 L222 106 Q194 116 164 106 Z" fill="url(#sail)" stroke="#bda772" strokeWidth="1.5" />
      <path d="M88 116 Q158 108 170 116 L176 150 Q130 160 84 150 Z" fill="url(#sail)" stroke="#bda772" strokeWidth="1.5" />
      <path d="M180 116 Q232 108 244 118 L238 150 Q208 158 178 150 Z" fill="url(#sail)" stroke="#bda772" strokeWidth="1.5" />
      <circle cx="132" cy="76" r="9" fill="none" stroke="var(--red)" strokeWidth="2" />
      <path d="M40 168 H284 L262 206 Q160 222 62 206 Z" fill="#5a3f2b" stroke="#2f1f14" strokeWidth="2" />
      <path d="M46 178 H278" stroke="var(--gold)" strokeWidth="3" />
      <circle cx="96" cy="190" r="4.5" fill="#2f1f14" />
      <circle cx="126" cy="193" r="4.5" fill="#2f1f14" />
      <circle cx="156" cy="194" r="4.5" fill="#2f1f14" />
      <circle cx="186" cy="193" r="4.5" fill="#2f1f14" />
      <circle cx="216" cy="190" r="4.5" fill="#2f1f14" />
      <path d="M10 222 Q40 210 70 222 T130 222 T190 222 T250 222 T310 222" fill="none" stroke="var(--gold)" strokeWidth="3" opacity="0.8" />
      <path d="M0 238 Q30 228 60 238 T120 238 T180 238 T240 238 T300 238" fill="none" stroke="var(--gold)" strokeWidth="2" opacity="0.45" />
    </svg>
  );
}

export function Logo({ compact = false }) {
  return (
    <div className="logo" aria-label="GRAND LINE AI">
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="var(--navy)" stroke="var(--gold)" strokeWidth="3" />
        <path d="M32 8 L37 32 L32 56 L27 32 Z" fill="var(--gold)" />
        <path d="M8 32 L32 27 L56 32 L32 37 Z" fill="var(--sea)" stroke="var(--gold)" strokeWidth="1" />
        <path d="M32 8 L37 32 L32 32 Z" fill="var(--red)" />
        <circle cx="32" cy="32" r="3" fill="var(--navy)" stroke="var(--gold)" strokeWidth="1.5" />
      </svg>
      {!compact && (
        <div className="logo-text">
          <strong>GRAND LINE</strong>
          <span>AI</span>
        </div>
      )}
    </div>
  );
}

/**
 * Shows /characters/<name>.png if the user has dropped one into public/characters/,
 * otherwise falls back to original built-in art.
 */
export function CharacterSlot({ name, alt, fallback = 'ship', className = '', size = 220 }) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        className={`character ${className}`}
        src={`/characters/${name}.png`}
        alt={alt}
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  if (fallback === 'compass') return <CompassRose size={size * 0.7} className={className} />;
  if (fallback === 'flag') return <JollyFlag size={size * 0.8} className={className} />;
  return <ShipArt width={size * 1.2} className={className} />;
}
