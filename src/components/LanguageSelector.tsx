import { ChevronDown, Search, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { Language } from '../services/translate';
import { POPULAR_LANGS } from '../services/translate';
import type { Theme } from '../hooks/useTheme';

interface LanguageSelectorProps {
  label: string;
  languages: Language[];
  value: string;
  onChange: (code: string) => void;
  accentColor?: string;
  theme: Theme;
}

export default function LanguageSelector({
  label,
  languages,
  value,
  onChange,
  accentColor = 'neon-cyan',
  theme,
}: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selected = languages.find(l => l.code === value);

  const filtered = search
    ? languages.filter(l =>
        l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.nativeName.toLowerCase().includes(search.toLowerCase()) ||
        l.code.toLowerCase().includes(search.toLowerCase())
      )
    : languages;

  const popularLangs = languages.filter(l => POPULAR_LANGS.includes(l.code));

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (isOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen]);

  const accentBorder = accentColor === 'neon-purple'
    ? 'border-neon-purple/30 focus-within:border-neon-purple/60'
    : 'border-neon-cyan/30 focus-within:border-neon-cyan/60';

  const accentRing = accentColor === 'neon-purple'
    ? 'ring-neon-purple/20'
    : 'ring-neon-cyan/20';

  return (
    <div className="flex flex-col gap-2" ref={containerRef}>
      <label className={`text-xs font-semibold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
        {label}
      </label>

      <div className="relative">
        {/* Trigger */}
        <button
          onClick={() => { setIsOpen(!isOpen); setSearch(''); }}
          className={`w-full glass-card rounded-xl transition-all duration-300 ${accentBorder} ${isOpen ? `ring-2 ${accentRing}` : ''} cursor-pointer`}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="text-xl">{selected?.flag}</span>
            <div className="flex-1 text-left">
              <div className={`text-sm font-medium ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{selected?.name}</div>
              <div className="text-[10px] text-gray-500">{selected?.nativeName}</div>
            </div>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 z-50 glass-card rounded-2xl border border-white/10 shadow-2xl animate-scale-in overflow-hidden"
               style={{ maxHeight: '360px' }}>
            {/* Search */}
            <div className="p-3 border-b border-white/5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                <input
                  ref={searchRef}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search language..."
                  className={`w-full bg-white/5 rounded-lg pl-9 pr-8 py-2 text-sm ${theme === 'light' ? 'text-gray-800' : 'text-white'} placeholder:text-gray-500 focus:outline-none focus:ring-1 ${accentRing}`}
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer">
                    <X className="w-3 h-3 text-gray-500" />
                  </button>
                )}
              </div>
            </div>

            {/* Popular quick tabs */}
            {!search && (
              <div className="px-3 pt-2 pb-1 border-b border-white/5">
                <div className="text-[9px] font-bold uppercase tracking-widest text-gray-500 mb-1.5">Popular</div>
                <div className="flex flex-wrap gap-1">
                  {popularLangs.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onChange(lang.code);
                        setIsOpen(false);
                        setSearch('');
                      }}
                      className={`px-2 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        value === lang.code
                          ? accentColor === 'neon-purple' ? 'bg-neon-purple/20 text-neon-purple' : 'bg-neon-cyan/20 text-neon-cyan'
                          : `${theme === 'light' ? 'text-gray-600 hover:bg-gray-200/50' : 'text-gray-400 hover:bg-white/10'}`
                      }`}
                    >
                      {lang.flag} {lang.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* All Languages */}
            <div className="overflow-y-auto history-panel" style={{ maxHeight: '220px' }}>
              {filtered.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-sm">No languages found</div>
              ) : (
                filtered.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onChange(lang.code);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all cursor-pointer ${
                      value === lang.code
                        ? accentColor === 'neon-purple' ? 'bg-neon-purple/10' : 'bg-neon-cyan/10'
                        : `${theme === 'light' ? 'hover:bg-gray-200/30' : 'hover:bg-white/5'}`
                    }`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <div className="flex-1 text-left">
                      <div className={`text-sm font-medium ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{lang.name}</div>
                      <div className="text-[10px] text-gray-500">{lang.nativeName}</div>
                    </div>
                    {value === lang.code && (
                      <div className={`w-2 h-2 rounded-full ${accentColor === 'neon-purple' ? 'bg-neon-purple' : 'bg-neon-cyan'}`} />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
