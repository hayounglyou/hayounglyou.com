import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');

function loadData<T>(filename: string): T {
  const raw = fs.readFileSync(path.join(DATA_DIR, filename), 'utf8');
  return yaml.load(raw) as T;
}

export type SectionTheme = 'bright' | 'black' | 'dark' | 'dark-bold' | 'white';

export interface SiteData {
  title: string;
  description: string;
  url: string;
  logo: {
    src: string;
    alt: string;
  };
  nav: Array<{
    label: string;
    href: string;
    matchPrefix?: string;
  }>;
  home: {
    backgroundImage: string;
    backgroundPosition?: string;
    overlayOpacity?: number;
    announcement: string;
    upcomingHeading: string;
    pastHeading: string;
  };
  footer: {
    backgroundImage: string;
    backgroundPosition?: string;
    overlayOpacity?: number;
    socials: Array<{
      label: string;
      icon: 'instagram' | 'bandcamp' | 'youtube' | 'spotify' | 'apple' | 'facebook' | 'email';
      url: string;
    }>;
  };
}

export interface ShowItem {
  lines: string[];
}

export interface ShowsData {
  upcoming: ShowItem[];
  past: ShowItem[];
}

export interface AlbumItem {
  slug: string;
  title: string;
  displayTitle: string;
  metaDescription?: string;
  cover: string;
  coverPosition?: string;
  theme: SectionTheme;
  layout: 'two-column' | 'hero-dark';
  backgroundImage?: string;
  backgroundPosition?: string;
  overlayOpacity?: number;
  listenLine?: string;
  personnel?: string[];
  linerNotesHeading?: string;
  linerNotes?: string[];
  linerNotesSignature?: string[];
  credits?: string[];
  bandcampEmbed?: {
    src: string;
    width?: string;
    height: number;
    title: string;
  };
  orcdEmbed?: {
    src: string;
    fallbackUrl: string;
    fallbackLabel: string;
    width?: number;
    height?: number;
  };
}

export interface AlbumsData {
  pageTitle: string;
  metaDescription: string;
  items: AlbumItem[];
}

export interface RecordingItem {
  slug: string;
  title: string;
  displayTitle: string;
  largeTitle?: boolean;
  cover: string;
  coverPosition?: string;
  quote?: string;
  note?: string;
  listenLine: string;
  bandcampEmbed?: {
    src: string;
    height: number;
    title: string;
  };
  creditsStyle?: 'blockquote' | 'plain';
  credits: string[];
}

export interface RecordingsData {
  pageTitle: string;
  metaDescription: string;
  items: RecordingItem[];
}

export interface VideoSection {
  theme?: 'black' | 'dark';
  heading?: string;
  subtitle?: string;
  videos: Array<string | { id: string; title?: string }>;
}

export interface VideosData {
  pageTitle: string;
  metaDescription: string;
  intro: string;
  sections: VideoSection[];
}

export interface PressBlock {
  type: 'h2' | 'h3' | 'h4' | 'p' | 'spacer' | 'divider';
  text?: string;
  underlineAccent?: boolean;
}

export interface PressItem {
  id: string;
  theme?: 'dark' | 'black';
  blocks: PressBlock[];
  image?: {
    src: string;
    alt: string;
    wide?: boolean;
  };
}

export interface PressData {
  pageTitle: string;
  metaDescription: string;
  items: PressItem[];
}

export const getSiteData = () => loadData<SiteData>('site.yaml');
export const getShowsData = () => loadData<ShowsData>('shows.yaml');
export const getAlbumsData = () => loadData<AlbumsData>('albums.yaml');
export const getRecordingsData = () => loadData<RecordingsData>('recordings.yaml');
export const getVideosData = () => loadData<VideosData>('videos.yaml');
export const getPressData = () => loadData<PressData>('press.yaml');

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders safe inline Markdown-lite inside YAML strings:
 * - [label](url) -> <a href="url" target="_blank" rel="noopener noreferrer">label</a>
 * - **bold** -> <strong>bold</strong>
 * - *italic* -> <em>italic</em>
 */
export function renderInline(input: string): string {
  // 1. Extract links first so URLs aren't mangled by * or _ parsing
  const tokens: string[] = [];
  let text = input.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)/g, (_, label, url) => {
    const isExternal = /^https?:\/\//.test(url);
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    const inner = formatEmphasis(escapeHtml(label));
    const idx = tokens.length;
    tokens.push(`<a href="${escapeHtml(url)}"${attrs}>${inner}</a>`);
    return `\u0000LINK${idx}\u0000`;
  });

  text = formatEmphasis(escapeHtml(text));

  return text.replace(/\u0000LINK(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] ?? '');
}

function formatEmphasis(escaped: string): string {
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}
