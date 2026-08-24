import React from 'react';
import { Volume2, VolumeX, Sparkles, FileText, Code2, Mic, Bot } from 'lucide-react';

interface HeaderProps {
  ttsEnabled: boolean;
  onToggleTts: () => void;
  onOpenDoc: () => void;
  onOpenJson: () => void;
  isListening: boolean;
  activeLanguage: string;
}

export const Header: React.FC<HeaderProps> = ({
  ttsEnabled,
  onToggleTts,
  onOpenDoc,
  onOpenJson,
  isListening,
  activeLanguage,
}) => {
  return (
    <header className="border-b border-white/15 bg-white/10 backdrop-blur-xl sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Identity */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            <Bot className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>VoiceIntelligence</span>
                <span className="text-cyan-400 opacity-90 text-sm font-semibold">v4.0</span>
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Voice-based shopping list with smart suggestions & multilingual NLP
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Status Indicator */}
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                isListening ? 'bg-rose-400 animate-ping' : 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]'
              }`}
            />
            <span className="font-medium">
              {isListening ? `Listening (${activeLanguage})...` : 'Voice Ready'}
            </span>
          </div>

          {/* TTS Audio Speech Toggle */}
          <button
            id="btn-toggle-tts"
            onClick={onToggleTts}
            title={ttsEnabled ? 'Spoken TTS feedback enabled (Click to mute)' : 'Spoken TTS feedback muted (Click to unmute)'}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center space-x-1.5 transition-all backdrop-blur-md ${
              ttsEnabled
                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.2)] hover:bg-cyan-500/30'
                : 'bg-white/10 text-slate-400 border-white/20 hover:bg-white/15'
            }`}
          >
            {ttsEnabled ? <Volume2 className="w-4 h-4 text-cyan-300" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{ttsEnabled ? 'Voice On' : 'Voice Off'}</span>
          </button>

          {/* JSON Inspector */}
          <button
            id="btn-open-json-inspector"
            onClick={onOpenJson}
            title="Inspect parsed JSON schema"
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-slate-200 transition-all flex items-center space-x-1.5 text-xs font-medium backdrop-blur-md shadow-xs"
          >
            <Code2 className="w-4 h-4 text-cyan-300" />
            <span className="hidden sm:inline">JSON Schema</span>
          </button>

          {/* Technical Assessment Brief */}
          <button
            id="btn-open-assessment-doc"
            onClick={onOpenDoc}
            title="Technical assessment overview & approach"
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/40 text-white transition-all flex items-center space-x-1.5 text-xs font-medium shadow-[0_0_15px_rgba(34,211,238,0.25)]"
          >
            <FileText className="w-4 h-4 text-cyan-300" />
            <span className="hidden sm:inline">Approach Doc</span>
          </button>
        </div>
      </div>
    </header>
  );
};
