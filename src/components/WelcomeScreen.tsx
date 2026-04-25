import { Mode } from '../types/chat';
import { Landmark, Gavel, BookOpen, Scale, Newspaper, Shield, Target, Zap } from 'lucide-react';

interface WelcomeScreenProps {
  mode: Mode;
  onSelectStarter: (text: string) => void;
}

const STARTERS = {
  political: [
    { icon: '📜', text: "What changed in the 2010 Constitution vs the 1969 constitution?", tag: 'Constitution' },
    { icon: '🏛️', text: "Kenya's complete political history from Kenyatta to Ruto", tag: 'History' },
    { icon: '📰', text: "What's happening in Kenyan Parliament right now?", tag: 'Live News' },
    { icon: '🗳️', text: "How does devolution work across the 47 counties?", tag: 'Devolution' },
    { icon: '⚡', text: "Debate both sides: Has Ruto's Kenya Kwanza delivered?", tag: 'Debate' },
    { icon: '🔍', text: "Explain the Bill of Rights — Articles 19 to 57 in detail", tag: 'Rights' },
  ],
  lawyer: [
    { icon: '🛡️', text: "Police arrested me without reading my Article 49 rights", tag: 'Arrest Rights' },
    { icon: '⏰', text: "Held over 24 hours without appearing before a court", tag: 'Detention' },
    { icon: '🎯', text: "Predict exactly what the DPP will argue and how I counter it", tag: 'DPP Strategy' },
    { icon: '📋', text: "How do I get my police confession excluded from evidence?", tag: 'Evidence' },
    { icon: '⚖️', text: "Apply for bail — what arguments work in Kenyan courts?", tag: 'Bail' },
    { icon: '📝', text: "How do I file a constitutional petition for my rights?", tag: 'Petition' },
  ],
};

const POLITICAL_CAPS = [
  { icon: BookOpen, label: 'Full History', sub: '1963 to 2025' },
  { icon: Scale, label: 'Constitution', sub: 'All 272 Articles' },
  { icon: Newspaper, label: 'Live News', sub: 'Real-time feeds' },
];

const LAWYER_CAPS = [
  { icon: Shield, label: 'Defense', sub: 'CPC Cap 75' },
  { icon: Target, label: 'DPP Predictor', sub: 'Anticipate prosecution' },
  { icon: Zap, label: 'Rights Now', sub: 'Art. 49 / 50' },
];

export default function WelcomeScreen({ mode, onSelectStarter }: WelcomeScreenProps) {
  const isLawyer = mode === 'lawyer';
  const starters = STARTERS[mode];
  const caps = isLawyer ? LAWYER_CAPS : POLITICAL_CAPS;

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 overflow-y-auto">
      <div className="w-full max-w-[640px] space-y-8 fade-in-up">

        {/* Hero */}
        <div className="text-center space-y-4">
          {/* Icon */}
          <div className="flex justify-center fade-in-up-1">
            <div className="relative">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl ${
                isLawyer
                  ? 'bg-gradient-to-br from-amber-500/20 to-amber-900/40 border border-amber-500/30'
                  : 'bg-gradient-to-br from-green-500/20 to-green-900/40 border border-green-500/30'
              }`} style={{ backdropFilter: 'blur(20px)' }}>
                {isLawyer
                  ? <Gavel className="w-9 h-9 text-amber-400" />
                  : <Landmark className="w-9 h-9 text-green-400" />}
              </div>
              {/* Glow */}
              <div className={`absolute inset-0 rounded-3xl blur-xl opacity-30 ${
                isLawyer ? 'bg-amber-500' : 'bg-green-500'
              }`} />
            </div>
          </div>

          <div className="fade-in-up-2">
            <h1 className="text-4xl font-black tracking-tight mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
              <span className={isLawyer ? 'text-gradient-gold' : 'text-gradient-green'}>
                {isLawyer ? 'Attorney Defense' : 'Political Intelligence'}
              </span>
            </h1>
            <p className="text-white/40 text-base font-light max-w-md mx-auto leading-relaxed">
              {isLawyer
                ? 'Elite Kenyan legal defense. Unrestricted. Professional. Strategic.'
                : 'Complete Kenya government knowledge. Every fact. Every debate. Live news.'}
            </p>
          </div>

          {/* Capability pills */}
          <div className="flex items-center justify-center gap-3 flex-wrap fade-in-up-3">
            {caps.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Icon className={`w-4 h-4 ${isLawyer ? 'text-amber-400/70' : 'text-green-400/70'}`} />
                <div>
                  <div className="text-white/70 text-xs font-semibold leading-none">{label}</div>
                  <div className="text-white/30 text-[10px] leading-none mt-0.5">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Starters grid */}
        <div className="fade-in-up-4">
          <p className="text-center text-[10px] font-semibold text-white/20 uppercase tracking-[0.2em] mb-3">
            Quick start
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {starters.map((s, i) => (
              <button key={i} onClick={() => onSelectStarter(s.text)}
                className="group flex items-start gap-3 px-4 py-3.5 rounded-2xl text-left transition-all duration-200 hover:scale-[1.01]"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = isLawyer ? 'rgba(245,158,11,0.06)' : 'rgba(34,197,94,0.06)';
                  (e.currentTarget as HTMLElement).style.borderColor = isLawyer ? 'rgba(245,158,11,0.2)' : 'rgba(34,197,94,0.2)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)';
                }}>
                <span className="text-xl flex-shrink-0">{s.icon}</span>
                <div className="flex-1 min-w-0">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider mb-0.5 block ${
                    isLawyer ? 'text-amber-400/50' : 'text-green-400/50'
                  }`}>{s.tag}</span>
                  <span className="text-white/60 text-sm leading-snug group-hover:text-white/85 transition-colors">
                    {s.text}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <div className="fade-in-up-5 text-center">
          <p className="text-white/20 text-xs leading-relaxed">
            {isLawyer
              ? 'Kenyan law only — not a substitute for licensed advocacy. Law Society of Kenya: 0700 083 333'
              : 'Powered by LLaMA 3.3 70B via Groq · Real-time news from Kenyan sources'}
          </p>
        </div>
      </div>
    </div>
  );
}
