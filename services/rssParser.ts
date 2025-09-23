import type { Article, Feed } from '../types';
import { CORS_PROXY_URL } from '../constants';

const getElementText = (element: Element, tagName: string): string => {
  // getElementsByTagName is more reliable for XML with namespaces
  const nodes = element.getElementsByTagName(tagName);
  return nodes[0]?.textContent?.trim() || '';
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
  const errorNode = xml.querySelector('parsererror'); // querySelector is fine here as it's not a namespaced element
  if (errorNode) {
    console.error('Error parsing XML for feed:', feed.url, errorNode);
    return [];
  }
  
  // Atom feeds use <entry>, RSS feeds use <item>. getElementsByTagName handles namespaces better.
  let items = Array.from(xml.getElementsByTagName('entry'));
  if (items.length === 0) {
    items = Array.from(xml.getElementsByTagName('item'));
  }

  return items.map(item => {
    const title = getElementText(item, 'title');
    
    let link = '';
    
    // Atom: link is in href attribute of <link> tag.
    // Prefer rel="alternate", then no rel, then first available.
    const linkNodes = Array.from(item.getElementsByTagName('link'));
    const alternateLink = linkNodes.find(node => node.getAttribute('rel') === 'alternate');
    const genericLink = linkNodes.find(node => !node.hasAttribute('rel'));
    if (alternateLink) {
      link = alternateLink.getAttribute('href') || '';
    } else if (genericLink) {
      link = genericLink.getAttribute('href') || '';
    } else if (linkNodes.length > 0) {
      link = linkNodes[0].getAttribute('href') || '';
    }

    // RSS: link is text content of <link> or <guid isPermaLink="true">
    if (!link) {
      const guidNode = item.getElementsByTagName('guid')[0];
      if (guidNode && guidNode.getAttribute('isPermaLink') !== 'false') {
        link = guidNode.textContent || '';
      }
    }
    if (!link) {
      link = getElementText(item, 'link');
    }
     if (!link) {
      // Handles <feedburner:origLink>
      const feedburnerLink = item.getElementsByTagName('feedburner:origLink')[0];
      if (feedburnerLink) {
        link = feedburnerLink.textContent || '';
      }
    }

    // ID: Atom <id>, RSS <guid>, fallback to link
    const id = getElementText(item, 'id') || getElementText(item, 'guid') || link;

    const description = 
      getElementText(item, 'content:encoded') || // For RSS feeds with full content
      getElementText(item, 'content') ||         // For Atom feeds
      getElementText(item, 'summary') ||          // For Atom feeds
      getElementText(item, 'description');      // For RSS feeds

    const pubDate = 
      getElementText(item, 'updated') ||   // Atom
      getElementText(item, 'published') || // Atom
      getElementText(item, 'pubDate') ||   // RSS
      new Date().toISOString();
    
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
    
    const getTitle = (element: Element | undefined): string => {
        if (!element) return '';
        const titleNode = Array.from(element.children).find(child => child.tagName.toLowerCase() === 'title');
        return titleNode?.textContent || '';
    }

    const channel = xml.getElementsByTagName('channel')[0];
    if (channel) {
        const title = getTitle(channel);
        if (title) return title;
    }

    const feedRoot = xml.getElementsByTagName('feed')[0];
    if (feedRoot) {
        const title = getTitle(feedRoot);
        if (title) return title;
    }

    // Fallback for feeds that might not have a channel/feed wrapper with a title
    return xml.querySelector('title')?.textContent || 'Untitled Feed';
}