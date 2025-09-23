import React from 'react';
import type { Theme } from '../types';
import { SunIcon, MoonIcon, PlusIcon, RssIcon, SearchIcon } from './icons/Icons';

interface HeaderProps {
  onAddFeedClick: () => void;
  onToggleTheme: () => void;
  currentTheme: Theme;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onAddFeedClick, onToggleTheme, currentTheme, searchQuery, onSearchChange }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <RssIcon className="h-8 w-8 text-primary-500" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Intelli<span className="text-primary-500">Feed</span>
          </h1>
        </div>
        
        <div className="flex-1 max-w-xl mx-4 hidden sm:block">
          <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <SearchIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                  type="search"
                  placeholder="Search articles by keyword..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md leading-5 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:placeholder-slate-500 dark:focus:placeholder-slate-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onAddFeedClick}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            <PlusIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Add Feed</span>
          </button>
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            aria-label="Toggle theme"
          >
            {currentTheme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;