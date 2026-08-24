import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Sparkles, RefreshCw, Globe, ArrowRight, CornerDownLeft, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ParsedVoiceResponse } from '../types';

interface VoiceCommandBarProps {
  onProcessCommand: (transcript: string) => Promise<void>;
  isLoading: boolean;
  lastParsed: ParsedVoiceResponse | null;
  selectedLanguage: string;
  onChangeLanguage: (lang: string) => void;
}

const PRESET_COMMANDS = [
  {
    label: '🛒 Add Multi-Items',
    command: 'Add 2 bottles of olive oil and 1kg basmati rice',
    desc: 'Quantity & Category parsing',
  },
  {
    label: '🇮🇳 Hinglish / Hindi',
    command: 'Mujhe 2 packet doodh aur 500g paneer chahiye',
    desc: 'Multilingual NLP translation',
  },
  {
    label: '🔍 Price Range Filter',
    command: 'Find toothpaste under $5',
    desc: 'Voice search with price filter',
  },
  {
    label: '🍎 Organic Search',
    command: 'Find organic honeycrisp apples',
    desc: 'Attribute extraction (is_organic)',
  },
  {
    label: '🔄 Remove & Suggest',
    command: 'Remove whole milk from my list',
    desc: 'Intent REMOVE + Substitutes',
  },
  {
    label: '🇪🇸 Spanish Command',
    command: 'Agrega dos aguacates y un kilo de plátanos',
    desc: 'Multilingual Spanish NLP',
  },
  {
    label: '💡 Smart Recommendations',
    command: 'Suggest healthy snacks and beverages for summer',
    desc: 'Intent SUGGEST + Seasonal',
  },
];

const LANGUAGE_OPTIONS = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'hi-IN', name: 'Hindi / Hinglish (IN)' },
  { code: 'es-ES', name: 'Spanish (ES)' },
  { code: 'fr-FR', name: 'French (FR)' },
  { code: 'de-DE', name: 'German (DE)' },
  { code: 'it-IT', name: 'Italian (IT)' },
];

