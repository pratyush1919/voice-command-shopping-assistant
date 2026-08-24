import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { VoiceCommandBar } from './components/VoiceCommandBar';
import { ShoppingListView } from './components/ShoppingListView';
import { SmartSuggestions } from './components/SmartSuggestions';
import { SpendingTrendsChart } from './components/SpendingTrendsChart';
import { VoiceSearchResults } from './components/VoiceSearchResults';
import { JsonInspectorModal } from './components/JsonInspectorModal';
import { AssessmentDocModal } from './components/AssessmentDocModal';
import { 
  MOCK_CATALOG, 
  MOCK_PURCHASE_HISTORY, 
  MOCK_SEASONAL_RECOMMENDATIONS 
} from './data/mockCatalog';
import { 
  ShoppingItem, 
  ParsedVoiceResponse, 
  CatalogProduct, 
  CategoryType 
} from './types';

const INITIAL_SHOPPING_LIST: ShoppingItem[] = [
  {
    id: 'item-1',
    name: 'Extra Virgin Olive Oil',
    quantity: '2 bottles',
    category: 'Pantry',
    attributes: {
      brand: 'California Olive Ranch',
      max_price: null,
      is_organic: null,
    },
    checked: false,
    addedAt: new Date().toISOString(),
    substitutes: ['Avocado Oil', 'Coconut Oil'],
  },
  {
    id: 'item-2',
    name: 'Organic Honeycrisp Apples',
    quantity: '1 lb',
    category: 'Produce',
    attributes: {
      brand: 'Stemilt Organic',
      max_price: null,
      is_organic: true,
    },
    checked: false,
    addedAt: new Date().toISOString(),
    substitutes: ['Organic Pears', 'Bananas'],
  },
  {
    id: 'item-3',
    name: 'Horizon Whole Milk',
    quantity: '1 gallon',
    category: 'Dairy',
    attributes: {
      brand: 'Horizon Organic',
      max_price: null,
      is_organic: true,
    },
    checked: true,
    addedAt: new Date().toISOString(),
    substitutes: ['Almond Breeze Almond Milk', 'Oatly Oat Milk'],
  },
];

