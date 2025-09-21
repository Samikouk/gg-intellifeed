
import React from 'react';
import type { Article } from '../types';
import { XMarkIcon, SparklesIcon } from './icons/Icons';

interface SummaryModalProps {
  onClose: () => void;
  data: {
    article: Article;
    summary: string;
    isLoading: boolean;
  };
}

const SummaryModal: React.FC<SummaryModalProps> = ({ onClose, data }) => {
  const { article, summary, isLoading } = data;

  const formattedSummary = summary
    .split('* ')
    .filter(line => line.trim() !== '')
    .map((line, index) => (
      <li key={index} className="flex items-start gap-2">
        <span className="text-primary-400 mt-1">&#8226;</span>
        <span>{line.trim()}</span>
      </li>
    ));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-slate-200 dark:border-slate-700">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <SparklesIcon className="w-6 h-6 text-primary-500" />
                AI Summary
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{article.title}</p>
            </div>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
        
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
            </div>
          ) : (
            <ul className="space-y-2 text-slate-700 dark:text-slate-300">
                {formattedSummary}
            </ul>
          )}
        </div>
        
        <div className="p-5 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
          <a href={article.link} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700">Read Full Article</a>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Close</button>
        </div>
      </div>
    </div>
  );
};

export default SummaryModal;
