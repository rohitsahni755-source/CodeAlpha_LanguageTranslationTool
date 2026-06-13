import { useState, useCallback, useRef, useEffect } from 'react';
import {
  ArrowRightLeft,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Trash2,
  Zap,
  Languages,
  Keyboard,
  Download,
  Share2,
  Clock,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import LoadingSpinner from './LoadingSpinner';
import HistoryPanel from './HistoryPanel';
import {
  LANGUAGES,
  TARGET_LANGUAGES,
  translateText,
  speakText,
  copyToClipboard,
  downloadTranslation,
  shareTranslation,
  saveToHistory,
  getHistory,
  type HistoryItem,
} from '../services/translate';
import type { Theme } from '../hooks/useTheme';
import { useDebounce } from '../hooks/useDebounce';

interface TranslatorPanelProps {
  theme: Theme;
}

export default function TranslatorPanel({ theme }: TranslatorPanelProps) {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [isSpeakingOutput, setIsSpeakingOutput] = useState(false);
  const [isSpeakingInput, setIsSpeakingInput] = useState(false);
  const [hasTranslated, setHasTranslated] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [showTypewriter, setShowTypewriter] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  const debouncedSource = useDebounce(sourceText, 1500);

  const charCount = sourceText.length;
  const charPercent = Math.min((charCount / 5000) * 100, 100);
  const charColor = charPercent > 90 ? 'bg-red-500' : charPercent > 70 ? 'bg-neon-orange' : 'bg-neon-cyan';

  // Load history on mount
  useEffect(() => {
    setHistory(getHistory());
  }, []);

  // Typewriter effect
  useEffect(() => {
    if (!showTypewriter || !translatedText) return;
    setDisplayedText('');
    let i = 0;
    const interval = setInterval(() => {
      if (i < translatedText.length) {
        setDisplayedText(translatedText.slice(0, i + 1));
        i++;
      } else {
        setShowTypewriter(false);
        clearInterval(interval);
      }
    }, 15);
    return () => clearInterval(interval);
  }, [translatedText, showTypewriter]);

  // Auto-translate
  useEffect(() => {
    if (autoTranslate && debouncedSource.trim() && debouncedSource.length >= 2) {
      doTranslate(debouncedSource);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSource, autoTranslate, targetLang, sourceLang]);

  const doTranslate = useCallback(async (text?: string) => {
    const toTranslate = text || sourceText;
    if (!toTranslate.trim()) {
      setError('Please enter some text to translate');
      return;
    }

    setIsLoading(true);
    setError('');
    setTranslatedText('');
    setDisplayedText('');

    try {
      const result = await translateText(toTranslate, sourceLang, targetLang);
      setTranslatedText(result.translatedText);
      setShowTypewriter(true);
      setHasTranslated(true);

      // Save to history
      const newItem = saveToHistory({
        sourceText: toTranslate,
        translatedText: result.translatedText,
        sourceLang,
        targetLang,
      });
      setHistory(prev => [newItem, ...prev.slice(0, 49)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setIsLoading(false);
    }
  }, [sourceText, sourceLang, targetLang]);

  const handleTranslate = useCallback(() => {
    doTranslate();
  }, [doTranslate]);

  const handleSwapLanguages = useCallback(() => {
    if (sourceLang === 'auto') return;
    const tempLang = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(tempLang);
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
      setDisplayedText(sourceText);
    }
  }, [sourceLang, targetLang, sourceText, translatedText]);

  const handleCopy = useCallback(async () => {
    if (!translatedText) return;
    await copyToClipboard(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [translatedText]);

  const handleCopySource = useCallback(async () => {
    if (!sourceText) return;
    await copyToClipboard(sourceText);
    setCopiedSource(true);
    setTimeout(() => setCopiedSource(false), 2000);
  }, [sourceText]);

  const createSpeakHandler = (text: string, langCode: string, isSpeaking: boolean, setIsSpeaking: (v: boolean) => void) => {
    return () => {
      if (!text) return;
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      setIsSpeaking(true);
      speakText(text, langCode);
      const checkSpeaking = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          setIsSpeaking(false);
          clearInterval(checkSpeaking);
        }
      }, 100);
    };
  };

  const handleSpeakOutput = createSpeakHandler(translatedText, targetLang, isSpeakingOutput, setIsSpeakingOutput);
  const handleSpeakInput = createSpeakHandler(sourceText, sourceLang === 'auto' ? 'en' : sourceLang, isSpeakingInput, setIsSpeakingInput);

  const handleClear = useCallback(() => {
    setSourceText('');
    setTranslatedText('');
    setDisplayedText('');
    setError('');
    setHasTranslated(false);
    textareaRef.current?.focus();
  }, []);

  const handleDownload = useCallback(() => {
    if (!translatedText) return;
    downloadTranslation(sourceText, translatedText, sourceLang, targetLang);
  }, [sourceText, translatedText, sourceLang, targetLang]);

  const handleShare = useCallback(async () => {
    if (!translatedText) return;
    const shared = await shareTranslation(sourceText, translatedText);
    if (!shared) {
      await copyToClipboard(`Original: ${sourceText}\n\nTranslation: ${translatedText}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [sourceText, translatedText]);

  const handleReuseHistory = useCallback((item: HistoryItem) => {
    setSourceText(item.sourceText);
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setTranslatedText(item.translatedText);
    setDisplayedText(item.translatedText);
    setHasTranslated(true);
    setShowHistory(false);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleTranslate();
        } else if (e.shiftKey && e.key === 'C') {
          e.preventDefault();
          handleCopy();
        } else if (e.shiftKey && (e.key === 'S' || e.key === 's')) {
          e.preventDefault();
          handleSwapLanguages();
        } else if (e.shiftKey && (e.key === 'X' || e.key === 'x')) {
          e.preventDefault();
          handleClear();
        } else if (e.shiftKey && (e.key === 'H' || e.key === 'h')) {
          e.preventDefault();
          setShowHistory(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleTranslate, handleCopy, handleSwapLanguages, handleClear]);

  const wordCount = sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0;
  const translatedWordCount = translatedText.trim() ? translatedText.trim().split(/\s+/).length : 0;

  const cardBg = theme === 'light' ? 'hover:shadow-lg' : '';
  const textMuted = theme === 'light' ? 'text-gray-500' : 'text-gray-400';
  const textDimmer = theme === 'light' ? 'text-gray-400' : 'text-gray-500';
  const textDimmest = theme === 'light' ? 'text-gray-400' : 'text-gray-600';

  return (
    <div className="w-full max-w-5xl mx-auto px-4 pb-8">
      {/* Controls Bar */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-3">
          {/* Auto translate toggle */}
          <button
            onClick={() => setAutoTranslate(!autoTranslate)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              autoTranslate
                ? 'bg-neon-green/15 text-neon-green border border-neon-green/20'
                : `glass-card ${textMuted} border border-transparent`
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Auto-translate
            <div className={`w-7 h-4 rounded-full transition-all relative ${autoTranslate ? 'bg-neon-green/30' : 'bg-gray-600/30'}`}>
              <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-all ${
                autoTranslate ? 'left-3.5 bg-neon-green' : 'left-0.5 bg-gray-500'
              }`} />
            </div>
          </button>
        </div>

        {/* History button */}
        <button
          onClick={() => setShowHistory(true)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium glass-card ${textMuted} hover:bg-white/5 transition-all cursor-pointer border border-transparent`}
        >
          <Clock className="w-3.5 h-3.5" />
          History
          {history.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-neon-purple/15 text-neon-purple text-[10px] font-bold">
              {history.length}
            </span>
          )}
        </button>
      </div>

      {/* Language Selectors */}
      <div className="flex flex-col md:flex-row items-stretch md:items-end gap-4 mb-5">
        <div className="flex-1">
          <LanguageSelector
            label="Source Language"
            languages={LANGUAGES}
            value={sourceLang}
            onChange={setSourceLang}
            accentColor="neon-cyan"
            theme={theme}
          />
        </div>

        <button
          onClick={handleSwapLanguages}
          disabled={sourceLang === 'auto'}
          className={`self-center md:self-auto p-3 rounded-xl transition-all duration-300 ${
            sourceLang === 'auto'
              ? 'opacity-30 cursor-not-allowed bg-dark-600'
              : 'glass-card hover:bg-white/10 hover:scale-110 hover:rotate-180 active:scale-95 cursor-pointer group'
          }`}
          title="Swap languages"
        >
          <ArrowRightLeft className="w-5 h-5 text-neon-purple group-hover:text-neon-cyan transition-colors" />
        </button>

        <div className="flex-1">
          <LanguageSelector
            label="Target Language"
            languages={TARGET_LANGUAGES}
            value={targetLang}
            onChange={setTargetLang}
            accentColor="neon-purple"
            theme={theme}
          />
        </div>
      </div>

      {/* Text Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* ── Source Text ─────────────────────── */}
        <div className={`relative glass-card rounded-2xl neon-border overflow-hidden group transition-all duration-300 ${cardBg}`}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-neon-cyan/60" />
              <span className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                Input
              </span>
              {wordCount > 0 && (
                <span className={`text-[10px] font-mono ${textDimmest}`}>{wordCount} words</span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {sourceText && (
                <>
                  <button
                    onClick={handleSpeakInput}
                    className={`p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer ${isSpeakingInput ? 'bg-neon-cyan/20' : ''}`}
                    title="Listen to input"
                  >
                    {isSpeakingInput ? (
                      <VolumeX className="w-3.5 h-3.5 text-neon-cyan animate-pulse-neon" />
                    ) : (
                      <Volume2 className={`w-3.5 h-3.5 ${textDimmer} hover:text-neon-cyan`} />
                    )}
                  </button>
                  <button
                    onClick={handleCopySource}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                    title="Copy source text"
                  >
                    {copiedSource ? (
                      <Check className="w-3.5 h-3.5 text-neon-green" />
                    ) : (
                      <Copy className={`w-3.5 h-3.5 ${textDimmer} hover:text-neon-cyan`} />
                    )}
                  </button>
                  <button
                    onClick={handleClear}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    title="Clear text"
                  >
                    <Trash2 className={`w-3.5 h-3.5 ${textDimmer} hover:text-red-400`} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value.slice(0, 5000))}
            placeholder="Type or paste text here..."
            className={`w-full h-52 md:h-64 bg-transparent text-base leading-relaxed p-4 resize-none font-light ${
              theme === 'light' ? 'text-gray-800 placeholder:text-gray-400' : 'text-white placeholder:text-gray-600'
            }`}
          />

          {/* Character progress bar */}
          <div className="h-0.5 w-full bg-white/5">
            <div
              className={`h-full ${charColor} char-progress rounded-r-full`}
              style={{ width: `${charPercent}%` }}
            />
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between px-4 py-2">
            <span className={`text-[10px] font-mono ${charPercent > 90 ? 'text-red-400' : textDimmest}`}>
              {charCount.toLocaleString()}/5,000
            </span>
            <span className={`text-[10px] font-mono ${textDimmest} opacity-0 group-hover:opacity-100 transition-opacity`}>
              Ctrl+Enter to translate
            </span>
          </div>
        </div>

        {/* ── Translated Text ────────────────── */}
        <div
          className={`relative glass-card rounded-2xl overflow-hidden transition-all duration-300 group ${cardBg}`}
          style={{
            borderColor: hasTranslated ? 'rgba(168,85,247,0.15)' : theme === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)',
            borderWidth: '1px',
            borderStyle: 'solid',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-neon-purple/60" />
              <span className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                Translation
              </span>
              {translatedWordCount > 0 && (
                <span className={`text-[10px] font-mono ${textDimmest}`}>{translatedWordCount} words</span>
              )}
            </div>
            {translatedText && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                  title="Copy translation"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-neon-green" />
                  ) : (
                    <Copy className={`w-3.5 h-3.5 ${textDimmer} hover:text-neon-cyan`} />
                  )}
                </button>
                <button
                  onClick={handleSpeakOutput}
                  className={`p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer ${isSpeakingOutput ? 'bg-neon-purple/20' : ''}`}
                  title="Listen to translation"
                >
                  {isSpeakingOutput ? (
                    <VolumeX className="w-3.5 h-3.5 text-neon-purple animate-pulse-neon" />
                  ) : (
                    <Volume2 className={`w-3.5 h-3.5 ${textDimmer} hover:text-neon-purple`} />
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                  title="Download as .txt"
                >
                  <Download className={`w-3.5 h-3.5 ${textDimmer} hover:text-neon-green`} />
                </button>
                <button
                  onClick={handleShare}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                  title="Share translation"
                >
                  <Share2 className={`w-3.5 h-3.5 ${textDimmer} hover:text-neon-pink`} />
                </button>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="h-52 md:h-64 p-4 overflow-y-auto">
            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 animate-slide-up">
                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                  <span className="text-2xl">⚠️</span>
                </div>
                <p className="text-red-400 text-sm text-center max-w-xs">{error}</p>
                <button
                  onClick={handleTranslate}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Retry
                </button>
              </div>
            ) : translatedText ? (
              <p className={`result-text text-base leading-relaxed font-light animate-slide-up whitespace-pre-wrap ${
                theme === 'light' ? 'text-gray-800' : 'text-white'
              }`}>
                {showTypewriter ? displayedText : translatedText}
                {showTypewriter && (
                  <span className="inline-block w-0.5 h-5 bg-neon-cyan ml-0.5 align-middle" style={{ animation: 'typewriter-blink 0.8s infinite' }} />
                )}
              </p>
            ) : (
              <div className={`flex flex-col items-center justify-center h-full gap-3 ${textDimmest}`}>
                <Languages className="w-10 h-10 opacity-20" />
                <p className="text-sm">Translation will appear here</p>
                <p className="text-[10px]">Type something & hit translate</p>
              </div>
            )}
          </div>

          {/* Bottom bar */}
          <div className="h-0.5 w-full bg-white/5">
            {isLoading && (
              <div className="h-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink animate-shimmer rounded-full" />
            )}
          </div>

          {/* Copied toast */}
          {copied && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-neon-green/20 border border-neon-green/30 text-neon-green text-xs font-medium px-4 py-2 rounded-full animate-slide-up backdrop-blur-sm z-10">
              ✓ Copied to clipboard
            </div>
          )}
        </div>
      </div>

      {/* Translate Button */}
      <div className="flex justify-center">
        <button
          onClick={handleTranslate}
          disabled={isLoading || !sourceText.trim()}
          className={`
            relative group px-12 py-4 rounded-2xl font-semibold text-base tracking-wide
            transition-all duration-300 cursor-pointer
            ${
              isLoading || !sourceText.trim()
                ? 'opacity-40 cursor-not-allowed bg-dark-500 text-gray-400'
                : 'bg-gradient-to-r from-neon-cyan via-neon-blue to-neon-purple text-white hover:scale-105 hover:shadow-[0_0_50px_rgba(0,240,255,0.3)] active:scale-[0.97]'
            }
          `}
        >
          <span className="relative z-10 flex items-center gap-2.5">
            <Zap className={`w-5 h-5 ${!isLoading && sourceText.trim() ? 'group-hover:animate-bounce-subtle' : ''}`} />
            {isLoading ? 'Translating...' : 'Translate'}
          </span>
          {!isLoading && sourceText.trim() && (
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-neon-cyan via-neon-blue to-neon-purple opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10" />
          )}
        </button>
      </div>

      {/* Quick Stats */}
      {hasTranslated && translatedText && !isLoading && (
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 mt-5 animate-slide-up">
          <div className={`flex items-center gap-2 text-xs ${textDimmer}`}>
            <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan/60" />
            <span>{wordCount} input words</span>
          </div>
          <div className={`flex items-center gap-2 text-xs ${textDimmer}`}>
            <div className="w-1.5 h-1.5 rounded-full bg-neon-purple/60" />
            <span>{translatedWordCount} translated words</span>
          </div>
          <div className={`flex items-center gap-2 text-xs ${textDimmer}`}>
            <div className="w-1.5 h-1.5 rounded-full bg-neon-green/60" />
            <span>{charCount.toLocaleString()} characters</span>
          </div>
          <div className={`flex items-center gap-2 text-xs ${textDimmer}`}>
            <div className="w-1.5 h-1.5 rounded-full bg-neon-pink/60" />
            <span>{sourceText.split(/\n/).length} lines</span>
          </div>
        </div>
      )}

      {/* History Panel */}
      <HistoryPanel
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onHistoryChange={setHistory}
        onReuse={handleReuseHistory}
        theme={theme}
      />
    </div>
  );
}
