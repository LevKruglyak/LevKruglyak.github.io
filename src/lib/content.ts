import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export interface LinkItem {
  label: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  tagline?: string;
  location: string;
  banner?: { image: string; alt: string };
  aboutPhoto?: { image: string; alt: string; caption?: string };
  homePhotos?: { image: string; caption?: string; alt: string }[];
  sidebarAbout: string;
  links: LinkItem[];
  blogroll: LinkItem[];
}

export interface Paper {
  title: string;
  authors: string;
  venue: string;
  summary: string;
  image?: string;
  alt?: string;
  links?: LinkItem[];
}

export interface PapersData {
  description?: string;
  items: Paper[];
}

export interface Project {
  title: string;
  date?: string;
  url?: string;
  stack: string;
  summary: string;
  image?: string;
  alt?: string;
  links?: LinkItem[];
}

export interface ProjectsData {
  description?: string;
  items: Project[];
}

export interface GalleryItem {
  image: string;
  title?: string;
  meta?: string;
  alt?: string;
}

export interface GallerySection {
  heading: string;
  tag: string;
  description?: string;
  previewCount?: number;
  items: GalleryItem[];
}

export interface GalleryData {
  intro?: string;
  sections: GallerySection[];
}

export interface CvEntry {
  title: string;
  code?: string;
  period?: string;
  subtitle?: string;
  tag?: string;
  bullets?: string[];
  links?: LinkItem[];
}

export interface CvSection {
  heading: string;
  compact?: boolean;
  entries: CvEntry[];
}

export interface CvData {
  pdf?: string;
  sections: CvSection[];
}

function readContentFile(filename: string): string {
  return fs.readFileSync(path.join(process.cwd(), 'content', filename), 'utf-8');
}

export function getSiteConfig(): SiteConfig {
  return yaml.load(readContentFile('site.yaml')) as SiteConfig;
}

export function getPapers(): PapersData {
  const raw = yaml.load(readContentFile('papers.yaml')) as Paper[] | PapersData;
  if (Array.isArray(raw)) return { items: raw };
  return { description: raw?.description, items: raw?.items || [] };
}

export function getProjects(): ProjectsData {
  const raw = yaml.load(readContentFile('projects.yaml')) as Project[] | ProjectsData;
  if (Array.isArray(raw)) return { items: raw };
  return { description: raw?.description, items: raw?.items || [] };
}

export function getGallery(): GalleryData {
  return yaml.load(readContentFile('gallery.yaml')) as GalleryData;
}

export function getImageDimensions(publicUrl: string): { width?: number; height?: number } {
  if (!publicUrl.startsWith('/')) return {};
  const fullPath = path.join(process.cwd(), 'public', publicUrl);
  if (!fs.existsSync(fullPath)) return {};
  const buf = fs.readFileSync(fullPath);
  // PNG: bytes 16..24 hold width, height (big-endian uint32)
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // JPEG: scan for SOF0..SOF2 markers
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      if (len < 2) break;
      i += 2 + len;
    }
  }
  return {};
}

export function getCV(): CvData {
  return yaml.load(readContentFile('cv.yaml')) as CvData;
}

export function renderInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
}
