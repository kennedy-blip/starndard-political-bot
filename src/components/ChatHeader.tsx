import { useState } from 'react';
import { Mode, Message } from '../types/chat';
import { Landmark, Gavel, RotateCcw, Download, Copy, Check, Wifi, Loader2 } from 'lucide-react';

interface ChatHeaderProps {
  mode: Mode;
  messages: Message[];
  onNewChat: () => void;
  lastNewsSource?: string;
  isFetchingNews?: boolean;
}

export default function ChatHeader({ mode, messages, onNewChat, lastNewsSource, isFetchingNews }: ChatHeaderProps) {
  const [copied, setCopied] = useState(false);
  const isLawyer = mode === 'lawyer';

  const copy = async () => {
    const text = messages.filter(m => m.role !== 'system')
      .map(m => `[${m.role === 'user' ? 'YOU' : 'KENYALEX'}]\n${m.content}`).join('\n\n---\n\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    const text = messages.filter(m => m.role !== 'system')
      .map(m => `[${m.role === 'user' ? 'YOU' : 'KENYALEX'}]\n${m.content}`).join('\n\n---\n\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })),
      download: `kenyalex-${mode}-${Date.now()}.txt`,
    });
    a.click();
  };

  const exchangeCount = messages.filter(m => m.role === 'user').length;

  return (
    <header className="flex items-center justify-between px-5 py-3 flex-shrink-0"
      style={{ background: 'rgba(5,8,14,0.5)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Left */}
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
          isLawyer ? 'bg-amber-500/10 border border-amber-500/25' : 'bg-green-500/10 border border-green-500/25'
        }`}>
          {isLawyer
            ? <Gavel className="w-4 h-4 text-amber-400" />
            : <Landmark className="w-4 h-4 text-green-400" />}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-white/90 font-semibold text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>
              {isLawyer ? 'Attorney Defense' : 'Political Intelligence'}
            </h2>
            {/* Live dot */}
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
              isLawyer ? 'bg-amber-500/10 text-amber-400/80' : 'bg-green-500/10 text-green-400/80'
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isLawyer ? 'bg-amber-400' : 'bg-green-400'}`} />
              Live
            </div>
            {/* News indicator */}
            {isFetchingNews && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-blue-500/10 text-blue-400/80">
                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                Fetching news
              </div>
            )}
            {lastNewsSource && !isFetchingNews && (
              <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-green-500/8 text-green-400/60">
                <Wifi className="w-2.5 h-2.5" />
                Real-time
              </div>
            )}
          </div>
          <p className="text-white/30 text-[11px] mt-0.5">
            {isLawyer
              ? 'Constitution 2010 · Penal Code Cap 63 · CPC Cap 75 · DPP Strategy'
              : 'Kenya Gov · History · 47 Counties · Live News · Debate'}
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        {exchangeCount > 0 && (
          <span className="text-white/25 text-xs mr-2 hidden sm:block">{exchangeCount} exchange{exchangeCount !== 1 ? 's' : ''}</span>
        )}
        {messages.length > 0 && (
          <>
            <HeaderIconBtn onClick={copy} title="Copy conversation">
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            </HeaderIconBtn>
            <HeaderIconBtn onClick={download} title="Download"><Download className="w-3.5 h-3.5" /></HeaderIconBtn>
            <HeaderIconBtn onClick={onNewChat} title="New chat"><RotateCcw className="w-3.5 h-3.5" /></HeaderIconBtn>
          </>
        )}
        <div className="ml-1 px-2.5 py-1 rounded-full text-[10px] font-medium text-white/30"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>
          LLaMA 3.3 70B
        </div>
      </div>
    </header>
  );
}

function HeaderIconBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title}
      className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/8 transition-all duration-150">
      {children}
    </button>
  );
}
