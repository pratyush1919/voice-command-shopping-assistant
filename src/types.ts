export type CategoryType = 
  | "Dairy" 
  | "Produce" 
  | "Snacks" 
  | "Beverages" 
  | "Pantry" 
  | "Personal Care" 
  | "Household" 
  | "Other";

export type IntentType = "ADD" | "REMOVE" | "UPDATE" | "SEARCH" | "SUGGEST";

export interface ItemAttributes {
  brand: string | null;
  max_price: number | null;
  is_organic: boolean | null;
  unit?: string | null;
  estimatedPrice?: number;
}

export interface ParsedItem {
  name: string;
  quantity: string | number;
  category: CategoryType;
  attributes: ItemAttributes;
}

export interface SmartInsights {
  substitutes: string[];
  seasonal_or_complementary: string[];
}

export interface ParsedVoiceResponse {
  intent: IntentType;
  language_detected: string;
  items: ParsedItem[];
  smart_insights: SmartInsights;
  spoken_response: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string | number;
  category: CategoryType;
  attributes: ItemAttributes;
  checked: boolean;
  addedAt: string;
  originalLanguage?: string;
  substitutes?: string[];
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: CategoryType;
  brand: string;
  price: number;
  is_organic: boolean;
  unit: string;
  imageEmoji: string;
  inStock: boolean;
  description: string;
}

export interface HistoryProduct {
  id: string;
  name: string;
  category: CategoryType;
  lastPurchasedDaysAgo: number;
  reorderIntervalDays: number;
  averageQuantity: string;
  isLow: boolean;
  emoji: string;
}

export interface SeasonalItem {
  id: string;
  name: string;
  category: CategoryType;
  season: "Summer" | "Spring" | "Autumn" | "Winter" | "All-Season";
  tag: "In Season" | "On Sale" | "Locally Grown" | "Trending";
  discount?: string;
  emoji: string;
  price: number;
}

export interface DailySpendingData {
  date: string; // ISO date or 'YYYY-MM-DD'
  displayDate: string; // e.g. 'Aug 12'
  fullDate: string; // e.g. 'Monday, Aug 12, 2026'
  amount: number;
  items: Array<{ name: string; category: CategoryType; price: number; quantity: string | number }>;
  orderCount: number;
  topCategory?: CategoryType;
}

export interface SpendingSummary {
  totalSpent: number;
  dailyAverage: number;
  highestDay: { date: string; amount: number };
  trendPercentage: number; // e.g. -4.2% or +8.5%
}
