import { useState } from 'react';
import { Mode } from '../types/chat';
import {
  Scale, Plus, ChevronLeft, ChevronRight,
  Settings, Trash2, Landmark, Gavel,
  Wifi, WifiOff, Loader2, MessageSquare,
} from 'lucide-react';

interface SidebarProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onNewChat: () => void;
  onClearChat: () => void;
  onChangeApiKey: () => void;
  messageCount: number;
  lastNewsSource?: string;
  isFetchingNews?: boolean;
}

const STARTERS: Record<Mode, { icon: string; text: string; tag: string }[]> = {
  political: [
    { icon: '📜', text: "What changed in the 2010 Constitution vs 1969?", tag: 'Constitution' },
    { icon: '🏛️', text: "Kenya's political history: Kenyatta to Ruto", tag: 'History' },
    { icon: '📰', text: "Latest news from Kenyan Parliament", tag: 'Live News' },
    { icon: '🗳️', text: "How do the 47 counties and devolution work?", tag: 'Devolution' },
    { icon: '⚡', text: "Has Ruto's Kenya Kwanza delivered? Debate both sides.", tag: 'Debate' },
    { icon: '🔍', text: "Explain the Bill of Rights — Articles 19 to 57", tag: 'Rights' },
    { icon: '⚖️', text: "What is the role of the Supreme Court in Kenya?", tag: 'Judiciary' },
    { icon: '🗺️', text: "Gen Z protests 2024 and Finance Bill — full breakdown", tag: 'Current' },
  ],
  lawyer: [
    { icon: '🛡️', text: "Police arrested me without stating Article 49 rights", tag: 'Arrest' },
    { icon: '⏰', text: "Held 36 hours without court appearance — constitutional?", tag: 'Detention' },
    { icon: '🎯', text: "Predict DPP prosecution strategy and counter-moves", tag: 'Strategy' },
    { icon: '📋', text: "Get my police station confession excluded from evidence", tag: 'Evidence' },
    { icon: '⚖️', text: "How do I apply for bail successfully in Kenya?", tag: 'Bail' },
    { icon: '📝', text: "File a constitutional petition for rights violation", tag: 'Petition' },
    { icon: '🔍', text: "Challenging an illegal search and seizure by police", tag: '4th Right' },
    { icon: '💼', text: "Charged with robbery with violence — my defense?", tag: 'Defense' },
  ],
};

