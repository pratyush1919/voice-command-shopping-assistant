import { DailySpendingData, CategoryType } from '../types';

// Helper to generate the last 30 days of spending history
export function generate30DaySpendingHistory(): DailySpendingData[] {
  const result: DailySpendingData[] = [];
  const today = new Date();

  // Preset historical trip events with realistic grocery receipts
  const historicalPurchases: Record<number, Array<{ name: string; category: CategoryType; price: number; quantity: string }>> = {
    28: [
      { name: 'Extra Virgin Olive Oil', category: 'Pantry', price: 14.99, quantity: '1 bottle' },
      { name: 'Organic Honeycrisp Apples', category: 'Produce', price: 6.98, quantity: '2 lbs' },
      { name: 'Sourdough Artisan Bread', category: 'Pantry', price: 4.49, quantity: '1 loaf' }
    ],
    25: [
      { name: 'Horizon Whole Milk', category: 'Dairy', price: 4.89, quantity: '1 gallon' },
      { name: 'Cavendish Bananas', category: 'Produce', price: 2.07, quantity: '3 lbs' },
      { name: 'Organic Hass Avocados', category: 'Produce', price: 4.29, quantity: '4-pack' }
    ],
    22: [
      { name: 'Pasture-Raised Eggs', category: 'Dairy', price: 5.99, quantity: '1 dozen' },
      { name: 'Greek Yogurt Plain', category: 'Dairy', price: 5.49, quantity: '32 oz' },
      { name: 'Sweet Strawberries', category: 'Produce', price: 3.99, quantity: '16 oz' },
      { name: 'Almond Breeze Almond Milk', category: 'Dairy', price: 3.49, quantity: '1 carton' }
    ],
    19: [
      { name: 'Organic Baby Spinach', category: 'Produce', price: 2.99, quantity: '5 oz' },
      { name: 'Cavendish Bananas', category: 'Produce', price: 1.38, quantity: '2 lbs' }
    ],
    16: [
      { name: 'Horizon Whole Milk', category: 'Dairy', price: 4.89, quantity: '1 gallon' },
      { name: 'Sourdough Artisan Bread', category: 'Pantry', price: 4.49, quantity: '1 loaf' },
      { name: 'Colgate Total Toothpaste', category: 'Personal Care', price: 3.49, quantity: '1 tube' },
      { name: 'Organic Honeycrisp Apples', category: 'Produce', price: 6.98, quantity: '2 lbs' }
    ],
    13: [
      { name: 'Pasture-Raised Eggs', category: 'Dairy', price: 5.99, quantity: '1 dozen' },
      { name: 'Organic Sweet Corn', category: 'Produce', price: 2.00, quantity: '4 count' },
      { name: 'Fresh Blueberries', category: 'Produce', price: 2.99, quantity: '1 pack' },
      { name: 'Sweet Mini Watermelons', category: 'Produce', price: 3.99, quantity: '1 count' }
    ],
    10: [
      { name: 'Horizon Whole Milk', category: 'Dairy', price: 4.89, quantity: '1 gallon' },
      { name: 'Cavendish Bananas', category: 'Produce', price: 2.76, quantity: '4 lbs' },
      { name: 'Almond Breeze Almond Milk', category: 'Dairy', price: 3.49, quantity: '1 carton' },
      { name: 'Organic Hass Avocados', category: 'Produce', price: 4.29, quantity: '4-pack' }
    ],
    8: [
      { name: 'Sourdough Artisan Bread', category: 'Pantry', price: 4.49, quantity: '1 loaf' },
      { name: 'Sweet Strawberries', category: 'Produce', price: 3.99, quantity: '16 oz' },
      { name: 'Greek Yogurt Plain', category: 'Dairy', price: 5.49, quantity: '32 oz' }
    ],
    6: [
      { name: 'Horizon Whole Milk', category: 'Dairy', price: 4.89, quantity: '1 gallon' },
      { name: 'Pasture-Raised Eggs', category: 'Dairy', price: 5.99, quantity: '1 dozen' }
    ],
    4: [
      { name: 'Cavendish Bananas', category: 'Produce', price: 2.07, quantity: '3 lbs' },
      { name: 'Organic Baby Spinach', category: 'Produce', price: 2.99, quantity: '5 oz' },
      { name: 'Hibiscus Iced Tea', category: 'Beverages', price: 3.29, quantity: '1 bottle' },
      { name: 'Organic Mint Leaves', category: 'Produce', price: 1.49, quantity: '1 bunch' }
    ],
    1: [
      { name: 'Sourdough Artisan Bread', category: 'Pantry', price: 4.49, quantity: '1 loaf' },
      { name: 'Organic Honeycrisp Apples', category: 'Produce', price: 3.49, quantity: '1 lb' },
      { name: 'Sweet Strawberries', category: 'Produce', price: 3.99, quantity: '16 oz' }
    ]
  };

  // Generate 30 days (from 29 days ago to 0 days ago / today)
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);

    const dateStr = d.toISOString().split('T')[0];
    const displayDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const fullDate = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    const itemsForDay = historicalPurchases[i] || [];
    const amount = Number(itemsForDay.reduce((sum, item) => sum + item.price, 0).toFixed(2));

    // Determine top category if items exist
    let topCategory: CategoryType = 'Produce';
    if (itemsForDay.length > 0) {
      const counts: Record<string, number> = {};
      itemsForDay.forEach(it => {
        counts[it.category] = (counts[it.category] || 0) + it.price;
      });
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      if (sorted[0]) topCategory = sorted[0][0] as CategoryType;
    }

    result.push({
      date: dateStr,
      displayDate,
      fullDate,
      amount,
      items: itemsForDay,
      orderCount: itemsForDay.length > 0 ? 1 : 0,
      topCategory: itemsForDay.length > 0 ? topCategory : undefined
    });
  }

  return result;
}
