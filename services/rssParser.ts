import type { Article, Feed } from '../types';
import { CORS_PROXY_URL } from '../constants';

const getElementText = (element: Element, tagName: string): string => {
  const node = element.querySelector(tagName);
  return node?.textContent || '';
};

const cleanSnippet = (html: string): string => {
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent?.trim().slice(0, 200) + '...' || '';
  } catch (e) {
    // If parsing fails, return a truncated version of the raw string
    return html.substring(0, 200) + '...';
  }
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
    
    // --- Overhauled Link & ID Extraction Logic ---
    let link = '';
    let id = '';

    // Strategy 1: Atom <link rel="alternate" href="...">
    const atomLinkNode = item.querySelector('link[rel="alternate"]');
    if (atomLinkNode) {
      link = atomLinkNode.getAttribute('href')?.trim() || '';
    }

    // Strategy 2: RSS <guid isPermaLink="true"> (or not explicitly 'false')
    if (!link) {
      const guidNode = item.querySelector('guid');
      if (guidNode && guidNode.getAttribute('isPermaLink') !== 'false') {
        link = guidNode.textContent?.trim() || '';
      }
    }
    
    // Strategy 3: Standard RSS <link> or a generic <link> in Atom
    if (!link) {
      const linkNode = item.querySelector('link');
      if (linkNode) {
        // Atom links are in href, RSS links are in textContent
        link = linkNode.getAttribute('href')?.trim() || linkNode.textContent?.trim() || '';
      }
    }
    
    // Strategy 4: Feedburner <feedburner:origLink>
    if (!link) {
      const feedburnerNode = item.querySelector('feedburner\\:origLink');
      if (feedburnerNode) {
        link = feedburnerNode.textContent?.trim() || '';
      }
    }

    // Determine ID
    // Priority: Atom <id>, then RSS <guid>, then fallback to the final link
    id = getElementText(item, 'id') || getElementText(item, 'guid') || link;

    const description = getElementText(item, 'description') || getElementText(item, 'summary') || getElementText(item, 'content\\:encoded') || getElementText(item, 'content');
    const pubDate = getElementText(item, 'pubDate') || getElementText(item, 'published') || getElementText(item, 'updated') || new Date().toISOString();
    
    return {
      id: id.trim(),
      feedId: feed.id,
      feedTitle: feed.title,
      feedCategory: feed.category,
      feedIndustry: feed.industry,
      link: link.trim(),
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