export default function Sidebar({
  mode, onModeChange, onNewChat, onClearChat,
  onChangeApiKey, messageCount, lastNewsSource, isFetchingNews,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const isLawyer = mode === 'lawyer';
  const accentColor = isLawyer ? 'amber' : 'green';

  return (
    <aside className={`relative flex flex-col h-full transition-all duration-300 ease-in-out flex-shrink-0 ${collapsed ? 'w-[60px]' : 'w-[260px]'}`}
      style={{ background: 'rgba(5, 8, 14, 0.6)', backdropFilter: 'blur(24px)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Collapse btn */}
      <button onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[72px] z-20 w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
        style={{ background: 'rgba(20,25,35,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}>
        {collapsed
          ? <ChevronRight className="w-3 h-3 text-white/50" />
          : <ChevronLeft className="w-3 h-3 text-white/50" />}
      </button>

      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 ${collapsed ? 'justify-center px-3' : ''}`}
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 relative"
          style={{ background: 'linear-gradient(135deg, #16a34a, #166534)', boxShadow: '0 0 16px rgba(34,197,94,0.3)' }}>
          <Scale className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-white font-bold text-sm tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>KenyaLex</div>
            <div className="text-green-400/60 text-[10px] tracking-[0.2em] uppercase">AI · Kenya</div>
          </div>
        )}
      </div>

      {/* Collapsed icons only */}
      {collapsed && (
        <div className="flex flex-col items-center gap-2 py-4 flex-1">
          <SidebarIconBtn
            active={!isLawyer} icon={<Landmark className="w-4 h-4" />}
            color="green" label="Political"
            onClick={() => { onModeChange('political'); setCollapsed(false); }} />
          <SidebarIconBtn
            active={isLawyer} icon={<Gavel className="w-4 h-4" />}
            color="amber" label="Lawyer"
            onClick={() => { onModeChange('lawyer'); setCollapsed(false); }} />
          <div className="h-px w-8 my-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <SidebarIconBtn active={false} icon={<Plus className="w-4 h-4" />} color="none" label="New" onClick={onNewChat} />
          <SidebarIconBtn active={false} icon={<Settings className="w-4 h-4" />} color="none" label="Settings" onClick={onChangeApiKey} />
        </div>
      )}

      {/* Full sidebar content */}
      {!collapsed && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">

            {/* Mode toggle */}
            <div className="rounded-xl overflow-hidden mb-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <ModeBtn active={!isLawyer} color="green" icon={<Landmark className="w-3.5 h-3.5" />}
                label="Political Intelligence" sub="Govt · History · Debate"
                onClick={() => onModeChange('political')} />
              <div className="h-px mx-3" style={{ background: 'rgba(255,255,255,0.05)' }} />
              <ModeBtn active={isLawyer} color="amber" icon={<Gavel className="w-3.5 h-3.5" />}
                label="Attorney Defense" sub="Rights · Strategy · Law"
                onClick={() => onModeChange('lawyer')} />
            </div>

            {/* Live news indicator */}
            <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all ${
              isFetchingNews ? 'text-blue-400' : lastNewsSource ? 'text-green-400/70' : 'text-white/25'
            }`} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              {isFetchingNews
                ? <><Loader2 className="w-3 h-3 animate-spin flex-shrink-0" /><span>Fetching live news…</span></>
                : lastNewsSource
                ? <><Wifi className="w-3 h-3 flex-shrink-0" /><span className="truncate">Live: {lastNewsSource}</span></>
                : <><WifiOff className="w-3 h-3 flex-shrink-0" /><span>Ask about current events</span></>
              }
            </div>

            {/* Action buttons */}
            <div className="space-y-1">
              <ActionBtn icon={<Plus className="w-3.5 h-3.5" />} label="New Conversation" onClick={onNewChat} />
              {messageCount > 0 && (
                <ActionBtn icon={<Trash2 className="w-3.5 h-3.5" />} label="Clear History" onClick={onClearChat} danger />
              )}
              <ActionBtn icon={<Settings className="w-3.5 h-3.5" />} label="API Keys & Settings" onClick={onChangeApiKey} />
            </div>

            {/* Divider */}
            <div className="h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />

            {/* Quick starters */}
            <div>
              <p className="text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] px-1 mb-2">
                Quick starters
              </p>
              <div className="space-y-0.5">
                {STARTERS[mode].map((s, i) => (
                  <button key={i}
                    onClick={() => window.dispatchEvent(new CustomEvent('setInput', { detail: s.text }))}
                    className="w-full text-left group flex items-start gap-2 px-2.5 py-2 rounded-lg text-white/45 hover:text-white/80 hover:bg-white/5 transition-all duration-150">
                    <span className="text-sm flex-shrink-0 mt-px">{s.icon}</span>
                    <span className="text-xs leading-snug line-clamp-2">{s.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="rounded-lg px-3 py-2.5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-1.5 mb-1">
                <MessageSquare className="w-3 h-3 text-white/20" />
                <span className="text-[10px] text-white/25 uppercase tracking-wider">Disclaimer</span>
              </div>
              <p className="text-[10px] text-white/30 leading-relaxed">
                Legal information only. For representation contact{' '}
                <span className={`text-${accentColor}-400/60`}>Law Society of Kenya: 0700 083 333</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

function ModeBtn({ active, color, icon, label, sub, onClick }: {
  active: boolean; color: string; icon: React.ReactNode;
  label: string; sub: string; onClick: () => void;
}) {
  const activeStyles: Record<string, string> = {
    green: 'text-green-300',
    amber: 'text-amber-300',
  };
  const activeBg: Record<string, string> = {
    green: 'rgba(34,197,94,0.08)',
    amber: 'rgba(245,158,11,0.08)',
  };
  const dotColor: Record<string, string> = {
    green: 'bg-green-400',
    amber: 'bg-amber-400',
  };
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-2.5 transition-all duration-200 text-left"
      style={{ background: active ? activeBg[color] : 'transparent' }}>
      <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-colors ${active ? activeStyles[color] : 'text-white/25'}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-xs font-semibold leading-none mb-0.5 transition-colors ${active ? activeStyles[color] : 'text-white/40'}`}>{label}</div>
        <div className="text-[10px] text-white/25 leading-none">{sub}</div>
      </div>
      {active && <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColor[color]} animate-pulse`} />}
    </button>
  );
}

function ActionBtn({ icon, label, onClick, danger }: {
  icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean;
}) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-150 ${
        danger
          ? 'text-white/30 hover:text-red-400/70 hover:bg-red-900/10'
          : 'text-white/35 hover:text-white/65 hover:bg-white/5'
      }`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function SidebarIconBtn({ active, icon, color, label, onClick }: {
  active: boolean; icon: React.ReactNode; color: string; label: string; onClick: () => void;
}) {
  const activeStyles: Record<string, string> = {
    green: 'text-green-400 bg-green-500/15',
    amber: 'text-amber-400 bg-amber-500/15',
    none: 'text-white/50 hover:text-white/70',
  };
  return (
    <button onClick={onClick} title={label}
      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${active ? activeStyles[color] : activeStyles['none']}`}>
      {icon}
    </button>
  );
}
