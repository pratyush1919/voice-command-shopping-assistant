import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Tag, 
  DollarSign, 
  Leaf, 
  Plus, 
  Check, 
  SlidersHorizontal, 
  X,
  Sparkles
} from 'lucide-react';
import { CatalogProduct, CategoryType } from '../types';

interface VoiceSearchResultsProps {
  catalog: CatalogProduct[];
  searchQuery: string;
  maxPriceFilter: number | null;
  organicFilter: boolean | null;
  brandFilter: string | null;
  onAddItemToList: (product: CatalogProduct) => void;
  onClose: () => void;
  existingItemNames: string[];
}

export const VoiceSearchResults: React.FC<VoiceSearchResultsProps> = ({
  catalog,
  searchQuery,
  maxPriceFilter,
  organicFilter,
  brandFilter,
  onAddItemToList,
  onClose,
  existingItemNames,
}) => {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [localMaxPrice, setLocalMaxPrice] = useState<number | null>(maxPriceFilter);
  const [localOrganicOnly, setLocalOrganicOnly] = useState<boolean>(organicFilter || false);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filteredProducts = useMemo(() => {
    return catalog.filter((product) => {
      // Query match (name, description, brand, category)
      if (localQuery.trim()) {
        const q = localQuery.toLowerCase();
        const matchesText =
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.brand.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      // Max price filter
      if (localMaxPrice !== null && product.price > localMaxPrice) {
        return false;
      }

      // Organic filter
      if (localOrganicOnly && !product.is_organic) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'ALL' && product.category !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [catalog, localQuery, localMaxPrice, localOrganicOnly, selectedCategory]);

  const isAlreadyInList = (name: string) => {
    return existingItemNames.some(
      (existing) => existing.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(existing.toLowerCase())
    );
  };

  return (
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden flex flex-col transition-all text-slate-100">
      {/* Header */}
      <div className="p-5 sm:p-6 border-b border-white/15 bg-white/5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            <Search className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400">Voice-Activated Search</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                {filteredProducts.length} Results
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Filtered by voice parameters: price range, brand, & organic criteria
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition-all backdrop-blur-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Controls Bar */}
      <div className="p-4 bg-white/5 border-b border-white/10 flex flex-wrap items-center gap-2.5 text-xs backdrop-blur-md">
        {/* Search input */}
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cyan-300" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Search items or brand..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-white/20 bg-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 backdrop-blur-md"
          />
        </div>

        {/* Price filter pills */}
        <div className="flex items-center space-x-1">
          <span className="text-slate-400 text-[11px] font-medium mr-1">Price:</span>
          <button
            onClick={() => setLocalMaxPrice(null)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all backdrop-blur-md ${
              localMaxPrice === null
                ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setLocalMaxPrice(5)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all backdrop-blur-md ${
              localMaxPrice === 5
                ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50 shadow-[0_0_10px_rgba(245,158,11,0.3)] font-bold'
                : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            &lt; $5
          </button>
          <button
            onClick={() => setLocalMaxPrice(10)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all backdrop-blur-md ${
              localMaxPrice === 10
                ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50 shadow-[0_0_10px_rgba(245,158,11,0.3)] font-bold'
                : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            &lt; $10
          </button>
        </div>

        {/* Organic Toggle */}
        <button
          onClick={() => setLocalOrganicOnly(!localOrganicOnly)}
          className={`px-3 py-1 rounded-lg text-[11px] font-medium flex items-center space-x-1 transition-all backdrop-blur-md ${
            localOrganicOnly
              ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/50 shadow-[0_0_10px_rgba(16,185,129,0.3)] font-bold'
              : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Leaf className="w-3 h-3 mr-0.5" />
          <span>Organic Only</span>
        </button>
      </div>

      {/* Results List */}
      <div className="p-5 sm:p-6 overflow-y-auto max-h-[380px] space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-xs">
            No matching products found. Try adjusting the search query or price limit.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredProducts.map((product) => {
              const alreadyAdded = isAlreadyInList(product.name);
              return (
                <div
                  key={product.id}
                  className="p-4 rounded-2xl border border-white/10 bg-white/5 hover:border-cyan-400/40 hover:bg-white/10 transition-all flex flex-col justify-between backdrop-blur-md shadow-lg"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-2.5">
                        <span className="text-2xl drop-shadow">{product.imageEmoji}</span>
                        <div>
                          <h4 className="text-xs font-semibold text-white leading-tight">
                            {product.name}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {product.brand} • {product.category}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-cyan-300 bg-white/10 px-2 py-0.5 rounded-lg border border-white/20">
                        ${product.price.toFixed(2)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1">
                      {product.is_organic && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          Organic
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/10 text-slate-300 border border-white/10">
                        per {product.unit}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-end">
                    <button
                      onClick={() => onAddItemToList(product)}
                      disabled={alreadyAdded}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all backdrop-blur-md ${
                        alreadyAdded
                          ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                          : 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/40 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                      }`}
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Already In List</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Shopping List</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
