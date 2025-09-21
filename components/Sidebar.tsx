import React, { useMemo } from 'react';
import type { Feed, Article, SortOrder } from '../types';
import { TrashIcon, ChevronDownIcon, PencilIcon } from './icons/Icons';

interface SidebarProps {
  feeds: Feed[];
  articles: Article[];
  onDeleteFeed: (feedId: string) => void;
  onEditFeed: (feed: Feed) => void;
  activeFilters: { category: string; industry: string };
  setActiveFilters: React.Dispatch<React.SetStateAction<{ category: string; industry: string }>>;
  sortOrder: SortOrder;
  setSortOrder: React.Dispatch<React.SetStateAction<SortOrder>>;
}

const Sidebar: React.FC<SidebarProps> = ({ feeds, articles, onDeleteFeed, onEditFeed, activeFilters, setActiveFilters, sortOrder, setSortOrder }) => {
  
  const categories = useMemo(() => ['all', ...new Set(feeds.map(f => f.category))], [feeds]);
  const industries = useMemo(() => ['all', ...new Set(feeds.map(f => f.industry))], [feeds]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setActiveFilters(prev => ({ ...prev, [name]: value }));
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
        </div>
      </div>
      
      {/* Feeds Section */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-2 border-b border-slate-200 dark:border-slate-700 pb-2">Your Feeds</h3>
        <ul className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {feeds.map(feed => (
            <li key={feed.id} className="flex justify-between items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 group">
              <span className="truncate" title={feed.title}>{feed.title}</span>
              <div className="flex items-center shrink-0 space-x-2 pl-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEditFeed(feed)} className="text-slate-400 hover:text-primary-500" aria-label={`Edit ${feed.title}`}>
                    <PencilIcon className="h-4 w-4" />
                </button>
                <button onClick={() => onDeleteFeed(feed.id)} className="text-slate-400 hover:text-red-500" aria-label={`Delete ${feed.title}`}>
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;