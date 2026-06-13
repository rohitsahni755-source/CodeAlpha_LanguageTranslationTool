import { Heart, Globe2 } from 'lucide-react';
import type { Theme } from '../hooks/useTheme';

interface FooterProps {
  theme: Theme;
}

export default function Footer({ theme }: FooterProps) {
  const textColor = theme === 'light' ? 'text-gray-400' : 'text-gray-600';

  return (
    <footer className="text-center py-5 mt-2">
      {/* Language flags marquee */}
      <div className="flex items-center justify-center gap-3 mb-3 overflow-hidden">
        {['🇬🇧', '🇪🇸', '🇫🇷', '🇩🇪', '🇯🇵', '🇰🇷', '🇨🇳', '🇸🇦', '🇮🇳', '🇧🇷', '🇷🇺', '🇮🇹'].map((flag, i) => (
          <span
            key={i}
            className="text-base opacity-30 hover:opacity-100 hover:scale-150 transition-all duration-500 cursor-default"
          >
            {flag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="flex items-center gap-1.5">
          <Globe2 className={`w-3 h-3 ${textColor}`} />
          <span className={`text-[10px] ${textColor} font-medium`}>30+ Languages</span>
        </div>
        <span className={`${textColor}`}>·</span>
        <div className="flex items-center gap-1.5">
          <Zap className={`w-3 h-3 ${textColor}`} />
          <span className={`text-[10px] ${textColor} font-medium`}>Instant Translation</span>
        </div>
        <span className={`${textColor}`}>·</span>
        <div className="flex items-center gap-1.5">
          <Heart className="w-3 h-3 text-neon-pink/40" fill="currentColor" />
          <span className={`text-[10px] ${textColor} font-medium`}>Free Forever</span>
        </div>
      </div>

      <p className={`text-[10px] ${textColor} flex items-center justify-center gap-1`}>
        LinguaFlow © {new Date().getFullYear()}
        <span className="mx-1">·</span>
        Powered by open translation APIs
      </p>
    </footer>
  );
}

function Zap(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>
  );
}
