import type { AccentTone } from '../types/links';

export interface CardThemeStyles {
  cardBg: string;
  borderColor: string;
  lipColor: string;
  ringStroke: string;
  badgeBg: string;
  badgeBorder: string;
  avatarGlow: string;
  statusDot: string;
  statusText: string;
  pillBg: string;
  pillBorder: string;
}

export interface ColorPresetOption {
  id: Exclude<AccentTone, 'custom'>;
  label: string;
  swatch: string;
}

export const COLOR_PRESETS: ColorPresetOption[] = [
  { id: 'indigo', label: 'Indigo', swatch: '#5865F2' },
  { id: 'emerald', label: 'Emerald', swatch: '#10B981' },
  { id: 'rose', label: 'Rose', swatch: '#F43F5E' },
  { id: 'violet', label: 'Violet', swatch: '#A855F7' },
  { id: 'blue', label: 'Royal Blue', swatch: '#3B82F6' },
  { id: 'cyan', label: 'Cyan', swatch: '#06B6D4' },
  { id: 'amber', label: 'Gold', swatch: '#F59E0B' },
];

const PRESET_THEMES: Record<Exclude<AccentTone, 'custom'>, CardThemeStyles> = {
  indigo: {
    cardBg: 'linear-gradient(135deg, #212A70 0%, #171E54 100%)',
    borderColor: 'rgba(88, 101, 242, 0.55)',
    lipColor: '#0D123D',
    ringStroke: '#6D78FF',
    badgeBg: '#5865F2',
    badgeBorder: '#1B225B',
    avatarGlow: 'linear-gradient(180deg, rgba(59,130,246,0.35), rgba(11,20,55,0.9))',
    statusDot: '#22C55E',
    statusText: '#6EE7B7',
    pillBg: 'rgba(12, 20, 56, 0.65)',
    pillBorder: 'rgba(96, 165, 250, 0.16)',
  },
  emerald: {
    cardBg: 'linear-gradient(135deg, #0E4A3E 0%, #0A332C 100%)',
    borderColor: 'rgba(16, 185, 129, 0.5)',
    lipColor: '#05211C',
    ringStroke: '#22C55E',
    badgeBg: '#16A34A',
    badgeBorder: '#0A332C',
    avatarGlow: 'linear-gradient(180deg, rgba(16,185,129,0.35), rgba(7,38,32,0.9))',
    statusDot: '#22C55E',
    statusText: '#6EE7B7',
    pillBg: 'rgba(6, 36, 30, 0.65)',
    pillBorder: 'rgba(52, 211, 153, 0.18)',
  },
  rose: {
    cardBg: 'linear-gradient(135deg, #56182A 0%, #3B101E 100%)',
    borderColor: 'rgba(244, 63, 94, 0.5)',
    lipColor: '#260913',
    ringStroke: '#FB7185',
    badgeBg: '#E11D48',
    badgeBorder: '#3B101E',
    avatarGlow: 'linear-gradient(180deg, rgba(244,63,94,0.35), rgba(40,10,20,0.9))',
    statusDot: '#FB7185',
    statusText: '#FDA4AF',
    pillBg: 'rgba(41, 11, 21, 0.65)',
    pillBorder: 'rgba(251, 113, 133, 0.18)',
  },
  violet: {
    cardBg: 'linear-gradient(135deg, #3D1C6E 0%, #29124E 100%)',
    borderColor: 'rgba(168, 85, 247, 0.5)',
    lipColor: '#1A0A33',
    ringStroke: '#C084FC',
    badgeBg: '#9333EA',
    badgeBorder: '#29124E',
    avatarGlow: 'linear-gradient(180deg, rgba(168,85,247,0.35), rgba(29,12,56,0.9))',
    statusDot: '#22D3EE',
    statusText: '#E9D5FF',
    pillBg: 'rgba(27, 11, 54, 0.65)',
    pillBorder: 'rgba(192, 132, 252, 0.18)',
  },
  blue: {
    cardBg: 'linear-gradient(135deg, #163370 0%, #0E224D 100%)',
    borderColor: 'rgba(59, 130, 246, 0.55)',
    lipColor: '#081330',
    ringStroke: '#60A5FA',
    badgeBg: '#2563EB',
    badgeBorder: '#0E224D',
    avatarGlow: 'linear-gradient(180deg, rgba(59,130,246,0.35), rgba(8,19,48,0.9))',
    statusDot: '#38BDF8',
    statusText: '#BAE6FD',
    pillBg: 'rgba(9, 21, 54, 0.65)',
    pillBorder: 'rgba(96, 165, 250, 0.2)',
  },
  cyan: {
    cardBg: 'linear-gradient(135deg, #0D3D56 0%, #08293B 100%)',
    borderColor: 'rgba(34, 211, 238, 0.5)',
    lipColor: '#041824',
    ringStroke: '#22D3EE',
    badgeBg: '#0891B2',
    badgeBorder: '#08293B',
    avatarGlow: 'linear-gradient(180deg, rgba(34,211,238,0.32), rgba(4,24,36,0.9))',
    statusDot: '#22D3EE',
    statusText: '#A5F3FC',
    pillBg: 'rgba(5, 27, 40, 0.68)',
    pillBorder: 'rgba(34, 211, 238, 0.2)',
  },
  amber: {
    cardBg: 'linear-gradient(135deg, #4D3310 0%, #332109 100%)',
    borderColor: 'rgba(245, 158, 11, 0.5)',
    lipColor: '#1E1305',
    ringStroke: '#FBBF24',
    badgeBg: '#D97706',
    badgeBorder: '#332109',
    avatarGlow: 'linear-gradient(180deg, rgba(245,158,11,0.32), rgba(30,19,5,0.9))',
    statusDot: '#FACC15',
    statusText: '#FDE68A',
    pillBg: 'rgba(33, 21, 6, 0.68)',
    pillBorder: 'rgba(251, 191, 36, 0.2)',
  },
};

