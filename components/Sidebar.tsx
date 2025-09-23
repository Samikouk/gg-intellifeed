import React, { useMemo, useRef } from 'react';
import type { Feed, Article, SortOrder } from '../types';
import { TrashIcon, ChevronDownIcon, PencilIcon, StarIcon, SolidStarIcon, ArrowDownTrayIcon, ArrowUpTrayIcon } from './icons/Icons';

interface SidebarProps {
  feeds: Feed[];
  articles: Article[];
  onDeleteFeed: (feedId: string) => void;
  onEditFeed: (feed: Feed) => void;
  onToggleFavorite: (feedId: string) => void;
  onImportFeeds: (jsonContent: string) => void;
  onExportFeeds: () => void;
  activeFilters: { category: string; industry: string; feed: string; showBookmarkedOnly: boolean };
  setActiveFilters: React.Dispatch<React.SetStateAction<{ category: string; industry: string; feed: string; showBookmarkedOnly: boolean }>>;
  sortOrder: SortOrder;
  setSortOrder: React.Dispatch<React.SetStateAction<SortOrder>>;
  articleCounts: { [feedId: string]: number };
}

const Sidebar: React.FC<SidebarProps> = ({ 
    feeds, 
    onDeleteFeed, 
    onEditFeed, 
    onToggleFavorite, 
    onImportFeeds,
    onExportFeeds,
    activeFilters, 
    setActiveFilters, 
    sortOrder, 
    setSortOrder,
    articleCounts
}) => {
  
  const categories = useMemo(() => ['all', ...new Set(feeds.map(f => f.category))], [feeds]);
  const industries = useMemo(() => ['all', ...new Set(feeds.map(f => f.industry))], [feeds]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sortedFeeds = useMemo(() => {
    return [...feeds].sort((a, b) => {
        if (a.isFavorite && !b.isFavorite) return -1;
        if (!a.isFavorite && b.isFavorite) return 1;
        return a.title.localeCompare(b.title);
    });
  }, [feeds]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setActiveFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        onImportFeeds(content);
      }
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
    reader.onerror = () => {
      alert("Error reading file.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 sticky top-24">
      {/* Filters Section */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">Filters & Sorting</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Category</label>
            <div className="relative">
              <select 
                id="category"
                name="category"
                value={activeFilters.category}
                onChange={handleFilterChange}
                className="w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white dark:bg-slate-700 appearance-none"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
            </div>
          </div>
          <div>
            <label htmlFor="industry" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Industry</label>
            <div className="relative">
              <select 
                id="industry"
                name="industry"
                value={activeFilters.industry}
                onChange={handleFilterChange}
                className="w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white dark:bg-slate-700 appearance-none"
              >
                {industries.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
               <ChevronDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
            </div>
          </div>
          <div>
            <label htmlFor="feed" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Feed</label>
            <div className="relative">
              <select 
                id="feed"
                name="feed"
                value={activeFilters.feed}
                onChange={handleFilterChange}
                className="w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white dark:bg-slate-700 appearance-none"
              >
                <option value="all">All Feeds</option>
                {feeds.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
              </select>
               <ChevronDownIcon className="h-5 w-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Sort by Date</label>
            <div className="flex rounded-md shadow-sm">
                <button
                    onClick={() => setSortOrder('desc')}
                    className={`flex-1 px-4 py-2 text-sm rounded-l-md transition-colors ${sortOrder === 'desc' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600'}`}
                >Newest First</button>
                <button
                    onClick={() => setSortOrder('asc')}
                    className={`flex-1 px-4 py-2 text-sm rounded-r-md transition-colors ${sortOrder === 'asc' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600'}`}
                >Oldest First</button>
            </div>
          </div>
          <div className="pt-2">
            <label className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-300">
              <span>Show Bookmarked</span>
              <button
                onClick={() => setActiveFilters(prev => ({ ...prev, showBookmarkedOnly: !prev.showBookmarkedOnly }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 ${activeFilters.showBookmarkedOnly ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                role="switch"
                aria-checked={activeFilters.showBookmarkedOnly}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  activeFilters.showBookmarkedOnly ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </label>
          </div>
        </div>
      </div>
      
      {/* Feeds Section */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-2 border-b border-slate-200 dark:border-slate-700 pb-2">Your Feeds</h3>
        <ul className="space-y-1 max-h-60 overflow-y-auto pr-2">
          {sortedFeeds.map(feed => (
            <li key={feed.id} className="flex justify-between items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 group">
              <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                <button onClick={() => onToggleFavorite(feed.id)} className="text-slate-400 hover:text-yellow-400 shrink-0" aria-label={`Favorite ${feed.title}`}>
                    {feed.isFavorite ? <SolidStarIcon className="h-5 w-5 text-yellow-400" /> : <StarIcon className="h-5 w-5" />}
                </button>
                <span className="truncate" title={feed.title}>{feed.title}</span>
              </div>
              <div className="flex items-center shrink-0 space-x-2 pl-2">
                <span className="text-xs font-mono bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full px-2 py-0.5">
                  {articleCounts[feed.id] || 0}
                </span>
                <div className="flex items-center shrink-0 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => onEditFeed(feed)} className="text-slate-400 hover:text-primary-500" aria-label={`Edit ${feed.title}`}>
                      <PencilIcon className="h-4 w-4" />
                  </button>
                  <button onClick={() => onDeleteFeed(feed.id)} className="text-slate-400 hover:text-red-500" aria-label={`Delete ${feed.title}`}>
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Manage Feeds Section */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">Manage Feeds</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <input type="file" accept=".json" ref={fileInputRef} onChange={handleFileChange} className="hidden" aria-hidden="true" />
          <button 
            onClick={handleImportClick}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
          >
            <ArrowUpTrayIcon className="h-5 w-5"/> Import
          </button>
          <button 
            onClick={onExportFeeds}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
          >
            <ArrowDownTrayIcon className="h-5 w-5"/> Export
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;