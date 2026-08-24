import React, { useState } from 'react';
import { 
  Sparkles, 
  Clock, 
  Sun, 
  ArrowRightLeft, 
  Plus, 
  AlertCircle, 
  Check, 
  TrendingUp, 
  Tag
} from 'lucide-react';
import { HistoryProduct, SeasonalItem, SmartInsights } from '../types';

interface SmartSuggestionsProps {
  historyItems: HistoryProduct[];
  seasonalItems: SeasonalItem[];
  latestInsights: SmartInsights | null;
  onAddItem: (name: string, category: any, quantity?: string) => void;
  existingItemNames: string[];
}

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  historyItems,
  seasonalItems,
  latestInsights,
  onAddItem,
  existingItemNames,
}) => {
  const [activeTab, setActiveTab] = useState<'LOW_STOCK' | 'SEASONAL' | 'SUBSTITUTES'>('LOW_STOCK');

  const lowStockCount = historyItems.filter((i) => i.isLow).length;
  const substitutesCount = latestInsights?.substitutes?.length || 0;

  const isAlreadyInList = (name: string) => {
    return existingItemNames.some(
      (existing) => existing.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(existing.toLowerCase())
    );
  };

  return (
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden flex flex-col text-slate-100">
      {/* Suggestions Header & Tabs */}
      <div className="p-5 sm:p-6 border-b border-white/15 bg-white/5">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-9 h-9 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400">Smart Suggestions Hub</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Predictive reorders, seasonal specials & healthy substitutes
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
          <button
            id="tab-suggest-low-stock"
            onClick={() => setActiveTab('LOW_STOCK')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
              activeTab === 'LOW_STOCK'
                ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-rose-400" />
            <span className="truncate">Running Low</span>
            {lowStockCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500/80 text-white text-[10px] flex items-center justify-center font-bold border border-rose-400/40">
                {lowStockCount}
              </span>
            )}
          </button>

          <button
            id="tab-suggest-seasonal"
            onClick={() => setActiveTab('SEASONAL')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
              activeTab === 'SEASONAL'
                ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span className="truncate">Seasonal Deals</span>
          </button>

          <button
            id="tab-suggest-substitutes"
            onClick={() => setActiveTab('SUBSTITUTES')}
            className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
              activeTab === 'SUBSTITUTES'
                ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
            <span className="truncate">Substitutes</span>
            {substitutesCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-emerald-500/80 text-white text-[10px] flex items-center justify-center font-bold border border-emerald-400/40">
                {substitutesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-5 sm:p-6 flex-1 overflow-y-auto max-h-[420px] space-y-3.5">
        {/* Tab 1: Running Low & Frequent Reorders */}
        {activeTab === 'LOW_STOCK' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200 flex items-start space-x-2.5 backdrop-blur-md">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-amber-300">Reorder Prediction:</span> Based on your previous purchase cadence (every ~5-7 days), these items are likely depleted.
              </div>
            </div>

            {historyItems.map((hist) => {
              const alreadyAdded = isAlreadyInList(hist.name);
              return (
                <div
                  key={hist.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all backdrop-blur-md ${
                    hist.isLow
                      ? 'bg-rose-500/10 border-rose-400/30 hover:border-rose-400/60'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl drop-shadow">{hist.emoji}</span>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-semibold text-white">
                          {hist.name}
                        </span>
                        {hist.isLow && (
                          <span className="px-2 py-0.2 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30">
                            Low Stock
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Bought {hist.lastPurchasedDaysAgo} days ago • Usual: {hist.averageQuantity}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onAddItem(hist.name, hist.category, hist.averageQuantity)}
                    disabled={alreadyAdded}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all backdrop-blur-md ${
                      alreadyAdded
                        ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                        : 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/40 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="w-3 h-3 text-cyan-400" />
                        <span>In List</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Seasonal Recommendations */}
        {activeTab === 'SEASONAL' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-xs text-cyan-200 flex items-start space-x-2.5 backdrop-blur-md">
              <Sun className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-cyan-300">Summer Seasonal Specials:</span> Fresh seasonal harvest and trending recipe ingredients on discount.
              </div>
            </div>

            {seasonalItems.map((season) => {
              const alreadyAdded = isAlreadyInList(season.name);
              return (
                <div
                  key={season.id}
                  className="p-3.5 rounded-2xl border border-white/10 bg-white/5 hover:border-cyan-400/40 hover:bg-white/10 flex items-center justify-between gap-3 transition-all backdrop-blur-md shadow-lg"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl drop-shadow">{season.emoji}</span>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-semibold text-white">
                          {season.name}
                        </span>
                        <span className="px-2 py-0.2 rounded-md text-[10px] font-semibold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                          {season.tag}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-cyan-300">${season.price.toFixed(2)}</span>
                        {season.discount && (
                          <span className="text-rose-300 font-bold bg-rose-500/20 border border-rose-400/30 px-1.5 py-0.2 rounded text-[10px]">
                            {season.discount}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onAddItem(season.name, season.category, '1')}
                    disabled={alreadyAdded}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all backdrop-blur-md ${
                      alreadyAdded
                        ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                        : 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/40 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="w-3 h-3 text-cyan-400" />
                        <span>In List</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Substitutes & Complementary Items */}
        {activeTab === 'SUBSTITUTES' && (
          <div className="space-y-3.5">
            <div className="p-3 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-xs text-indigo-200 flex items-start space-x-2.5 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-indigo-300">AI Substitutes Engine:</span> Healthier alternatives, plant-based swaps, and recipe pairings tailored to your recent commands.
              </div>
            </div>

            {/* Current Active Substitutes */}
            {latestInsights?.substitutes && latestInsights.substitutes.length > 0 ? (
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
                  Suggested Substitutes:
                </span>
                {latestInsights.substitutes.map((sub, idx) => {
                  const alreadyAdded = isAlreadyInList(sub);
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-cyan-400/40 flex items-center justify-between gap-2 transition-all backdrop-blur-md"
                    >
                      <div className="flex items-center space-x-2.5">
                        <ArrowRightLeft className="w-4 h-4 text-cyan-300" />
                        <span className="text-xs font-semibold text-white">{sub}</span>
                      </div>
                      <button
                        onClick={() => onAddItem(sub, 'Pantry', '1')}
                        disabled={alreadyAdded}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all backdrop-blur-md ${
                          alreadyAdded
                            ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                            : 'bg-cyan-500/30 hover:bg-cyan-500/40 border border-cyan-400/40 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                        }`}
                      >
                        {alreadyAdded ? 'In List' : '+ Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                Speak or add an item (e.g. "Add whole milk" or "Add white sugar") to see AI substitute recommendations.
              </div>
            )}

            {/* Seasonal or Complementary Pairings */}
            {latestInsights?.seasonal_or_complementary && latestInsights.seasonal_or_complementary.length > 0 && (
              <div className="space-y-2.5 pt-3 border-t border-white/10">
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                  Pairing / Complementary Items:
                </span>
                {latestInsights.seasonal_or_complementary.map((comp, cIdx) => {
                  const alreadyAdded = isAlreadyInList(comp);
                  return (
                    <div
                      key={cIdx}
                      className="p-3.5 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-emerald-400/40 flex items-center justify-between gap-2 transition-all backdrop-blur-md"
                    >
                      <div className="flex items-center space-x-2.5">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-semibold text-white">{comp}</span>
                      </div>
                      <button
                        onClick={() => onAddItem(comp, 'Produce', '1')}
                        disabled={alreadyAdded}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all backdrop-blur-md ${
                          alreadyAdded
                            ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                            : 'bg-emerald-500/30 hover:bg-emerald-500/40 border border-emerald-400/40 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                        }`}
                      >
                        {alreadyAdded ? 'In List' : '+ Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