function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split('')
      .map((c) => c + c)
      .join('')}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned}`;
  }
  return '#3B82F6';
}

function parseRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16),
    parseInt(norm.slice(2, 4), 16),
    parseInt(norm.slice(4, 6), 16),
  ];
}

function mixHex(hexA: string, hexB: string, ratioA: number): string {
  const [r1, g1, b1] = parseRgb(hexA);
  const [r2, g2, b2] = parseRgb(hexB);
  const r = Math.round(r1 * ratioA + r2 * (1 - ratioA));
  const g = Math.round(g1 * ratioA + g2 * (1 - ratioA));
  const b = Math.round(b1 * ratioA + b2 * (1 - ratioA));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function buildCustomCardTheme(rawHex = '#3B82F6'): CardThemeStyles {
  const base = normalizeHex(rawHex);
  const topColor = mixHex(base, '#0A122B', 0.36);
  const bottomColor = mixHex(base, '#070C1F', 0.24);
  const lipColor = mixHex(base, '#040714', 0.14);
  const ringStroke = mixHex(base, '#FFFFFF', 0.72);
  const badgeBg = mixHex(base, '#000000', 0.86);
  const statusText = mixHex(base, '#FFFFFF', 0.45);
  const pillBase = mixHex(base, '#050919', 0.2);

  return {
    cardBg: `linear-gradient(135deg, ${topColor} 0%, ${bottomColor} 100%)`,
    borderColor: hexToRgba(ringStroke, 0.52),
    lipColor,
    ringStroke,
    badgeBg,
    badgeBorder: bottomColor,
    avatarGlow: `linear-gradient(180deg, ${hexToRgba(base, 0.35)}, ${hexToRgba(lipColor, 0.9)})`,
    statusDot: ringStroke,
    statusText,
    pillBg: hexToRgba(pillBase, 0.72),
    pillBorder: hexToRgba(ringStroke, 0.22),
  };
}

export function getCardTheme(accent: AccentTone, customColor?: string): CardThemeStyles {
  if (accent === 'custom') {
    return buildCustomCardTheme(customColor);
  }
  return PRESET_THEMES[accent] ?? PRESET_THEMES.indigo;
}
