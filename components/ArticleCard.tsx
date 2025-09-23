
import React from 'react';
import type { Article } from '../types';
import { SparklesIcon, BookmarkIcon, SolidBookmarkIcon } from './icons/Icons';

interface ArticleCardProps {
  article: Article;
  onSummarize: (article: Article) => void;
  isBookmarked: boolean;
  onToggleBookmark: (articleId: string) => void;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article, onSummarize, isBookmarked, onToggleBookmark }) => {
  const timeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };
  
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow transition-transform duration-300 hover:scale-[1.02] hover:shadow-lg">
      <div className="flex justify-between items-start mb-2">
        <a href={article.link} target="_blank" rel="noopener noreferrer" className="pr-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{article.title}</h2>
        </a>
        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{article.feedTitle}</span>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{article.snippet}</p>
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400 dark:text-slate-500">{timeAgo(article.publishedDate)}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleBookmark(article.id)}
            className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            {isBookmarked ? <SolidBookmarkIcon className="h-5 w-5 text-primary-500" /> : <BookmarkIcon className="h-5 w-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" />}
          </button>
          <button
            onClick={() => onSummarize(article)}
            className="flex items-center gap-2 px-3 py-1.5 bg-primary-500/10 text-primary-600 dark:text-primary-300 text-sm font-semibold rounded-full hover:bg-primary-500/20 transition-colors"
          >
            <SparklesIcon className="h-4 w-4" />
            AI Summary
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleCard;
