export const SITE_ORIGIN = 'https://theme.yomilab.app';
export const SUPPORT_EMAIL = 'hello@yomilab.app';

export const OBSIDIAN_STORE_URL = 'https://community.obsidian.md/themes/yomi-reading';
export const OBSIDIAN_REPO_URL = 'https://github.com/yomilab/yomi-theme-obsidian';
export const THEME_REPO_URL = 'https://github.com/yomilab/yomi-theme';
export const YOMILAB_GITHUB_URL = 'https://github.com/yomilab';
export const READER_URL = 'https://reader.yomilab.app/';
export const HIGHLIGHTS_URL = 'https://highlights.yomilab.app/';

export const OG_IMAGE_PATH = '/images/og/yomi-theme-og.png';
export const OG_IMAGE_ALT =
  'Yomi Theme — Yomi Reading for Obsidian showing a frosted macOS sidebar and a centered narrow reading layout in pure black dark mode';

export interface PageMeta {
  title: string;
  description: string;
  canonicalPath: string;
}

export const META = {
  home: {
    title: 'Yomi Theme — Quiet Reading Themes for Obsidian & Beyond',
    description:
      'Open-source, reading-first themes by Yomi Lab. Start with Yomi Reading for Obsidian — pure black and white monochrome with a frosted macOS sidebar and narrow centered reading layout.',
    canonicalPath: '/',
  },
  obsidian: {
    title: 'Yomi Reading — Minimal Black & White Obsidian Theme',
    description:
      'Install Yomi Reading, a free open-source Obsidian reading theme with pure white and black canvases, frosted macOS sidebar vibrancy, a narrow centered column, and calm bilingual typography.',
    canonicalPath: '/obsidian/',
  },
  notFound: {
    title: 'Page not found — Yomi Theme',
    description: 'The requested page could not be found on Yomi Theme.',
    canonicalPath: '/404.html',
  },
} as const satisfies Record<string, PageMeta>;

export type PageKey = keyof typeof META;

export const HOME_PILLARS = [
  {
    title: 'Narrow, centered column',
    detail: 'Holds essays, clipped articles, and notes in a comfortable reading measure surrounded by calm open margins.',
  },
  {
    title: 'Frosted sidebar, solid page',
    detail: 'Pairs native macOS translucent sidebar vibrancy and a compact file tree with a completely solid reading sheet.',
  },
  {
    title: 'Effortless bilingual typography',
    detail: 'Tuned for English and Chinese long-form prose, with quiet dotted link underlines that stay out of the way.',
  },
  {
    title: 'Pure monochrome & soft highlights',
    detail: 'Pure white paper and true black dark mode with no competing accents, plus five gentle book-highlight washes.',
  },
] as const;

export const OBSIDIAN_PALETTE = [
  {
    role: 'Reading canvas',
    description: 'Pure white paper in Light mode and true black in Dark mode — zero tinted haze behind your text.',
  },
  {
    role: 'Ink & dividers',
    description: 'High-contrast monochrome text paired with soft neutral grays for metadata, quotes, and subtle hairlines.',
  },
  {
    role: 'Sidebar & selection',
    description: 'Native frosted-glass translucency on sidebars (with a solid monochrome option) and your native Obsidian accent color for selected text.',
  },
  {
    role: 'Five book highlights',
    description: 'Gentle yellow, blue, pink, orange, and green washes aligned with book-reading highlights, plus underline and monochrome styles.',
  },
] as const;

export const OBSIDIAN_INSTALL_STEPS = [
  'Open <strong>Settings → Appearance → Themes → Manage</strong> inside Obsidian.',
  'Search for <strong>Yomi Reading</strong> and select <strong>Install and use</strong>.',
  '<em>(Optional)</em> Turn on <strong>Appearance → Translucent window</strong> on macOS to enable the frosted glass sidebar.',
  '<em>(Optional)</em> Install the <strong>Style Settings</strong> community plugin to adjust column width, line spacing, typography, sidebar surface, link style, and highlights.',
] as const;

export const OBSIDIAN_FAQ = [
  {
    question: 'Is Yomi Reading free to use?',
    answer:
      'Yes. Yomi Reading is completely free and open source under the MIT license, available directly from the Obsidian Community Themes directory and on GitHub.',
  },
  {
    question: 'How do I get the frosted translucent sidebar effect?',
    answer:
      'On macOS, enable Translucent window in Obsidian Appearance settings. Yomi Reading keeps the left sidebar frosted over your desktop wallpaper while keeping the main reading sheet completely solid white or black.',
  },
  {
    question: 'Does Yomi Reading support both Light and Dark mode?',
    answer:
      'Yes. Light mode uses a pure white reading sheet and Dark mode uses a true black canvas. Both modes share the same narrow centered layout, quiet dotted link underlines, and five soft book-highlight washes.',
  },
  {
    question: 'Can I customize width, fonts, and highlight colors?',
    answer:
      'Yes. Install the Style Settings community plugin to switch column width, line spacing, sans or book-serif typography, solid or frosted sidebar surfaces, selection color, and highlight styles.',
  },
  {
    question: 'How does Yomi Reading fit with Yomi Reader and Yomi Highlights?',
    answer:
      'Yomi Reader syncs saved RSS articles to a local Markdown folder, and Yomi Highlights exports Apple Books, Kindle, Google Play Books, and PDF passages to Markdown. Opening those notes in Obsidian with Yomi Reading gives your entire reading workflow one calm home.',
  },
] as const;

export const YOMI_LAB_APPS = [
  {
    name: 'Yomi Reader',
    href: READER_URL,
    host: 'reader.yomilab.app',
    tagline: 'A fast, local-only RSS reader built to stay open for months.',
    description:
      'Group feeds into Stations, read clean extracted articles, sync saved posts straight to your Obsidian Markdown folder, and connect local AI assistants via MCP.',
  },
  {
    name: 'Yomi Highlights',
    href: HIGHLIGHTS_URL,
    host: 'highlights.yomilab.app',
    tagline: 'All your book and PDF highlights in one private Mac library.',
    description:
      'Local-only with no account or analytics. Import passages from Apple Books, Kindle, Google Play Books, and PDFs, search everything in one place, and export clean Markdown.',
  },
] as const;
