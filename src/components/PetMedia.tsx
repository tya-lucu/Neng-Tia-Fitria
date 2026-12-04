import React, { useState } from 'react';
import { PawPrint } from 'lucide-react';
import { Species } from '../types/pawpal';

interface PetMediaProps {
  src: string;
  alt: string;
  species: Species;
  name: string;
  className?: string;
}

const SVG_PRESETS: Record<string, { bg: string; primary: string; secondary: string; accent: string }> = {
  'svg:cat-tuxedo': {
    bg: '#F4EFE6',
    primary: '#2F3632',
    secondary: '#FAF9F6',
    accent: '#F6D8C6',
  },
  'svg:dog-kintamani': {
    bg: '#E9F0EA',
    primary: '#E6D6BE',
    secondary: '#FAF9F6',
    accent: '#6B8F71',
  },
  'svg:rabbit-white': {
    bg: '#F6E8DF',
    primary: '#FFFFFF',
    secondary: '#F6D8C6',
    accent: '#6D422B',
  },
  'svg:bird-lovebird': {
    bg: '#E9F0EA',
    primary: '#78A682',
    secondary: '#F5C3A8',
    accent: '#2D3A33',
  },
  'svg:hamster-dwarf': {
    bg: '#F4EFE6',
    primary: '#D9B99B',
    secondary: '#FAF9F6',
    accent: '#6B8F71',
  },
};

const EditorialPetIllustration: React.FC<{ presetKey: string; species: Species; name: string }> = ({
  presetKey,
  species,
  name,
}) => {
  const palette = SVG_PRESETS[presetKey] || {
    bg: '#F4EFE6',
    primary: '#6B8F71',
    secondary: '#FAF9F6',
    accent: '#F6D8C6',
  };

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: palette.bg }}
      aria-label={`${name} - ${species}`}
    >
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full object-cover"
        role="img"
        aria-label={`Ilustrasi ${species} ${name}`}
      >
        <rect width="320" height="240" fill={palette.bg} />
        <circle cx="160" cy="128" r="76" fill={palette.secondary} opacity="0.7" />
        {species === 'Kucing' && (
          <g transform="translate(160 128)">
            <polygon points="-44,-22 -32,-68 -8,-38" fill={palette.primary} />
            <polygon points="44,-22 32,-68 8,-38" fill={palette.primary} />
            <polygon points="-36,-24 -29,-54 -14,-35" fill={palette.accent} />
            <polygon points="36,-24 29,-54 14,-35" fill={palette.accent} />
            <ellipse cx="0" cy="8" rx="48" ry="42" fill={palette.primary} />
            <path d="M-20,6 Q0,50 20,6 Q0,18 -20,6 Z" fill={palette.secondary} />
            <circle cx="-18" cy="-4" r="5" fill="#FAF9F6" />
            <circle cx="18" cy="-4" r="5" fill="#FAF9F6" />
            <circle cx="-18" cy="-4" r="2.6" fill="#1F2923" />
            <circle cx="18" cy="-4" r="2.6" fill="#1F2923" />
            <polygon points="-5,8 5,8 0,14" fill="#E39B7D" />
          </g>
        )}
        {species === 'Anjing' && (
          <g transform="translate(160 128)">
            <polygon points="-46,-18 -40,-66 -12,-36" fill={palette.primary} />
            <polygon points="46,-18 40,-66 12,-36" fill={palette.primary} />
            <ellipse cx="0" cy="8" rx="50" ry="44" fill={palette.primary} />
            <ellipse cx="0" cy="22" rx="26" ry="20" fill={palette.secondary} />
            <circle cx="-18" cy="-6" r="4.5" fill="#1F2923" />
            <circle cx="18" cy="-6" r="4.5" fill="#1F2923" />
            <ellipse cx="0" cy="14" rx="8" ry="6" fill="#1F2923" />
            <path d="M-34,46 Q0,64 34,46 L26,64 L-26,64 Z" fill={palette.accent} />
          </g>
        )}
        {species === 'Kelinci' && (
          <g transform="translate(160 138)">
            <ellipse cx="-20" cy="-58" rx="14" ry="38" transform="rotate(-10 -20 -58)" fill={palette.primary} />
            <ellipse cx="20" cy="-58" rx="14" ry="38" transform="rotate(10 20 -58)" fill={palette.primary} />
            <ellipse cx="-20" cy="-58" rx="7" ry="26" transform="rotate(-10 -20 -58)" fill={palette.secondary} />
            <ellipse cx="20" cy="-58" rx="7" ry="26" transform="rotate(10 20 -58)" fill={palette.secondary} />
            <ellipse cx="0" cy="4" rx="46" ry="38" fill={palette.primary} />
            <circle cx="-16" cy="-4" r="4.2" fill={palette.accent} />
            <circle cx="16" cy="-4" r="4.2" fill={palette.accent} />
            <polygon points="-4,6 4,6 0,11" fill="#E39B7D" />
          </g>
        )}
        {species === 'Burung' && (
          <g transform="translate(160 128)">
            <line x1="-68" y1="48" x2="68" y2="48" stroke="#9D7A5B" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="0" cy="6" rx="34" ry="44" fill={palette.primary} />
            <circle cx="0" cy="-24" r="24" fill={palette.secondary} />
            <circle cx="-9" cy="-28" r="3.8" fill={palette.accent} />
            <circle cx="9" cy="-28" r="3.8" fill={palette.accent} />
            <polygon points="-6,-20 6,-20 0,-8" fill="#E8A464" />
          </g>
        )}
        {species === 'Hamster' && (
          <g transform="translate(160 134)">
            <circle cx="-30" cy="-32" r="14" fill={palette.primary} />
            <circle cx="30" cy="-32" r="14" fill={palette.primary} />
            <circle cx="-30" cy="-32" r="7" fill="#F6D8C6" />
            <circle cx="30" cy="-32" r="7" fill="#F6D8C6" />
            <ellipse cx="0" cy="6" rx="46" ry="40" fill={palette.primary} />
            <ellipse cx="0" cy="18" rx="32" ry="24" fill={palette.secondary} />
            <circle cx="-16" cy="-6" r="4.5" fill="#1F2923" />
            <circle cx="16" cy="-6" r="4.5" fill="#1F2923" />
            <circle cx="0" cy="6" r="4.5" fill="#E39B7D" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const PetMedia: React.FC<PetMediaProps> = ({
  src,
  alt,
  species,
  name,
  className = 'w-full h-full object-cover',
}) => {
  const [imgError, setImgError] = useState(false);

  if (!src || src.startsWith('svg:') || imgError) {
    if (src && src.startsWith('svg:') && !imgError) {
      return <EditorialPetIllustration presetKey={src} species={species} name={name} />;
    }
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#E9F0EA] via-[#F4EFE6] to-[#F6D8C6]/60 flex flex-col items-center justify-center p-4 text-center">
        <PawPrint className="w-9 h-9 text-[#6B8F71] mb-2" />
        <span className="font-display text-sm font-semibold text-[#1F2923]">{name}</span>
        <span className="text-xs text-[#55635B]">{species}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={className}
    />
  );
};
