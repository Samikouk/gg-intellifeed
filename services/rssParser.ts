
import type { Article, Feed } from '../types';
import { CORS_PROXY_URL } from '../constants';

const getElementText = (element: Element, tagName: string): string => {
  const node = element.querySelector(tagName);
  return node?.textContent || '';
};

const cleanSnippet = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent?.trim().slice(0, 200) + '...' || '';
}

export const parseRssFeed = async (feed: Feed): Promise<Article[]> => {
  const url = `${CORS_PROXY_URL}${encodeURIComponent(feed.url)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch RSS feed: ${response.statusText}`);
  }
  const text = await response.text();
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, 'application/xml');
  const errorNode = xml.querySelector('parsererror');
  if (errorNode) {
    console.error('Error parsing XML for feed:', feed.url, errorNode);
    return [];
  }
  
  const items = Array.from(xml.querySelectorAll('item, entry'));

  return items.map(item => {
    const title = getElementText(item, 'title');
    const link = item.querySelector('link')?.getAttribute('href') || getElementText(item, 'link');
    const description = getElementText(item, 'description') || getElementText(item, 'summary') || getElementText(item, 'content');
    const pubDate = getElementText(item, 'pubDate') || getElementText(item, 'published') || new Date().toISOString();
    
    return {
      id: link || title,
      feedId: feed.id,
      feedTitle: feed.title,
      feedCategory: feed.category,
      feedIndustry: feed.industry,
      link: link,
      title: title,
      snippet: cleanSnippet(description),
      publishedDate: new Date(pubDate).toISOString(),
    };
  }).filter(article => article.title && article.link);
};

export const fetchFeedTitle = async (url: string): Promise<string> => {
    const proxyUrl = `${CORS_PROXY_URL}${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) throw new Error('Could not fetch feed');
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'application/xml');
    return xml.querySelector('channel > title')?.textContent || xml.querySelector('feed > title')?.textContent || 'Untitled Feed';
}
