export interface StoredNotice {
  id: string;
  date: string;
  title: string;
  category?: string;
  summary?: string;
  url?: string;
}

export interface StoredGalleryItem {
  id: string;
  date: string;
  title: string;
  category?: string;
  caption?: string;
  image: string;
}

const NOTICES_KEY = 'plc_notices_v1';
const GALLERY_KEY = 'plc_gallery_v1';
const AUTH_SESSION_KEY = 'plc_admin_session_v1';
const ADMIN_CREDS_KEY = 'plc_admin_creds_v1';

// Default local demo credentials (no database/backend used).
const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'parivartan@2026';

export function getAdminUsername(): string {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { user?: string };
      if (parsed.user) return parsed.user;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_USER;
}

export function verifyAdminCredentials(user: string, pass: string): boolean {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { user?: string; pass?: string };
      return (
        user.trim() === (parsed.user || DEFAULT_USER) &&
        pass === (parsed.pass || DEFAULT_PASS)
      );
    }
  } catch {
    // ignore storage errors
  }
  return user.trim() === DEFAULT_USER && pass === DEFAULT_PASS;
}

export function updateAdminPassword(newPassword: string): void {
  const user = getAdminUsername();
  localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify({ user, pass: newPassword }));
}

export function isAdminLoggedIn(): boolean {
  try {
    return sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminLoggedIn(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(AUTH_SESSION_KEY, '1');
    else sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadStoredNotices(): StoredNotice[] {
  try {
    const raw = localStorage.getItem(NOTICES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredNotices(items: StoredNotice[]): void {
  localStorage.setItem(NOTICES_KEY, JSON.stringify(items));
}

export function loadStoredGallery(): StoredGalleryItem[] {
  try {
    const raw = localStorage.getItem(GALLERY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredGallery(items: StoredGalleryItem[]): void {
  localStorage.setItem(GALLERY_KEY, JSON.stringify(items));
}

export function mergeById<T extends { id: string; date?: string }>(
  seedItems: T[],
  storedItems: T[]
): T[] {
  const map = new Map<string, T>();
  seedItems.forEach((item) => map.set(item.id, item));
  storedItems.forEach((item) => map.set(item.id, item));
  return Array.from(map.values()).sort((a, b) =>
    (b.date || '').localeCompare(a.date || '')
  );
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function compressImageToDataUrl(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
