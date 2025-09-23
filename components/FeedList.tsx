
import React from 'react';
import type { Article } from '../types';
import ArticleCard from './ArticleCard';

interface FeedListProps {
  articles: Article[];
  isLoading: boolean;
  onSummarize: (article: Article) => void;
  bookmarkedArticleIds: string[];
  onToggleBookmark: (articleId: string) => void;
}

const SkeletonCard: React.FC = () => (
  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow animate-pulse">
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-4"></div>
    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-1"></div>
    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-1"></div>
    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6 mb-4"></div>
    <div className="flex justify-between items-center">
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
    </div>
  </div>
);

const FeedList: React.FC<FeedListProps> = ({ articles, isLoading, onSummarize, bookmarkedArticleIds, onToggleBookmark }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => <SkeletonCard key={index} />)}
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-lg shadow">
        <h2 className="text-xl font-semibold">No articles found.</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Try adding a new feed, adjusting your filters, or checking your bookmarks.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {articles.map(article => (
        <ArticleCard 
          key={article.id} 
          article={article} 
          onSummarize={onSummarize} 
          isBookmarked={bookmarkedArticleIds.includes(article.id)}
          onToggleBookmark={onToggleBookmark} 
        />
      ))}
    </div>
  );
};

export default FeedList;
