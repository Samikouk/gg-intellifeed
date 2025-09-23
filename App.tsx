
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
  const [bookmarkedArticleIds, setBookmarkedArticleIds] = useLocalStorage<string[]>('bookmarked_articles', []);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [modal, setModal] = useState<ModalState>({ type: null });

  const [activeFilters, setActiveFilters] = useState<{ category: string; industry: string; feed: string; showBookmarkedOnly: boolean }>({ category: 'all', industry: 'all', feed: 'all', showBookmarkedOnly: false });
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [searchQuery, setSearchQuery] = useState('');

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
        const feedMatch = activeFilters.feed === 'all' || article.feedId === activeFilters.feed;
        const bookmarkMatch = !activeFilters.showBookmarkedOnly || bookmarkedArticleIds.includes(article.id);
        const searchMatch = searchQuery.trim() === '' || 
                              article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              article.snippet.toLowerCase().includes(searchQuery.toLowerCase());
        return categoryMatch && industryMatch && feedMatch && bookmarkMatch && searchMatch;
      })
      .sort((a, b) => {
        const dateA = new Date(a.publishedDate).getTime();
        const dateB = new Date(b.publishedDate).getTime();
        // FIX: Corrected a typo in the sorting logic. Previously used `b.getTime()`, which is incorrect.
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [articles, activeFilters, sortOrder, bookmarkedArticleIds, searchQuery]);
  
  const articleCounts = useMemo(() => {
    const counts: { [feedId: string]: number } = {};
    for (const article of articles) {
        counts[article.feedId] = (counts[article.feedId] || 0) + 1;
    }
    return counts;
  }, [articles]);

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

  const handleToggleFavorite = (feedId: string) => {
    setFeeds(prevFeeds => 
      prevFeeds.map(feed => 
        feed.id === feedId ? { ...feed, isFavorite: !feed.isFavorite } : feed
      )
    );
  };
  
  const handleExportFeeds = () => {
    if (feeds.length === 0) {
      alert("No feeds to export.");
      return;
    }
    const blob = new Blob([JSON.stringify(feeds, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `intellifeed_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFeeds = (jsonContent: string) => {
    try {
      const importedFeeds: Feed[] = JSON.parse(jsonContent);
      
      if (!Array.isArray(importedFeeds) || importedFeeds.some(f => typeof f.url !== 'string' || typeof f.title !== 'string')) {
        throw new Error("Invalid file format. Expected an array of feed objects.");
      }

      const existingUrls = new Set(feeds.map(f => f.url));
      const newFeeds = importedFeeds.filter(importedFeed => !existingUrls.has(importedFeed.url));
      
      if (newFeeds.length > 0) {
        const feedsToAdd = newFeeds.map(f => ({
          id: f.id || `${Date.now()}-${f.url}`,
          url: f.url,
          title: f.title,
          category: f.category || 'Uncategorized',
          industry: f.industry || 'General',
          isFavorite: f.isFavorite || false,
        }));
        setFeeds(prevFeeds => [...prevFeeds, ...feedsToAdd]);
        alert(`Successfully imported ${feedsToAdd.length} new feeds.`);
      } else {
        alert("No new feeds to import. All feeds in the file already exist.");
      }
    } catch (error) {
      console.error("Error importing feeds:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error.";
      alert(`Failed to import feeds. Please ensure the file is a valid JSON backup. Error: ${errorMessage}`);
    }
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

  const handleToggleBookmark = (articleId: string) => {
    setBookmarkedArticleIds(prevIds => {
      if (prevIds.includes(articleId)) {
        return prevIds.filter(id => id !== articleId);
      } else {
        return [...prevIds, articleId];
      }
    });
  };

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  // FIX: Replaced the if statement chain with a switch statement for modal rendering.
  // This is a more robust way to handle discriminated unions and ensures
  // TypeScript can correctly narrow the `modal` state's type, resolving
  // potential issues with accessing `modal.data`.
  const renderModal = () => {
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
  };

  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 transition-colors duration-300">
      <Header 
        onAddFeedClick={() => setModal({ type: 'addFeed' })} 
        onToggleTheme={toggleTheme} 
        currentTheme={theme}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 px-4 pt-24">
        <aside className="lg:col-span-3">
          <Sidebar 
            feeds={feeds}
            articles={articles}
            onDeleteFeed={handleDeleteFeed}
            onEditFeed={(feed) => setModal({ type: 'editFeed', data: feed })}
            onToggleFavorite={handleToggleFavorite}
            onImportFeeds={handleImportFeeds}
            onExportFeeds={handleExportFeeds}
            activeFilters={activeFilters}
            setActiveFilters={setActiveFilters}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            articleCounts={articleCounts}
          />
        </aside>
        <main className="lg:col-span-9">
          <FeedList 
            articles={filteredAndSortedArticles} 
            isLoading={isLoading} 
            onSummarize={handleSummarize}
            bookmarkedArticleIds={bookmarkedArticleIds}
            onToggleBookmark={handleToggleBookmark}
          />
        </main>
      </div>

      {renderModal()}
    </div>
  );
};

export default App;
