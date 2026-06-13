export interface Language {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
}

export const LANGUAGES: Language[] = [
  { code: 'auto', name: 'Auto Detect', flag: '🔍', nativeName: 'Auto' },
  { code: 'en', name: 'English', flag: '🇬🇧', nativeName: 'English' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'fr', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'de', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷', nativeName: 'Türkçe' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱', nativeName: 'Nederlands' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱', nativeName: 'Polski' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪', nativeName: 'Svenska' },
  { code: 'da', name: 'Danish', flag: '🇩🇰', nativeName: 'Dansk' },
  { code: 'fi', name: 'Finnish', flag: '🇫🇮', nativeName: 'Suomi' },
  { code: 'el', name: 'Greek', flag: '🇬🇷', nativeName: 'Ελληνικά' },
  { code: 'cs', name: 'Czech', flag: '🇨🇿', nativeName: 'Čeština' },
  { code: 'ro', name: 'Romanian', flag: '🇷🇴', nativeName: 'Română' },
  { code: 'hu', name: 'Hungarian', flag: '🇭🇺', nativeName: 'Magyar' },
  { code: 'uk', name: 'Ukrainian', flag: '🇺🇦', nativeName: 'Українська' },
  { code: 'id', name: 'Indonesian', flag: '🇮🇩', nativeName: 'Bahasa Indonesia' },
  { code: 'th', name: 'Thai', flag: '🇹🇭', nativeName: 'ไทย' },
  { code: 'vi', name: 'Vietnamese', flag: '🇻🇳', nativeName: 'Tiếng Việt' },
  { code: 'he', name: 'Hebrew', flag: '🇮🇱', nativeName: 'עברית' },
  { code: 'bn', name: 'Bengali', flag: '🇧🇩', nativeName: 'বাংলা' },
  { code: 'ms', name: 'Malay', flag: '🇲🇾', nativeName: 'Bahasa Melayu' },
];

export const TARGET_LANGUAGES = LANGUAGES.filter(l => l.code !== 'auto');

export const POPULAR_LANGS = ['en', 'es', 'fr', 'de', 'ja', 'zh', 'hi', 'ar', 'ko', 'pt'];

// ── History ──────────────────────────────────────────────
export interface HistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
  isFavorite: boolean;
}

const HISTORY_KEY = 'linguaflow_history';
const MAX_HISTORY = 50;

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveToHistory(item: Omit<HistoryItem, 'id' | 'timestamp' | 'isFavorite'>): HistoryItem {
  const history = getHistory();
  const newItem: HistoryItem = {
    ...item,
    id: crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2),
    timestamp: Date.now(),
    isFavorite: false,
  };
  const updated = [newItem, ...history].slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return newItem;
}

export function toggleFavorite(id: string): HistoryItem[] {
  const history = getHistory();
  const updated = history.map(item =>
    item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
  );
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteHistoryItem(id: string): HistoryItem[] {
  const history = getHistory().filter(item => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  return history;
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

// ── Translation APIs ────────────────────────────────────

// MyMemory Translation API (free, no key needed)
async function translateMyMemory(text: string, sourceLang: string, targetLang: string): Promise<string> {
  const langPair = sourceLang === 'auto'
    ? `en|${targetLang}`
    : `${sourceLang}|${targetLang}`;

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error('MyMemory API request failed');
  
  const data = await response.json();
  
  if (data.responseStatus === 200 && data.responseData?.translatedText) {
    const translated = data.responseData.translatedText;
    if (translated === 'PLEASE SELECT TWO DISTINCT LANGUAGES' ||
        translated === 'INVALID LANGUAGE PAIR SPECIFIED') {
      throw new Error(translated);
    }
    return translated;
  }
  
  throw new Error(data.responseData?.translatedText || 'Translation failed');
}

// LibreTranslate API (free instances)
async function translateLibre(text: string, sourceLang: string, targetLang: string): Promise<string> {
  const endpoints = [
    'https://libretranslate.de/translate',
    'https://libretranslate.com/translate',
  ];

  for (const endpoint of endpoints) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          q: text,
          source: sourceLang === 'auto' ? 'auto' : sourceLang,
          target: targetLang,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) continue;

      const data = await response.json();
      if (data.translatedText) return data.translatedText;
    } catch {
      continue;
    }
  }

  throw new Error('LibreTranslate unavailable');
}

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<{ translatedText: string; detectedLang?: string }> {
  if (!text.trim()) throw new Error('Please enter text to translate');
  if (sourceLang === targetLang && sourceLang !== 'auto') {
    return { translatedText: text };
  }

  try {
    const result = await translateLibre(text, sourceLang, targetLang);
    return { translatedText: result };
  } catch {
    try {
      const result = await translateMyMemory(text, sourceLang, targetLang);
      return { translatedText: result };
    } catch (e) {
      throw new Error(
        e instanceof Error ? e.message : 'Translation failed. Please try again.'
      );
    }
  }
}

// ── TTS ──────────────────────────────────────────────────
export function speakText(text: string, langCode: string): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }
}

// ── Clipboard ────────────────────────────────────────────
export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  }
  const textArea = document.createElement('textarea');
  textArea.value = text;
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand('copy');
  document.body.removeChild(textArea);
  return Promise.resolve();
}

// ── Download ─────────────────────────────────────────────
export function downloadTranslation(sourceText: string, translatedText: string, sourceLang: string, targetLang: string): void {
  const srcName = LANGUAGES.find(l => l.code === sourceLang)?.name || sourceLang;
  const tgtName = LANGUAGES.find(l => l.code === targetLang)?.name || targetLang;
  const content = `═══════════════════════════════════
  LinguaFlow Translation
═══════════════════════════════════

📝 Source (${srcName}):
${sourceText}

🌐 Translation (${tgtName}):
${translatedText}

───────────────────────────────────
Generated by LinguaFlow · ${new Date().toLocaleString()}
`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `translation_${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Share ────────────────────────────────────────────────
export async function shareTranslation(sourceText: string, translatedText: string): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'LinguaFlow Translation',
        text: `Original: ${sourceText}\n\nTranslation: ${translatedText}`,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

// ── Helpers ──────────────────────────────────────────────
export function getLangByCode(code: string): Language | undefined {
  return LANGUAGES.find(l => l.code === code);
}

export function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}