export const VoiceCommandBar: React.FC<VoiceCommandBarProps> = ({
  onProcessCommand,
  isLoading,
  lastParsed,
  selectedLanguage,
  onChangeLanguage,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = selectedLanguage;

      recognition.onstart = () => {
        setIsRecording(true);
        setErrorMessage(null);
        setLiveTranscript('');
      };

      recognition.onresult = (event: any) => {
        let current = '';
        for (let i = 0; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        setLiveTranscript(current);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setErrorMessage('Microphone access was denied. Please allow microphone permissions in your browser.');
        } else if (event.error !== 'no-speech') {
          setErrorMessage(`Voice recognition error: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;

      return () => {
        try {
          recognition.abort();
        } catch (_) {}
      };
    } catch (e) {
      console.warn('Speech recognition init error:', e);
      setSpeechSupported(false);
    }
  }, [selectedLanguage]);

  // When recording stops and we have a final transcript, auto process
  useEffect(() => {
    if (!isRecording && liveTranscript.trim().length > 0) {
      const query = liveTranscript.trim();
      setManualText(query);
      onProcessCommand(query);
      setLiveTranscript('');
    }
  }, [isRecording, liveTranscript, onProcessCommand]);

  const toggleRecording = () => {
    if (!speechSupported) {
      setErrorMessage('Web Speech API is not supported in this browser. Please use the text input below.');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setErrorMessage(null);
      setLiveTranscript('');
      try {
        if (recognitionRef.current) {
          recognitionRef.current.lang = selectedLanguage;
          recognitionRef.current.start();
        }
      } catch (err: any) {
        console.warn('Recognition start error:', err);
        // Might already be active
        try {
          recognitionRef.current?.stop();
        } catch (_) {}
      }
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim() || isLoading) return;
    onProcessCommand(manualText.trim());
    setManualText('');
  };

  const handlePresetClick = (command: string) => {
    setManualText(command);
    onProcessCommand(command);
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl transition-all">
      {/* Top Bar: Title & Language Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Voice Command Center
            </h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 font-medium border border-cyan-400/30">
              Multilingual NLP
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Speak naturally to add, remove, update quantities, or search with price filters
          </p>
        </div>

        {/* Language selector */}
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <Globe className="w-3.5 h-3.5 text-cyan-300" />
          <select
            id="voice-language-select"
            value={selectedLanguage}
            onChange={(e) => onChangeLanguage(e.target.value)}
            className="text-xs font-medium text-slate-200 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400"
          >
            {LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Voice & Text Input Box */}
      <div className="space-y-6">
        <div className="relative flex flex-col items-center justify-center p-8 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden shadow-inner">
          {/* Animated Big Mic Button */}
          <div className="relative my-3">
            {isRecording && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0.8 }}
                animate={{ scale: [1, 1.4, 1], opacity: [0.8, 0.2, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full bg-rose-500/40 blur-md"
              />
            )}
            {isRecording && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0.6 }}
                animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut', delay: 0.3 }}
                className="absolute inset-0 rounded-full bg-rose-400/20 blur-lg"
              />
            )}

            <button
              id="btn-voice-mic"
              onClick={toggleRecording}
              disabled={isLoading}
              className={`relative z-10 w-20 h-20 rounded-full flex flex-col items-center justify-center transition-all duration-300 active:scale-95 border ${
                isRecording
                  ? 'bg-rose-500/90 text-white border-rose-400/60 shadow-[0_0_30px_rgba(244,63,94,0.7)]'
                  : 'bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-300 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.7)]'
              }`}
            >
              {isRecording ? (
                <MicOff className="w-8 h-8 animate-pulse text-white" />
              ) : (
                <Mic className="w-8 h-8 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              )}
            </button>
          </div>

          {/* Voice Prompt Instructions / Waveform */}
          <div className="text-center mt-3">
            {isRecording ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-1.5 h-8">
                  <span className="w-1.5 h-4 bg-cyan-400/60 rounded-full animate-pulse [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-8 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-12 bg-cyan-300 rounded-full animate-bounce [animation-delay:-0.45s] shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                  <span className="w-1.5 h-6 bg-cyan-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-10 bg-cyan-400/80 rounded-full animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-3 bg-cyan-400/40 rounded-full animate-pulse" />
                </div>
                <p className="text-sm font-semibold text-white">
                  Listening... Click microphone again when done speaking
                </p>
                {liveTranscript && (
                  <p className="text-base font-light italic text-cyan-200 bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-cyan-400/30 inline-block shadow-lg">
                    "{liveTranscript}"
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Tap microphone & speak, or type your command below
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Try: "Add 2 bottles of olive oil and 1kg basmati rice" or "Find toothpaste under $5"
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="p-3 bg-amber-500/20 border border-amber-400/40 backdrop-blur-md rounded-2xl text-xs text-amber-200 flex items-center justify-between">
            <span>{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-amber-200 hover:text-white font-bold ml-2"
            >
              ✕
            </button>
          </div>
        )}

        {/* Fallback Text Input */}
        <form onSubmit={handleManualSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <input
              id="input-voice-transcript-manual"
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Or type voice command (e.g. 'Add 2 bottles of milk and organic spinach')..."
              disabled={isLoading}
              className="w-full pl-4 pr-12 py-3.5 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400/80 transition-all shadow-inner"
            />
            {manualText && (
              <button
                type="button"
                onClick={() => setManualText('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-semibold px-1.5 py-0.5 rounded bg-white/10"
              >
                Clear
              </button>
            )}
          </div>
          <button
            id="btn-submit-manual-command"
            type="submit"
            disabled={!manualText.trim() || isLoading}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/40 text-white font-semibold text-sm flex items-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_rgba(34,211,238,0.25)] shrink-0 backdrop-blur-md"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-cyan-300" />
            ) : (
              <>
                <span>Parse</span>
                <CornerDownLeft className="w-3.5 h-3.5 text-cyan-300" />
              </>
            )}
          </button>
        </form>

        {/* Preset Voice Prompts Chips */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Quick Test Commands (Click to simulate voice input)
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {PRESET_COMMANDS.map((preset, idx) => (
              <button
                key={idx}
                id={`btn-preset-command-${idx}`}
                onClick={() => handlePresetClick(preset.command)}
                disabled={isLoading}
                title={preset.desc}
                className="group inline-flex items-center text-xs font-medium bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white px-3.5 py-2 rounded-xl border border-white/10 hover:border-cyan-400/40 backdrop-blur-md transition-all shadow-xs"
              >
                <span>{preset.label}</span>
                <ArrowRight className="w-3 h-3 ml-1.5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-cyan-300" />
              </button>
            ))}
          </div>
        </div>

        {/* Real-time Parsed Feedback Banner */}
        <AnimatePresence>
          {lastParsed && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-5 rounded-2xl bg-cyan-500/10 backdrop-blur-xl border border-cyan-400/30 text-white shadow-2xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center space-x-3">
                  <div className="p-2 rounded-xl bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 mt-0.5 sm:mt-0 shadow-[0_0_10px_rgba(34,211,238,0.3)]">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                        Intent: {lastParsed.intent}
                      </span>
                      <span className="text-white/30">•</span>
                      <span className="text-xs text-slate-300 font-medium">
                        Language: {lastParsed.language_detected}
                      </span>
                    </div>
                    <p className="text-base font-medium text-white italic mt-1">
                      "{lastParsed.spoken_response}"
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 self-end sm:self-auto text-xs text-cyan-200 bg-cyan-500/20 px-3 py-1.5 rounded-xl border border-cyan-400/30">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  <span>{lastParsed.items.length} item(s) processed</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
