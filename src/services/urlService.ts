import { ShortenedURL, ClickData, URLFormData } from '../types';

// Get current user ID from localStorage
const getCurrentUserId = (): string | null => {
  const user = localStorage.getItem('user');
  if (user) {
    try {
      return JSON.parse(user).id;
    } catch {
      return null;
    }
  }
  return null;
};

// Simulate backend service - in production this would connect to a real API
class URLService {
  private urls: Map<string, ShortenedURL> = new Map();
  
  constructor() {
    // Load user's URLs from localStorage on initialization
    this.loadUserUrls();
  }

  private loadUserUrls(): void {
    const userId = getCurrentUserId();
    if (!userId) return;
    
    const savedUrls = localStorage.getItem(`urls_${userId}`);
    if (savedUrls) {
      try {
        const urlsArray = JSON.parse(savedUrls);
        urlsArray.forEach((url: any) => {
          this.urls.set(url.shortCode, {
            ...url,
            createdAt: new Date(url.createdAt),
            expiresAt: new Date(url.expiresAt),
            clicks: url.clicks.map((click: any) => ({
              ...click,
              timestamp: new Date(click.timestamp)
            }))
          });
        });
      } catch (error) {
        console.error('Error loading user URLs:', error);
      }
    }
  }

  private saveUserUrls(): void {
    const userId = getCurrentUserId();
    if (!userId) return;
    
    const userUrls = Array.from(this.urls.values());
    localStorage.setItem(`urls_${userId}`, JSON.stringify(userUrls));
  }

  generateShortCode(): string {
    return Math.random().toString(36).substring(2, 8);
  }

  validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  shortenUrl(data: URLFormData): ShortenedURL {
    const userId = getCurrentUserId();
    if (!userId) {
      throw new Error('User must be authenticated');
    }

    if (!this.validateUrl(data.originalUrl)) {
      throw new Error('Invalid URL format');
    }

    const shortCode = data.customShortcode || this.generateShortCode();
    
    if (this.urls.has(shortCode)) {
      throw new Error('Shortcode already exists');
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + (data.validityMinutes || 30) * 60 * 1000);

    const shortenedUrl: ShortenedURL = {
      id: crypto.randomUUID(),
      originalUrl: data.originalUrl,
      shortCode,
      createdAt: now,
      expiresAt,
      clickCount: 0,
      clicks: []
    };

    this.urls.set(shortCode, shortenedUrl);
    this.saveUserUrls();
    this.logAction('URL_SHORTENED', { shortCode, originalUrl: data.originalUrl });
    
    return shortenedUrl;
  }

  getUrlByShortCode(shortCode: string): ShortenedURL | null {
    const url = this.urls.get(shortCode);
    if (!url) return null;

    if (url.expiresAt < new Date()) {
      this.logAction('URL_EXPIRED', { shortCode });
      return null;
    }

    return url;
  }

  recordClick(shortCode: string, source: string = 'direct'): void {
    const url = this.urls.get(shortCode);
    if (!url) return;

    const clickData: ClickData = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      source,
      location: 'Unknown', // In production, this would use IP geolocation
      userAgent: navigator.userAgent
    };

    url.clicks.push(clickData);
    url.clickCount++;
    this.saveUserUrls();
    this.logAction('URL_CLICKED', { shortCode, clickCount: url.clickCount });
  }

  getAllUrls(): ShortenedURL[] {
    const userId = getCurrentUserId();
    if (!userId) return [];
    
    return Array.from(this.urls.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  clearUserData(): void {
    this.urls.clear();
    const userId = getCurrentUserId();
    if (userId) {
      localStorage.removeItem(`urls_${userId}`);
    }
  }

  private logAction(action: string, data: any): void {
    console.log(`[URL_SERVICE] ${action}:`, {
      timestamp: new Date().toISOString(),
      action,
      ...data
    });
  }
}

export const urlService = new URLService();