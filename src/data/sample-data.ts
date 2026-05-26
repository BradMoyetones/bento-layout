// ─────────────────────────────────────────────────────────
// Sample Bento Items — Demo Dataset
// ─────────────────────────────────────────────────────────
//
// Desktop layout (8 micro-cols, 8 rows):
//   Row 0–1: [Instagram 2×2] [X/Twitter 2×2] [Bio 4×2        ]
//   Row 2–5: [Spotify 4×4          ] [Map 2×4  ] [GitHub 2×2  ]
//   Row 4–5: [        ↓            ] [    ↓    ] [YouTube 2×2 ]
//   Row 6–7: [Photo Banner 8×2 (full width)                   ]
//
// Mobile layout (4 micro-cols, 14 rows):
//   Row  0– 1: [Instagram 2×2] [X/Twitter 2×2]
//   Row  2– 3: [Bio 4×2 (full width)         ]
//   Row  4– 7: [Spotify 4×4 (full width)     ]
//   Row  8–11: [Map 2×4  ] [GitHub 2×2 ]
//   Row 10–11: [    ↓    ] [YouTube 2×2]
//   Row 12–13: [Photo Banner 4×2 (full width)]
// ─────────────────────────────────────────────────────────

import type { BentoItem } from '@/types';

export const sampleItems: BentoItem[] = [
  // ── Row 0: Social Links + Bio ──────────────────────────
  {
    data: {
      id: 'instagram-link',
      type: 'link',
      title: 'Instagram',
      href: 'https://instagram.com/its.bradn',
      icon: 'instagram',
      accent: '#E1306C',
      style: { mobile: '2x2', desktop: '2x2' },
    },
    position: {
      desktop: { x: 0, y: 0 },
      mobile: { x: 0, y: 0 },
    },
  },
  {
    data: {
      id: 'twitter-link',
      type: 'link',
      title: 'X / Twitter',
      href: 'https://x.com/its_bradn',
      icon: 'twitter',
      accent: '#ffffff',
      style: { mobile: '2x2', desktop: '2x2' },
    },
    position: {
      desktop: { x: 2, y: 0 },
      mobile: { x: 2, y: 0 },
    },
  },
  {
    data: {
      id: 'bio-text',
      type: 'text',
      title: 'Brad Nguyen',
      description:
        'Creative developer & designer crafting beautiful digital experiences. Based in Los Angeles.',
      style: { mobile: '4x2', desktop: '4x2' },
    },
    position: {
      desktop: { x: 4, y: 0 },
      mobile: { x: 0, y: 2 },
    },
  },

  // ── Row 2: Spotify + Map + GitHub/YouTube ──────────────
  {
    data: {
      id: 'spotify-embed',
      type: 'link',
      title: 'Spotify',
      href: 'https://open.spotify.com/user/bradnguyen',
      icon: 'spotify',
      accent: '#1DB954',
      style: { mobile: '4x4', desktop: '4x4' },
    },
    position: {
      desktop: { x: 0, y: 2 },
      mobile: { x: 0, y: 4 },
    },
  },
  {
    data: {
      id: 'map-location',
      type: 'link',
      title: 'Los Angeles, CA',
      description: 'Where I create from',
      href: 'https://maps.google.com/?q=Los+Angeles',
      icon: 'map',
      accent: '#4285F4',
      style: { mobile: '2x4', desktop: '2x4' },
    },
    position: {
      desktop: { x: 4, y: 2 },
      mobile: { x: 0, y: 8 },
    },
  },
  {
    data: {
      id: 'github-link',
      type: 'link',
      title: 'GitHub',
      href: 'https://github.com/bradnguyen',
      icon: 'github',
      accent: '#6e40c9',
      style: { mobile: '2x2', desktop: '2x2' },
    },
    position: {
      desktop: { x: 6, y: 2 },
      mobile: { x: 2, y: 8 },
    },
  },
  {
    data: {
      id: 'youtube-link',
      type: 'link',
      title: 'YouTube',
      href: 'https://youtube.com/@bradnguyen',
      icon: 'youtube',
      accent: '#FF0000',
      style: { mobile: '2x2', desktop: '2x2' },
    },
    position: {
      desktop: { x: 6, y: 4 },
      mobile: { x: 2, y: 10 },
    },
  },

  // ── Row 6: Full-width Photo Banner ─────────────────────
  {
    data: {
      id: 'photo-banner',
      type: 'link',
      title: 'Portfolio',
      href: 'https://bradn.dev',
      icon: 'globe',
      accent: '#f97316',
      style: { mobile: '4x2', desktop: '8x2' },
    },
    position: {
      desktop: { x: 0, y: 6 },
      mobile: { x: 0, y: 12 },
    },
  },
];
