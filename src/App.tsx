import { useState, useEffect, useRef } from 'react';
import { Mode, Message } from './types/chat';
import { useGroqChat } from './hooks/useGroqChat';
import ApiKeyModal from './components/ApiKeyModal';
import Sidebar from './components/Sidebar';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
import WelcomeScreen from './components/WelcomeScreen';
import ChatHeader from './components/ChatHeader';
import { AlertCircle, X } from 'lucide-react';

const S = {
  GROQ: 'kenyalex_groq',
  GNEWS: 'kenyalex_gnews',
  NEWSAPI: 'kenyalex_newsapi',
};

export default function App() {
  const [groqKey, setGroqKey] = useState(() => localStorage.getItem(S.GROQ) || '');
  const [gNewsKey, setGNewsKey] = useState(() => localStorage.getItem(S.GNEWS) || '');
  const [newsApiKey, setNewsApiKey] = useState(() => localStorage.getItem(S.NEWSAPI) || '');
  const [showModal, setShowModal] = useState(!localStorage.getItem(S.GROQ));
  const [mode, setMode] = useState<Mode>('political');
  const [history, setHistory] = useState<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    messages, setMessages, isLoading, isFetchingNews,
    error, sendMessage, clearMessages, setError, lastNewsSource,
  } = useGroqChat(groqKey, gNewsKey, newsApiKey);

  // Auto-scroll
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSubmit = (gKey: string, gnKey: string, naKey: string) => {
    setGroqKey(gKey); setGNewsKey(gnKey); setNewsApiKey(naKey);
    localStorage.setItem(S.GROQ, gKey);
    localStorage.setItem(S.GNEWS, gnKey);
    localStorage.setItem(S.NEWSAPI, naKey);
    setShowModal(false);
  };

  const handleModeChange = (m: Mode) => {
    setMode(m);
    if (messages.length > 0) {
      const note: Message = {
        id: Math.random().toString(36).slice(2),
        role: 'assistant',
        content: `*Switched to **${m === 'lawyer' ? '⚖️ Attorney Defense Mode' : '🏛️ Political Intelligence Mode'}***`,
        timestamp: new Date(),
        mode: m,
      };
      setMessages(p => [...p, note]);
      setHistory(p => [...p, note]);
    }
  };

  const handleNew = () => { clearMessages(); setHistory([]); };

  const handleSend = async (content: string, msgMode: Mode) => {
    const result = await sendMessage(content, msgMode, history);
    if (result) setHistory(result);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden relative">
      {/* ── Global background ── */}
      <div className="fixed inset-0 -z-10">
        <img src="/images/bg-main.jpg" className="w-full h-full object-cover" alt="" />
        <div className="absolute inset-0" style={{ background: 'rgba(2,4,8,0.88)' }} />
        {/* Ambient orbs */}
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] rounded-full opacity-15 blur-[120px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, #16a34a 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-1/3 w-[500px] h-[500px] rounded-full opacity-10 blur-[100px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, #dc2626 0%, transparent 70%)' }} />
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] rounded-full opacity-8 blur-[100px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, #1d4ed8 0%, transparent 70%)' }} />
      </div>

      {/* Modal */}
      {showModal && (
        <ApiKeyModal
          onSubmit={handleSubmit}
          initialGroqKey={groqKey}
          initialGNewsKey={gNewsKey}
          initialNewsApiKey={newsApiKey}
        />
      )}

      {/* Layout */}
      <Sidebar
        mode={mode}
        onModeChange={handleModeChange}
        onNewChat={handleNew}
        onClearChat={handleNew}
        onChangeApiKey={() => setShowModal(true)}
        messageCount={messages.length}
        lastNewsSource={lastNewsSource}
        isFetchingNews={isFetchingNews}
      />

      {/* Main panel */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ChatHeader
          mode={mode}
          messages={messages}
          onNewChat={handleNew}
          lastNewsSource={lastNewsSource}
          isFetchingNews={isFetchingNews}
        />

        {/* Message area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
          {messages.length === 0
            ? <WelcomeScreen mode={mode} onSelectStarter={t => window.dispatchEvent(new CustomEvent('setInput', { detail: t }))} />
            : (
              <div className="max-w-3xl mx-auto px-4 py-6">
                {messages.map(m => <MessageBubble key={m.id} message={m} />)}
                <div ref={bottomRef} />
              </div>
            )
          }
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mb-2 px-4 py-3 rounded-2xl flex items-start gap-3"
            style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', backdropFilter: 'blur(12px)' }}>
            <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-red-300 text-sm font-medium">Error</p>
              <p className="text-red-400/70 text-xs mt-0.5 leading-relaxed">{error}</p>
              {(error.includes('API') || error.includes('401')) && (
                <button onClick={() => setShowModal(true)} className="text-red-300/80 text-xs underline mt-1 hover:text-red-200">
                  Update API Keys
                </button>
              )}
            </div>
            <button onClick={() => setError(null)} className="text-red-400/50 hover:text-red-300 transition-colors flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <ChatInput onSend={handleSend} isLoading={isLoading} isFetchingNews={isFetchingNews} mode={mode} />
      </div>
    </div>
  );
}
