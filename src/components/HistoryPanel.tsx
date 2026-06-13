import { Clock, Star, Trash2, X, ArrowRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { HistoryItem } from '../services/translate';
import { getLangByCode, timeAgo, toggleFavorite, deleteHistoryItem, clearHistory } from '../services/translate';
import type { Theme } from '../hooks/useTheme';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onHistoryChange: (history: HistoryItem[]) => void;
  onReuse: (item: HistoryItem) => void;
  theme: Theme;
}

export default function HistoryPanel({
  isOpen,
  onClose,
  history,
  onHistoryChange,
  onReuse,
  theme,
}: HistoryPanelProps) {
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  if (!isOpen) return null;

  const displayed = filter === 'favorites' ? history.filter(h => h.isFavorite) : history;

  const handleToggleFav = (id: string) => {
    const updated = toggleFavorite(id);
    onHistoryChange(updated);
  };

  const handleDelete = (id: string) => {
    const updated = deleteHistoryItem(id);
    onHistoryChange(updated);
  };

  const handleClearAll = () => {
    clearHistory();
    onHistoryChange([]);
  };

  const cardBg = theme === 'light' ? 'bg-white/50 hover:bg-white/80' : 'bg-white/[0.02] hover:bg-white/[0.06]';
  const textPrimary = theme === 'light' ? 'text-gray-800' : 'text-white';
  const textSecondary = theme === 'light' ? 'text-gray-500' : 'text-gray-400';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md z-50 animate-slide-in-right">
        <div className={`h-full flex flex-col ${theme === 'light' ? 'bg-gray-50/95' : 'bg-dark-800/95'} backdrop-blur-xl border-l border-white/10`}>
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-neon-cyan" />
              <h2 className={`text-lg font-bold ${textPrimary}`}>Translation History</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-neon-cyan/10 text-neon-cyan font-mono">
                {history.length}
              </span>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 p-4 border-b border-white/5">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === 'all' ? 'bg-neon-cyan/20 text-neon-cyan' : `${textSecondary} hover:bg-white/5`
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('favorites')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                filter === 'favorites' ? 'bg-neon-yellow/20 text-neon-yellow' : `${textSecondary} hover:bg-white/5`
              }`}
            >
              <Star className="w-3 h-3" /> Favorites
            </button>
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="ml-auto px-3 py-1.5 rounded-xl text-xs font-medium text-red-400/70 hover:text-red-400 hover:bg-red-400/10 transition-all cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto history-panel p-4 space-y-3">
            {displayed.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
                <Clock className="w-12 h-12 opacity-20" />
                <p className="text-sm">
                  {filter === 'favorites' ? 'No favorites yet' : 'No translations yet'}
                </p>
                <p className="text-xs text-gray-600">Your translations will appear here</p>
              </div>
            ) : (
              displayed.map((item, i) => {
                const srcLang = getLangByCode(item.sourceLang);
                const tgtLang = getLangByCode(item.targetLang);
                return (
                  <div
                    key={item.id}
                    className={`${cardBg} rounded-2xl p-4 border border-white/5 transition-all duration-200 group animate-slide-up`}
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    {/* Lang badges + time */}
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-neon-cyan/10 text-neon-cyan font-medium">
                          {srcLang?.flag} {srcLang?.name || item.sourceLang}
                        </span>
                        <ArrowRight className="w-3 h-3 text-gray-500" />
                        <span className="px-2 py-0.5 rounded-md bg-neon-purple/10 text-neon-purple font-medium">
                          {tgtLang?.flag} {tgtLang?.name || item.targetLang}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-600 font-mono">{timeAgo(item.timestamp)}</span>
                    </div>

                    {/* Source */}
                    <p className={`text-xs ${textSecondary} line-clamp-2 mb-1.5`}>{item.sourceText}</p>

                    {/* Translation */}
                    <p className={`text-sm font-medium ${textPrimary} line-clamp-2`}>{item.translatedText}</p>

                    {/* Actions */}
                    <div className="flex items-center gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onReuse(item)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium text-neon-cyan hover:bg-neon-cyan/10 transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Reuse
                      </button>
                      <button
                        onClick={() => handleToggleFav(item.id)}
                        className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                          item.isFavorite ? 'text-neon-yellow bg-neon-yellow/10' : 'text-gray-500 hover:bg-white/10'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={item.isFavorite ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
