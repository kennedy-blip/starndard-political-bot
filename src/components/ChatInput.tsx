import { useState, useRef, useEffect } from 'react';
import { Mode } from '../types/chat';
import { Send, Loader2, Target, Newspaper } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string, mode: Mode) => void;
  isLoading: boolean;
  isFetchingNews?: boolean;
  mode: Mode;
}

export default function ChatInput({ onSend, isLoading, isFetchingNews, mode }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [predictMode, setPredictMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isLawyer = mode === 'lawyer';
  const busy = isLoading || !!isFetchingNews;

  useEffect(() => {
    const h = (e: Event) => {
      setInput((e as CustomEvent).detail);
      setTimeout(() => textareaRef.current?.focus(), 50);
    };
    window.addEventListener('setInput', h);
    return () => window.removeEventListener('setInput', h);
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 180) + 'px';
  }, [input]);

  const send = () => {
    const t = input.trim();
    if (!t || busy) return;
    const msg = predictMode
      ? `[PREDICT OPPOSITION — KENYA LAW]: ${t}\n\nUnder Kenyan law, analyze and predict:\n1. Exact arguments the DPP/prosecution/opposition will make — cite specific statutes\n2. Strength of each argument (1–10) with legal reasoning\n3. Precise counter-strategy under Kenya Constitution 2010 and relevant statutes\n4. Most likely outcome based on Kenyan court precedent\n5. My single greatest legal risk`
      : t;
    onSend(msg, mode);
    setInput('');
    setPredictMode(false);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const accentGreen = 'rgba(34,197,94,';
  const accentAmber = 'rgba(245,158,11,';
  const accent = isLawyer ? accentAmber : accentGreen;

  return (
    <div className="flex-shrink-0 px-4 pb-4 pt-2"
      style={{ background: 'rgba(5,8,14,0.4)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>

      {/* Chips row */}
      <div className="flex items-center gap-2 mb-2.5 flex-wrap">
        {/* Mode chip */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
          style={{ background: `${accent}0.08)`, border: `1px solid ${accent}0.2)`, color: isLawyer ? '#fcd34d' : '#4ade80' }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: isLawyer ? '#f59e0b' : '#22c55e' }} />
          {isLawyer ? 'Attorney Defense' : 'Political Intelligence'}
        </div>

        {/* Predict toggle — lawyer only */}
        {isLawyer && (
          <button onClick={() => setPredictMode(!predictMode)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all"
            style={{
              background: predictMode ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.04)',
              border: predictMode ? '1px solid rgba(168,85,247,0.35)' : '1px solid rgba(255,255,255,0.08)',
              color: predictMode ? '#c084fc' : 'rgba(255,255,255,0.35)',
            }}>
            <Target className="w-3 h-3" />
            {predictMode ? 'Predict DPP: ON' : 'Predict DPP'}
          </button>
        )}

        {/* News chip — political only */}
        {!isLawyer && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px]"
            style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', color: 'rgba(147,197,253,0.6)' }}>
            <Newspaper className="w-3 h-3" />
            Ask current events for live news
          </div>
        )}

        {/* Fetching news badge */}
        {isFetchingNews && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] text-blue-300/70"
            style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <Loader2 className="w-3 h-3 animate-spin" />
            Fetching live news…
          </div>
        )}
      </div>

      {/* Predict hint */}
      {predictMode && (
        <div className="mb-2.5 px-3 py-2.5 rounded-xl text-xs text-purple-300/80 leading-relaxed"
          style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.15)' }}>
          <Target className="w-3 h-3 inline mr-1.5 mb-0.5" />
          <strong>DPP Prediction:</strong> Describe your situation or what you plan to say in court — KenyaLex will predict exactly what the prosecution argues and how to counter each move.
        </div>
      )}

      {/* Input area */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: `1px solid ${accent}0.15)`,
          boxShadow: `0 0 0 0 ${accent}0)`,
          transition: 'box-shadow 0.2s ease',
        }}
        onFocus={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 3px ${accent}0.1)`; }}
        onBlur={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}>

        <textarea ref={textareaRef} value={input}
          onChange={e => setInput(e.target.value)} onKeyDown={onKey}
          placeholder={
            predictMode
              ? 'Describe what happened or what you plan to say in court…'
              : isLawyer
              ? 'Describe your situation in Kenya. What happened? What are you charged with?'
              : 'Ask about Kenya\'s government, constitution, political history, current events…'
          }
          disabled={busy}
          className="w-full bg-transparent text-white/85 placeholder-white/20 text-sm resize-none px-4 py-3.5 pr-14 leading-relaxed focus:outline-none min-h-[52px] max-h-[180px]"
          rows={1} />

        <button onClick={send} disabled={!input.trim() || busy}
          className="absolute right-2.5 bottom-2.5 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
          style={{
            background: input.trim() && !busy
              ? `linear-gradient(135deg, ${isLawyer ? '#d97706, #b45309' : '#16a34a, #15803d'})`
              : 'rgba(255,255,255,0.06)',
          }}>
          {busy
            ? <Loader2 className="w-4 h-4 animate-spin text-white/50" />
            : <Send className="w-4 h-4 text-white" />}
        </button>
      </div>

      <p className="text-[10px] text-white/18 text-center mt-2">
        <kbd className="font-sans px-1 py-0.5 rounded text-white/20" style={{ background: 'rgba(255,255,255,0.06)' }}>Enter</kbd>
        {' '}send · {' '}
        <kbd className="font-sans px-1 py-0.5 rounded text-white/20" style={{ background: 'rgba(255,255,255,0.06)' }}>Shift+Enter</kbd>
        {' '}new line · Powered by LLaMA 3.3 70B via Groq
      </p>
    </div>
  );
}
