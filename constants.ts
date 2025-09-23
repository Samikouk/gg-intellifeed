import type { Feed } from './types';

export const CORS_PROXY_URL = 'https://api.allorigins.win/raw?url=';
export const GEMINI_MODEL = 'gemini-2.5-flash';

export const DEFAULT_FEEDS: Feed[] = [
  {
    id: '1',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml',
    title: 'NYT Technology',
    category: 'News',
    industry: 'Technology',
    isFavorite: true,
  },
  {
    id: '2',
    url: 'https://feeds.wired.com/wired/index',
    title: 'Wired',
    category: 'Magazine',
    industry: 'Technology',
    isFavorite: false,
  },
  {
    id: '3',
    url: 'https://techcrunch.com/feed/',
    title: 'TechCrunch',
    category: 'Blog',
    industry: 'Startups',
    isFavorite: false,
  }
];