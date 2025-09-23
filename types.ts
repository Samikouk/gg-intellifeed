export type Theme = 'light' | 'dark';

export interface Feed {
  id: string;
  url: string;
  title: string;
  category: string;
  industry: string;
  isFavorite?: boolean;
}

export interface Article {
  id: string;
  feedId: string;
  feedTitle: string;
  feedCategory: string;
  feedIndustry: string;
  link: string;
  title: string;
  snippet: string;
  publishedDate: string;
}

export type SortOrder = 'asc' | 'desc';

export type ModalState = 
  | { type: null }
  | { type: 'addFeed' }
  | { type: 'editFeed', data: Feed }
  | { type: 'summary', data: { article: Article; summary: string; isLoading: boolean } };