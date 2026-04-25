import { useState } from 'react';
import { ExternalLink, ChevronDown, Eye, EyeOff, Zap, Newspaper } from 'lucide-react';

interface ApiKeyModalProps {
  onSubmit: (groqKey: string, gNewsKey: string, newsApiKey: string) => void;
  initialGroqKey?: string;
  initialGNewsKey?: string;
  initialNewsApiKey?: string;
}

export default function ApiKeyModal({
  onSubmit,
  initialGroqKey = '',
  initialGNewsKey = '',
  initialNewsApiKey = '',
}: ApiKeyModalProps) {
  const [groqKey, setGroqKey] = useState(initialGroqKey);
  const [gNewsKey, setGNewsKey] = useState(initialGNewsKey);
  const [newsApiKey, setNewsApiKey] = useState(initialNewsApiKey);
  const [showGroq, setShowGroq] = useState(false);
  const [showNewsKeys, setShowNewsKeys] = useState(false);
  const [newsExpanded, setNewsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (groqKey.trim()) onSubmit(groqKey.trim(), gNewsKey.trim(), newsApiKey.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Background */}
      <div className="absolute inset-0">
        <img src="/images/bg-main.jpg" className="w-full h-full object-cover" alt="" />
        <div className="absolute inset-0 bg-black/75" />
        {/* Kenya color ambient lights */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-red-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-900/10 rounded-full blur-[100px] pointer-events-none" />
      </div>

      <div className="relative w-full max-w-[480px] my-auto">
        {/* Outer glow ring */}
        <div className="absolute -inset-px rounded-3xl bg-gradient-to-b from-white/15 via-green-500/20 to-white/5 pointer-events-none" />

        <div className="glass-strong rounded-3xl overflow-hidden relative">
          {/* Top accent line */}
          <div className="h-px bg-gradient-to-r from-transparent via-green-400/60 to-transparent" />

          {/* Kenya flag ribbon */}
          <div className="flex h-1">
            <div className="flex-1 bg-green-600" />
            <div className="flex-1 bg-white/20" />
            <div className="flex-1 bg-black" />
            <div className="flex-1 bg-white/20" />
            <div className="flex-1 bg-red-600" />
          </div>

          <div className="p-8">
            {/* Logo area */}
            <div className="flex flex-col items-center text-center mb-8">
              {/* Emblem */}
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-2xl glass flex items-center justify-center border border-green-500/25 glow-green">
                  <img src="/images/kenya-crest.png" className="w-14 h-14 object-contain" alt="Kenya Crest"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      const parent = (e.target as HTMLImageElement).parentElement;
                      if (parent) parent.innerHTML = '<span style="font-size:2.5rem">🦁</span>';
                    }}
                  />
                </div>
                {/* Pulse ring */}
                <div className="absolute inset-0 rounded-2xl border border-green-500/30 animate-ping opacity-30" />
              </div>

              <h1 className="font-['Syne',sans-serif] text-3xl font-800 text-gradient-green tracking-tight mb-1">
                KenyaLex AI
              </h1>
              <p className="text-white/40 text-xs tracking-[0.25em] uppercase font-medium mb-3">
                Political · Legal · Intelligence
              </p>
              <p className="text-white/55 text-sm leading-relaxed max-w-sm">
                Kenya's most advanced AI for government knowledge and legal defense. Real-time news. No restrictions.
              </p>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {['🏛️ Constitution 2010', '⚖️ Legal Defense', '📰 Live News', '🎯 DPP Strategy'].map((f) => (
                <span key={f} className="px-3 py-1 text-xs rounded-full glass border border-white/10 text-white/60 font-medium">
                  {f}
                </span>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Groq Key */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                    Groq API Key <span className="text-red-400 normal-case tracking-normal font-normal ml-1">required</span>
                  </label>
                  <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-green-400/80 hover:text-green-300 transition-colors">
                    Get free key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative group">
                  <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-green-500/20 via-transparent to-green-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                  <input
                    type={showGroq ? 'text' : 'password'}
                    value={groqKey}
                    onChange={(e) => setGroqKey(e.target.value)}
                    placeholder="gsk_••••••••••••••••••••••••"
                    className="w-full glass rounded-xl px-4 py-3.5 text-white/90 placeholder-white/20 text-sm font-mono relative focus:border-green-500/40 transition-all"
                    autoFocus
                  />
                  <button type="button" onClick={() => setShowGroq(!showGroq)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showGroq ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-white/30 text-xs pl-1">Free · No credit card · 30 req/min · console.groq.com</p>
              </div>

              {/* News APIs (collapsible) */}
              <div className="glass rounded-xl overflow-hidden">
                <button type="button" onClick={() => setNewsExpanded(!newsExpanded)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-amber-400/70" />
                    <span className="text-sm text-white/60 font-medium">Live News API Keys</span>
                    <span className="text-xs text-white/30 italic">optional</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-white/30 transition-transform duration-200 ${newsExpanded ? 'rotate-180' : ''}`} />
                </button>

                {newsExpanded && (
                  <div className="px-4 pb-4 space-y-3 border-t border-white/5">
                    <p className="text-white/35 text-xs pt-3 leading-relaxed">
                      Without these, KenyaLex automatically fetches free RSS feeds from Nation Africa, Standard Media & The Star.
                      Add API keys for more reliable real-time coverage.
                    </p>

                    {[
                      { label: 'GNews API Key', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', val: gNewsKey, set: setGNewsKey, href: 'https://gnews.io', note: '100 req/day free' },
                      { label: 'NewsAPI.org Key', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', val: newsApiKey, set: setNewsApiKey, href: 'https://newsapi.org', note: 'Free dev tier' },
                    ].map((field) => (
                      <div key={field.label} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs text-white/50">{field.label}</label>
                          <a href={field.href} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-amber-400/60 hover:text-amber-300 flex items-center gap-0.5 transition-colors">
                            {field.note} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <input
                          type={showNewsKeys ? 'text' : 'password'}
                          value={field.val}
                          onChange={(e) => field.set(e.target.value)}
                          placeholder={field.placeholder}
                          className="w-full bg-white/5 border border-white/8 rounded-lg px-3 py-2.5 text-white/70 placeholder-white/15 text-xs font-mono focus:border-amber-500/30 transition-all"
                        />
                      </div>
                    ))}

                    <button type="button" onClick={() => setShowNewsKeys(!showNewsKeys)}
                      className="text-xs text-white/25 hover:text-white/50 transition-colors flex items-center gap-1">
                      {showNewsKeys ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      {showNewsKeys ? 'Hide' : 'Reveal'} keys
                    </button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button type="submit" disabled={!groqKey.trim()}
                className="w-full relative overflow-hidden rounded-xl py-3.5 font-semibold text-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed group"
                style={{ background: groqKey.trim() ? 'linear-gradient(135deg, #16a34a, #15803d, #166534)' : '#1e2029' }}>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative flex items-center justify-center gap-2 text-white">
                  <Zap className="w-4 h-4" />
                  Launch KenyaLex AI
                </span>
              </button>

              <p className="text-center text-white/25 text-xs leading-relaxed">
                🔒 Keys stored locally in your browser only.
                <br />
                Legal info only — not a substitute for licensed counsel.
                <br />
                <span className="text-green-500/60">Law Society of Kenya: 0700 083 333</span>
              </p>
            </form>
          </div>

          {/* Bottom accent */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      </div>
    </div>
  );
}
