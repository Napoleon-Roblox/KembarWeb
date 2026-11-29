import type { SiteConfig } from '../types/links';

export const DEFAULT_LOGO_SRC = '/napoleon-logo.png';

export const siteConfig: SiteConfig = {
  profile: {
    logoSrc: DEFAULT_LOGO_SRC,
    badgeText: 'OFFICIAL HUB',
    displayName: 'Kembar Community',
    username: '@kembarcommunity',
    headlinePrefix: 'Semua Link Kami',
    headlineHighlight: 'Ada Di Sini.',
    subtitle: 'Komunitas, chat admin, dan media sosial resmi dalam satu tempat.',
    verified: true,
  },

  links: [
    {
      id: 'discord',
      title: 'Discord',
      statusText: 'Online',
      metaText: 'Gabung komunitas',
      discordInviteCode: '27XaxAUu9k',
      url: 'https://discord.gg/27XaxAUu9k',
      icon: 'discord',
      accent: 'indigo',
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      statusText: 'Fast respon',
      url: 'https://wa.me/6280000000000',
      icon: 'whatsapp',
      accent: 'emerald',
    },
    {
      id: 'youtube',
      title: 'YouTube',
      statusText: 'Video baru',
      url: 'https://youtube.com',
      icon: 'youtube',
      accent: 'rose',
    },
    {
      id: 'tiktok',
      title: 'TikTok',
      statusText: 'Update harian',
      url: 'https://tiktok.com',
      icon: 'tiktok',
      accent: 'violet',
    },
  ],

  copyright: '© 2026 Kembar Community · All rights reserved',
};
