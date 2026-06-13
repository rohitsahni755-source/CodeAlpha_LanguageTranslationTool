import { Globe, Sparkles, Sun, Moon, Keyboard } from 'lucide-react';
import { useState } from 'react';
import type { Theme } from '../hooks/useTheme';

interface HeaderProps {
  theme: Theme;
  toggleTheme: () => void;
}

export default function Header({ theme, toggleTheme }: HeaderProps) {
  const [showShortcuts, setShowShortcuts] = useState(false);

  return (
    <header className="relative text-center pt-6 pb-4 md:pt-10 md:pb-6">
      {/* Top Bar */}
      <div className="absolute top-4 right-4 md:top-6 md:right-8 flex items-center gap-2 z-20">
        {/* Shortcuts */}
        <div className="relative">
          <button
            onClick={() => setShowShortcuts(!showShortcuts)}
            className="p-2 rounded-xl glass-card hover:bg-white/10 transition-all cursor-pointer tooltip-container"
            title="Keyboard shortcuts"
          >
            <Keyboard className="w-4 h-4 text-gray-400" />
          </button>
          {showShortcuts && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowShortcuts(false)} />
              <div className="absolute right-0 top-12 w-64 glass-card rounded-2xl p-4 z-50 animate-scale-in border border-white/10 shadow-2xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neon-cyan mb-3">⌨️ Keyboard Shortcuts</h3>
                <div className="space-y-2.5">
                  {[
                    { keys: ['Ctrl', 'Enter'], desc: 'Translate' },
                    { keys: ['Ctrl', 'Shift', 'C'], desc: 'Copy translation' },
                    { keys: ['Ctrl', 'Shift', 'S'], desc: 'Swap languages' },
                    { keys: ['Ctrl', 'Shift', 'X'], desc: 'Clear all' },
                    { keys: ['Ctrl', 'Shift', 'H'], desc: 'Toggle history' },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">{s.desc}</span>
                      <div className="flex gap-1">
                        {s.keys.map((k, j) => (
                          <kbd key={j}>{k}</kbd>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl glass-card hover:bg-white/10 transition-all cursor-pointer group"
          title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-neon-yellow group-hover:text-yellow-300 transition-colors" />
          ) : (
            <Moon className="w-4 h-4 text-neon-purple group-hover:text-purple-300 transition-colors" />
          )}
        </button>
      </div>

      {/* Logo */}
      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="relative">
          <Globe className="w-9 h-9 md:w-11 md:h-11 text-neon-cyan" strokeWidth={1.5} />
          <div
            className="absolute inset-0 rounded-full animate-pulse-neon"
            style={{
              background: 'radial-gradient(circle, rgba(0,240,255,0.2) 0%, transparent 70%)',
            }}
          />
        </div>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">
          <span className="text-gradient">LinguaFlow</span>
        </h1>
        <Sparkles className="w-5 h-5 text-neon-purple animate-pulse-neon" />
      </div>
      <p className={`text-sm md:text-base font-light tracking-wide max-w-lg mx-auto ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
        Break language barriers instantly with AI-powered translation
      </p>
      <div className="flex items-center justify-center gap-2 mt-3">
        <div className="h-px w-12 bg-gradient-to-r from-transparent to-neon-cyan/40" />
        <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan/60" />
        <div className="h-px w-24 bg-gradient-to-r from-neon-cyan/40 via-neon-purple/40 to-neon-pink/40" />
        <div className="w-1.5 h-1.5 rounded-full bg-neon-purple/60" />
        <div className="h-px w-12 bg-gradient-to-l from-transparent to-neon-pink/40" />
      </div>
    </header>
  );
}
