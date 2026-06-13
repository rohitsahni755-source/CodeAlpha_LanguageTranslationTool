const funFacts = [
  '🌍 There are over 7,000 languages spoken worldwide',
  '🗣️ Mandarin Chinese has the most native speakers',
  '📖 The Bible is the most translated book in history',
  '🇵🇬 Papua New Guinea has 840+ languages',
  '💡 An average person can learn a new language in 600 hours',
  '🔤 The Cambodian alphabet is the longest with 74 letters',
  '🌐 English is the most widely spoken second language',
  '📝 Korean Hangul was scientifically designed in 1443',
];

export default function LoadingSpinner() {
  const fact = funFacts[Math.floor(Math.random() * funFacts.length)];

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-6 h-full">
      {/* Spinner */}
      <div className="relative w-14 h-14">
        <div
          className="absolute inset-0 rounded-full animate-spin-slow"
          style={{
            border: '2px solid transparent',
            borderTopColor: '#00f0ff',
            borderRightColor: '#a855f7',
          }}
        />
        <div
          className="absolute inset-2 rounded-full"
          style={{
            border: '2px solid transparent',
            borderBottomColor: '#ff2d95',
            borderLeftColor: '#00f0ff',
            animation: 'spin-slow 2s linear infinite reverse',
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-2.5 h-2.5 rounded-full animate-pulse-neon"
            style={{
              background: 'linear-gradient(135deg, #00f0ff, #a855f7)',
              boxShadow: '0 0 15px rgba(0,240,255,0.5)',
            }}
          />
        </div>
      </div>

      {/* Wave bars */}
      <div className="flex items-center gap-1">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="w-0.5 h-3 rounded-full"
            style={{
              background: `linear-gradient(to top, #00f0ff, #a855f7)`,
              animation: `wave 0.8s ease-in-out ${i * 0.08}s infinite`,
            }}
          />
        ))}
      </div>

      <p className="text-sm text-gray-400 font-medium animate-pulse-neon">
        Translating...
      </p>

      {/* Fun fact */}
      <p className="text-[11px] text-gray-600 text-center max-w-[250px] animate-fade-in mt-1">
        {fact}
      </p>
    </div>
  );
}