export default function App() {
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(() => {
    try {
      const saved = localStorage.getItem('voice_shopping_list');
      return saved ? JSON.parse(saved) : INITIAL_SHOPPING_LIST;
    } catch {
      return INITIAL_SHOPPING_LIST;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastParsedResponse, setLastParsedResponse] = useState<ParsedVoiceResponse | null>(null);

  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchParams, setSearchParams] = useState<{
    query: string;
    maxPrice: number | null;
    isOrganic: boolean | null;
    brand: string | null;
  }>({
    query: '',
    maxPrice: null,
    isOrganic: null,
    brand: null,
  });

  // Modals
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);

  // Persist Shopping list to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('voice_shopping_list', JSON.stringify(shoppingList));
    } catch (e) {
      console.warn('Storage sync error:', e);
    }
  }, [shoppingList]);

  // TTS Speech Synthesis Helper
  const speakResponse = useCallback((text: string) => {
    if (!ttsEnabled || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
    }
  }, [ttsEnabled]);

  // Process natural language voice command via server-side Gemini API
  const handleProcessCommand = async (transcript: string) => {
    setIsLoading(true);
    setLastTranscript(transcript);

    try {
      const response = await fetch('/api/parse-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          currentList: shoppingList,
          userHistory: MOCK_PURCHASE_HISTORY,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data: ParsedVoiceResponse = await response.json();
      setLastParsedResponse(data);

      // Execute intent logic
      if (data.intent === 'ADD') {
        const newItems: ShoppingItem[] = data.items.map((item, idx) => ({
          id: `item-${Date.now()}-${idx}`,
          name: item.name,
          quantity: item.quantity || '1',
          category: item.category || 'Pantry',
          attributes: {
            brand: item.attributes?.brand || null,
            max_price: item.attributes?.max_price || null,
            is_organic: item.attributes?.is_organic || null,
          },
          checked: false,
          addedAt: new Date().toISOString(),
          originalLanguage: data.language_detected,
          substitutes: data.smart_insights?.substitutes || [],
        }));

        setShoppingList((prev) => [...prev, ...newItems]);
      } else if (data.intent === 'REMOVE') {
        const removeNames = data.items.map((i) => i.name.toLowerCase());
        setShoppingList((prev) =>
          prev.filter((existing) => {
            const matches = removeNames.some(
              (rn) =>
                existing.name.toLowerCase().includes(rn) ||
                rn.includes(existing.name.toLowerCase())
            );
            return !matches;
          })
        );
      } else if (data.intent === 'UPDATE') {
        if (data.items.length > 0) {
          const target = data.items[0];
          setShoppingList((prev) =>
            prev.map((item) => {
              if (
                item.name.toLowerCase().includes(target.name.toLowerCase()) ||
                target.name.toLowerCase().includes(item.name.toLowerCase())
              ) {
                return {
                  ...item,
                  quantity: target.quantity || item.quantity,
                  attributes: {
                    ...item.attributes,
                    brand: target.attributes?.brand ?? item.attributes.brand,
                    max_price: target.attributes?.max_price ?? item.attributes.max_price,
                    is_organic: target.attributes?.is_organic ?? item.attributes.is_organic,
                  },
                };
              }
              return item;
            })
          );
        }
      } else if (data.intent === 'SEARCH') {
        const firstItem = data.items[0];
        setSearchParams({
          query: firstItem ? firstItem.name : transcript,
          maxPrice: firstItem?.attributes?.max_price || null,
          isOrganic: firstItem?.attributes?.is_organic || null,
          brand: firstItem?.attributes?.brand || null,
        });
        setIsSearchOpen(true);
      }

      // Voice Spoken Feedback
      if (data.spoken_response) {
        speakResponse(data.spoken_response);
      }
    } catch (err: any) {
      console.error('Command processing error:', err);
      // Fallback simple addition if API fails
      const fallbackItem: ShoppingItem = {
        id: `item-${Date.now()}`,
        name: transcript.replace(/(?:add|buy|get|need)\s+/i, '').trim() || 'Item',
        quantity: '1',
        category: 'Pantry',
        attributes: { brand: null, max_price: null, is_organic: null },
        checked: false,
        addedAt: new Date().toISOString(),
      };
      setShoppingList((prev) => [...prev, fallbackItem]);
      speakResponse(`Added ${fallbackItem.name} to your shopping list.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Item list actions
  const handleToggleItem = (id: string) => {
    setShoppingList((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const handleDeleteItem = (id: string) => {
    setShoppingList((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateQuantity = (id: string, newQty: string | number) => {
    setShoppingList((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: newQty } : i))
    );
  };

  const handleClearCompleted = () => {
    setShoppingList((prev) => prev.filter((i) => !i.checked));
  };

  const handleClearAll = () => {
    setShoppingList([]);
  };

  // Swap substitute handler
  const handleSwapSubstitute = (originalId: string, substituteName: string) => {
    setShoppingList((prev) =>
      prev.map((item) => {
        if (item.id === originalId) {
          return {
            ...item,
            name: substituteName,
            substitutes: [],
          };
        }
        return item;
      })
    );
    speakResponse(`Swapped for ${substituteName}.`);
  };

  // Add from Smart Suggestions / Catalog
  const handleAddDirectItem = (name: string, category: CategoryType, quantity: string = '1') => {
    const newItem: ShoppingItem = {
      id: `item-${Date.now()}`,
      name,
      quantity,
      category,
      attributes: {
        brand: null,
        max_price: null,
        is_organic: name.toLowerCase().includes('organic'),
      },
      checked: false,
      addedAt: new Date().toISOString(),
    };
    setShoppingList((prev) => [...prev, newItem]);
    speakResponse(`Added ${name} to your list.`);
  };

  const handleAddCatalogProduct = (product: CatalogProduct) => {
    const newItem: ShoppingItem = {
      id: `item-${Date.now()}`,
      name: product.name,
      quantity: `1 ${product.unit}`,
      category: product.category,
      attributes: {
        brand: product.brand,
        max_price: product.price,
        is_organic: product.is_organic,
      },
      checked: false,
      addedAt: new Date().toISOString(),
    };
    setShoppingList((prev) => [...prev, newItem]);
    speakResponse(`Added ${product.name} to your shopping list.`);
  };

  const existingNames = shoppingList.map((i) => i.name);

  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white relative">
      {/* Ambient background glow effects */}
      <div className="fixed top-[-10%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-600/15 blur-[140px] pointer-events-none -z-10" />

      {/* App Header */}
      <Header
        ttsEnabled={ttsEnabled}
        onToggleTts={() => setTtsEnabled(!ttsEnabled)}
        onOpenDoc={() => setIsDocModalOpen(true)}
        onOpenJson={() => setIsJsonModalOpen(true)}
        isListening={false}
        activeLanguage={selectedLanguage}
      />

      {/* Main Layout Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        {/* Top: Voice Command Center */}
        <VoiceCommandBar
          onProcessCommand={handleProcessCommand}
          isLoading={isLoading}
          lastParsed={lastParsedResponse}
          selectedLanguage={selectedLanguage}
          onChangeLanguage={setSelectedLanguage}
        />

        {/* Voice Search Drawer / Section if active */}
        {isSearchOpen && (
          <VoiceSearchResults
            catalog={MOCK_CATALOG}
            searchQuery={searchParams.query}
            maxPriceFilter={searchParams.maxPrice}
            organicFilter={searchParams.isOrganic}
            brandFilter={searchParams.brand}
            onAddItemToList={handleAddCatalogProduct}
            onClose={() => setIsSearchOpen(false)}
            existingItemNames={existingNames}
          />
        )}

        {/* Two Column Grid: Shopping List (Left) + Smart Suggestions (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Shopping List (7 Cols on large screens) */}
          <div className="lg:col-span-7 h-full">
            <ShoppingListView
              items={shoppingList}
              onToggleItem={handleToggleItem}
              onDeleteItem={handleDeleteItem}
              onUpdateQuantity={handleUpdateQuantity}
              onClearCompleted={handleClearCompleted}
              onClearAll={handleClearAll}
              onSwapSubstitute={handleSwapSubstitute}
            />
          </div>

          {/* Right Column: Smart Suggestions & Reorders (5 Cols on large screens) */}
          <div className="lg:col-span-5 space-y-6">
            <SmartSuggestions
              historyItems={MOCK_PURCHASE_HISTORY}
              seasonalItems={MOCK_SEASONAL_RECOMMENDATIONS}
              latestInsights={lastParsedResponse?.smart_insights || null}
              onAddItem={handleAddDirectItem}
              existingItemNames={existingNames}
            />

            {/* D3.js Spending Trends & History Analytics */}
            <SpendingTrendsChart currentShoppingList={shoppingList} />
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="border-t border-white/10 bg-white/5 backdrop-blur-xl py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center space-x-2">
            <span className="text-white font-medium">Voice Command Shopping Assistant</span>
            <span>•</span>
            <span className="text-cyan-300 font-medium">Multilingual Gemini 3.7 Flash NLP</span>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsJsonModalOpen(true)}
              className="text-slate-300 hover:text-white transition-colors font-medium"
            >
              JSON Schema Inspector
            </button>
            <button
              onClick={() => setIsDocModalOpen(true)}
              className="text-slate-300 hover:text-white transition-colors font-medium"
            >
              Assessment Write-Up
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <JsonInspectorModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        parsedResponse={lastParsedResponse}
        lastTranscript={lastTranscript}
      />

      <AssessmentDocModal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
      />
    </div>
  );
}
