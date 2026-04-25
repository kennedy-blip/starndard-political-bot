import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types/chat';
import { Scale, Loader2 } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isLawyer = message.mode === 'lawyer';
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.opacity = '0';
      ref.current.style.transform = 'translateY(10px)';
      requestAnimationFrame(() => {
        if (ref.current) {
          ref.current.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          ref.current.style.opacity = '1';
          ref.current.style.transform = 'translateY(0)';
        }
      });
    }
  }, []);

  if (isUser) {
    return (
      <div ref={ref} className="flex justify-end mb-5">
        <div className="max-w-[78%] sm:max-w-[65%]">
          <div className="px-4 py-3 rounded-2xl rounded-br-sm text-sm text-white/90 leading-relaxed"
            style={{
              background: isLawyer
                ? 'linear-gradient(135deg, rgba(180,83,9,0.6), rgba(120,53,15,0.5))'
                : 'linear-gradient(135deg, rgba(22,101,52,0.6), rgba(20,83,45,0.5))',
              border: isLawyer ? '1px solid rgba(245,158,11,0.2)' : '1px solid rgba(34,197,94,0.2)',
              backdropFilter: 'blur(12px)',
            }}>
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <p className="text-[10px] text-white/20 text-right mt-1 pr-1">
            {formatTime(message.timestamp)}
          </p>
        </div>
      </div>
    );
  }

  // Assistant
  return (
    <div ref={ref} className="flex justify-start mb-5 gap-3">
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 ${
        isLawyer ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-green-500/10 border border-green-500/20'
      }`}>
        <Scale className={`w-3.5 h-3.5 ${isLawyer ? 'text-amber-400' : 'text-green-400'}`} />
      </div>

      <div className="flex-1 min-w-0 max-w-[85%]">
        {/* Bubble */}
        <div className="px-5 py-4 rounded-2xl rounded-tl-sm"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            backdropFilter: 'blur(16px)',
          }}>
          {message.isStreaming && message.content === '' ? (
            <div className="flex items-center gap-2 py-1">
              <Loader2 className={`w-4 h-4 animate-spin ${isLawyer ? 'text-amber-400' : 'text-green-400'}`} />
              <span className="text-white/30 text-xs italic">Analyzing…</span>
            </div>
          ) : (
            <div className={`chat-prose ${isLawyer ? 'chat-prose-lawyer' : ''}`}>
              <ReactMarkdown>{message.content}</ReactMarkdown>
              {message.isStreaming && (
                <span className={`inline-block w-0.5 h-4 ml-px rounded-full animate-pulse ${
                  isLawyer ? 'bg-amber-400' : 'bg-green-400'
                }`} />
              )}
            </div>
          )}
        </div>

        {!message.isStreaming && message.content && (
          <p className="text-[10px] text-white/20 mt-1 pl-1">{formatTime(message.timestamp)}</p>
        )}
      </div>
    </div>
  );
}

function formatTime(d: Date) {
  return new Date(d).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi' });
}
