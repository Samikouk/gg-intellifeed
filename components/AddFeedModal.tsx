import React, { useState } from 'react';
import type { Feed } from '../types';
import { analyzeFeedContent } from '../services/geminiService';
import { fetchFeedTitle } from '../services/rssParser';
import { CORS_PROXY_URL } from '../constants';
import { XMarkIcon, SparklesIcon } from './icons/Icons';

interface AddFeedModalProps {
  onClose: () => void;
  onAddFeed: (feed: Feed) => void;
  existingFeedUrls: string[];
}

const AddFeedModal: React.FC<AddFeedModalProps> = ({ onClose, onAddFeed, existingFeedUrls }) => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{ category: string; industry: string } | null>(null);
  const [feedTitle, setFeedTitle] = useState('');

  const handleAnalyze = async () => {
    if (!url || !url.startsWith('http')) {
      setError('Please enter a valid URL.');
      return;
    }
    if (existingFeedUrls.includes(url)) {
        setError('This feed has already been added.');
        return;
    }
    setError(null);
    setIsLoading(true);
    setAnalysis(null);
    try {
      const proxyUrl = `${CORS_PROXY_URL}${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error('Failed to fetch feed for analysis.');
      const xmlText = await response.text();
      
      const [title, analysisResult] = await Promise.all([
          fetchFeedTitle(url),
          analyzeFeedContent(xmlText)
      ]);

      setFeedTitle(title);
      setAnalysis(analysisResult);
    } catch (e) {
      setError('Could not analyze feed. Please check the URL and try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (analysis) {
      onAddFeed({
        id: new Date().toISOString(),
        url,
        title: feedTitle,
        category: analysis.category,
        industry: analysis.industry,
        isFavorite: false,
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Add New Feed</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            <div>
              <label htmlFor="feed-url" className="block text-sm font-medium mb-1">RSS Feed URL</label>
              <div className="flex gap-2">
                <input
                  id="feed-url"
                  type="url"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://example.com/feed.xml"
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-transparent"
                  disabled={isLoading || !!analysis}
                />
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isLoading || !!analysis}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isLoading ? 'Analyzing...' : <><SparklesIcon className="w-5 h-5"/> Analyze</>}
                </button>
              </div>
              {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            </div>

            {analysis && (
              <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg space-y-3 animate-fade-in">
                <h3 className="font-semibold text-lg">{feedTitle}</h3>
                <div>
                  <label htmlFor="category" className="text-sm font-medium">Suggested Category</label>
                  <input type="text" id="category" value={analysis.category} onChange={e => setAnalysis({...analysis, category: e.target.value})} className="mt-1 w-full p-2 rounded-md bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600" />
                </div>
                <div>
                  <label htmlFor="industry" className="text-sm font-medium">Suggested Industry</label>
                  <input type="text" id="industry" value={analysis.industry} onChange={e => setAnalysis({...analysis, industry: e.target.value})} className="mt-1 w-full p-2 rounded-md bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600" />
                </div>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
            <button type="submit" disabled={!analysis || isLoading} className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:bg-slate-400">Add Feed</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFeedModal;