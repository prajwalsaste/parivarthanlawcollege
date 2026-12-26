import siteData from '../data/site.json';
import noticesData from '../data/notices.json';
import mandalData from '../data/mandal.json';
import managementData from '../data/management.json';
import academicsData from '../data/academics.json';
import galleryData from '../data/gallery.json';

export interface PhoneEntry {
  display: string;
  href: string;
}

export interface NoticeItem {
  id: string;
  date: string;
  title: string;
  category?: string;
  summary?: string;
  url?: string;
}

export interface GalleryItem {
  id: string;
  date: string;
  title: string;
  category?: string;
  caption?: string;
  image: string;
}

export interface ManagementPortrait {
  src: string;
  objectPosition: string;
}

export interface ManagementMember {
  id: string;
  name: string;
  role: string;
  education?: string;
  image: string;
  imagePosition: string;
  subHeading?: string;
  paragraphs: string[];
  signOff?: string[];
}

export const MANAGEMENT_PORTRAITS_BY_ID: Record<string, ManagementPortrait> = {
  'suhas-sarwade': {
    src: '/photos/suhas.webp',
    objectPosition: '50% 14%',
  },
  'sanskar-sarwade': {
    src: '/photos/sanskar.webp',
    objectPosition: '50% 12%',
  },
  'seema-sarwade': {
    src: '/photos/seema.webp',
    objectPosition: '50% 12%',
  },
  'pravin-sarwade': {
    src: '/photos/pravin.webp',
    objectPosition: '50% 12%',
  },
  'sayali-sarwade': {
    src: '/photos/sayali.webp',
    objectPosition: '50% 14%',
  },
};

export function getMemberPortrait(member: ManagementMember): ManagementPortrait {
  const mapped = MANAGEMENT_PORTRAITS_BY_ID[member.id];
  if (mapped) {
    return {
      src: member.image || mapped.src,
      objectPosition: member.imagePosition || mapped.objectPosition,
    };
  }
  return {
    src: member.image,
    objectPosition: member.imagePosition || '50% 15%',
  };
}

export interface AcademicRow {
  class: string;
  semester: string;
  electiveOptions: string;
}

export interface AcademicProgramme {
  id: string;
  title: string;
  duration: string;
  heading: string;
  summary: string;
  caption: string;
  rows: AcademicRow[];
}

export const site = siteData;
export const mandal = mandalData;
export const management = managementData as {
  homeFounderExcerpt: {
    quote: string;
    author: string;
    role: string;
    targetHref: string;
  };
  members: ManagementMember[];
};
export const academics = academicsData as {
  sectionLabel: string;
  intro: string;
  programmes: AcademicProgramme[];
};

export function getNotices(): NoticeItem[] {
  const items = (noticesData as NoticeItem[]) ?? [];
  return [...items]
    .filter((item) => Boolean(item && item.title && item.date))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function hasNotices(): boolean {
  return getNotices().length > 0;
}

export function getGalleryItems(): GalleryItem[] {
  const items = (galleryData as GalleryItem[]) ?? [];
  return [...items]
    .filter((item) => Boolean(item && item.title && item.image))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export function formatNoticeDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
