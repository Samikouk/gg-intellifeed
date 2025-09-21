
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { Feed, Article, Theme, SortOrder, ModalState } from './types';
import { DEFAULT_FEEDS } from './constants';
import { useLocalStorage } from './hooks/useLocalStorage';
import { parseRssFeed } from './services/rssParser';
import { summarizeArticleContent } from './services/geminiService';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import FeedList from './components/FeedList';
import AddFeedModal from './components/AddFeedModal';
import SummaryModal from './components/SummaryModal';
import EditFeedModal from './components/EditFeedModal';

const App: React.FC = () => {
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'dark');
  const [feeds, setFeeds] = useLocalStorage<Feed[]>('feeds', DEFAULT_FEEDS);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [modal, setModal] = useState<ModalState>({ type: null });

  const [activeFilters, setActiveFilters] = useState<{ category: string; industry: string }>({ category: 'all', industry: 'all' });
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const fetchAllFeeds = useCallback(async () => {
    setIsLoading(true);
    try {
      const allArticlesPromises = feeds.map(feed => parseRssFeed(feed));
      const results = await Promise.allSettled(allArticlesPromises);
      const successfulArticles = results
        .filter(result => result.status === 'fulfilled')
        .flatMap(result => (result as PromiseFulfilledResult<Article[]>).value);
      
      setArticles(successfulArticles);
    } catch (error) {
      console.error("Error fetching feeds:", error);
    } finally {
      setIsLoading(false);
    }
  }, [feeds]);

  useEffect(() => {
    fetchAllFeeds();
  }, [fetchAllFeeds]);

  const filteredAndSortedArticles = useMemo(() => {
    return articles
      .filter(article => {
        const categoryMatch = activeFilters.category === 'all' || article.feedCategory === activeFilters.category;
        const industryMatch = activeFilters.industry === 'all' || article.feedIndustry === activeFilters.industry;
        return categoryMatch && industryMatch;
      })
      .sort((a, b) => {
        const dateA = new Date(a.publishedDate).getTime();
        const dateB = new Date(b.publishedDate).getTime();
        return sortOrder === 'desc' ? dateB - dateA : dateA - b;
      });
  }, [articles, activeFilters, sortOrder]);
  
  const handleAddFeed = (newFeed: Feed) => {
    setFeeds(prevFeeds => [...prevFeeds, newFeed]);
    setModal({ type: null });
  };

  const handleDeleteFeed = (feedId: string) => {
    setFeeds(prevFeeds => prevFeeds.filter(feed => feed.id !== feedId));
  };
  
  const handleUpdateFeed = (updatedFeed: Feed) => {
    setFeeds(prevFeeds => 
        prevFeeds.map(feed => feed.id === updatedFeed.id ? updatedFeed : feed)
    );
    setModal({ type: null });
  };

  const handleSummarize = async (article: Article) => {
    setModal({ type: 'summary', data: { article, summary: '', isLoading: true } });
    try {
      const summary = await summarizeArticleContent(article.title, article.snippet);
      setModal({ type: 'summary', data: { article, summary, isLoading: false } });
    } catch (error) {
      console.error("Summarization failed:", error);
      const errorMessage = error instanceof Error ? error.message : "Could not generate summary.";
      setModal({ type: 'summary', data: { article, summary: `Error: ${errorMessage}`, isLoading: false } });
    }
  };

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 transition-colors duration-300">
      <Header onAddFeedClick={() => setModal({ type: 'addFeed' })} onToggleTheme={toggleTheme} currentTheme={theme} />
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 px-4 pt-24">
        <aside className="lg:col-span-3">
          <Sidebar 
            feeds={feeds}
            articles={articles}
            onDeleteFeed={handleDeleteFeed}
            onEditFeed={(feed) => setModal({ type: 'editFeed', data: feed })}
            activeFilters={activeFilters}
            setActiveFilters={setActiveFilters}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
          />
        </aside>
        <main className="lg:col-span-9">
          <FeedList 
            articles={filteredAndSortedArticles} 
            isLoading={isLoading} 
            onSummarize={handleSummarize}
          />
        </main>
      </div>

      {/* FIX: Refactored modal rendering to use a switch statement within an IIFE.
          This ensures correct type narrowing for the `modal` state object, resolving
          TypeScript errors when accessing `modal.data` for specific modal types. */}
      {(() => {
        switch (modal.type) {
          case 'addFeed':
            return (
              <AddFeedModal
                onClose={() => setModal({ type: null })}
                onAddFeed={handleAddFeed}
                existingFeedUrls={feeds.map(f => f.url)}
              />
            );
          case 'summary':
            return (
              <SummaryModal
                onClose={() => setModal({ type: null })}
                data={modal.data}
              />
            );
          case 'editFeed':
            return (
              <EditFeedModal
                feed={modal.data}
                onClose={() => setModal({ type: null })}
                onSave={handleUpdateFeed}
              />
            );
          default:
            return null;
        }
      })()}
    </div>
  );
};

export default App;
