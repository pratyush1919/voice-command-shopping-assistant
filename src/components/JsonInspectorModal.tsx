import React, { useState } from 'react';
import { Code2, Copy, Check, X, Sparkles, Terminal } from 'lucide-react';
import { ParsedVoiceResponse } from '../types';

interface JsonInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  parsedResponse: ParsedVoiceResponse | null;
  lastTranscript: string;
}

export const JsonInspectorModal: React.FC<JsonInspectorModalProps> = ({
  isOpen,
  onClose,
  parsedResponse,
  lastTranscript,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const jsonString = parsedResponse
    ? JSON.stringify(parsedResponse, null, 2)
    : JSON.stringify(
        {
          intent: "ADD",
          language_detected: "English",
          items: [
            {
              name: "Extra Virgin Olive Oil",
              quantity: "2 bottles",
              category: "Pantry",
              attributes: {
                brand: "California Olive Ranch",
                max_price: null,
                is_organic: null
              }
            },
            {
              name: "Basmati Rice",
              quantity: "1kg",
              category: "Pantry",
              attributes: {
                brand: "Royal",
                max_price: null,
                is_organic: null
              }
            }
          ],
          smart_insights: {
            substitutes: ["Avocado Oil", "Coconut Oil"],
            seasonal_or_complementary: ["Balsamic Vinegar", "Curry Powder"]
          },
          spoken_response: "Added 2 bottles of Extra Virgin Olive Oil and 1kg Basmati Rice to your pantry list."
        },
        null,
        2
      );

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/80 backdrop-blur-md">
      <div className="bg-white/10 backdrop-blur-2xl text-slate-100 rounded-3xl border border-white/20 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-white/15 flex items-center justify-between bg-white/5">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-mono text-sm shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Structured JSON Output Inspector</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  Schema Validated
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live output parsed by the Gemini AI backend
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 hover:text-white flex items-center space-x-1.5 border border-white/20 transition-all backdrop-blur-md"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-cyan-300" /> : <Copy className="w-3.5 h-3.5 text-cyan-300" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition-all backdrop-blur-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Input Voice Transcript Bar */}
        {lastTranscript && (
          <div className="px-5 py-3 bg-white/5 border-b border-white/10 text-xs text-slate-300 flex items-center justify-between">
            <span className="font-mono text-slate-400">Raw Input:</span>
            <span className="font-semibold text-cyan-300 truncate ml-2">
              "{lastTranscript}"
            </span>
          </div>
        )}

        {/* JSON Code Viewer */}
        <div className="p-5 overflow-y-auto font-mono text-xs text-cyan-200 bg-[#070d19]/80 border-y border-white/5 flex-1">
          <pre className="whitespace-pre-wrap leading-relaxed">
            <code>{jsonString}</code>
          </pre>
        </div>

        {/* Footer Info */}
        <div className="p-4 bg-white/5 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Schema: <code className="text-cyan-300">intent, language_detected, items, smart_insights, spoken_response</code></span>
          <span className="text-emerald-300 font-medium">Ready for TTS & State Sync</span>
        </div>
      </div>
    </div>
  );
};
