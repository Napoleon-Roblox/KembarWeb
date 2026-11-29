export type IconKey =
  | 'discord'
  | 'whatsapp'
  | 'youtube'
  | 'tiktok'
  | 'instagram'
  | 'telegram'
  | 'twitter'
  | 'github'
  | 'store'
  | 'globe'
  | 'mail'
  | 'gamepad';

export type AccentTone =
  | 'indigo'
  | 'emerald'
  | 'rose'
  | 'violet'
  | 'blue'
  | 'cyan'
  | 'amber'
  | 'custom';

export interface ProfileConfig {
  logoSrc: string;
  badgeText: string;
  displayName: string;
  username: string;
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
  verified: boolean;
}

export interface LinkItem {
  id: string;
  title: string;
  statusText: string;
  metaText?: string;
  discordInviteCode?: string;
  url: string;
  icon: IconKey;
  accent: AccentTone;
  customColor?: string;
}

export interface SiteConfig {
  profile: ProfileConfig;
  links: LinkItem[];
  copyright: string;
}
