import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Fallback Rule-based NLP Parser for offline / no-key resilience
function parseVoiceFallback(transcript: string) {
  const lower = transcript.toLowerCase().trim();
  
  let intent: "ADD" | "REMOVE" | "UPDATE" | "SEARCH" | "SUGGEST" = "ADD";
  let language = "English";

  // Language & Intent detection
  if (
    lower.includes('doodh') || 
    lower.includes('paneer') || 
    lower.includes('chahiye') || 
    lower.includes('hatao') || 
    lower.includes('mujhe') || 
    lower.includes('aur') ||
    lower.includes('tamatar') ||
    lower.includes('pyaz') ||
    lower.includes('dhundo') ||
    lower.includes('chai') ||
    lower.includes('cheeni') ||
    lower.includes('namak') ||
    lower.includes('khareedna')
  ) {
    language = "Hinglish / Hindi";
  } else if (
    lower.includes('agrega') || 
    lower.includes('leche') || 
    lower.includes('manzanas') || 
    lower.includes('plátanos') || 
    lower.includes('eliminar') || 
    lower.includes('buscar') ||
    lower.includes('huevos') ||
    lower.includes('aceite') ||
    lower.includes('arroz') ||
    lower.includes('pan')
  ) {
    language = "Spanish";
  } else if (lower.includes('ajouter') || lower.includes('lait') || lower.includes('pommes') || lower.includes('pain') || lower.includes('fromage')) {
    language = "French";
  }

  if (
    lower.startsWith('remove') || 
    lower.includes('delete') || 
    lower.includes('hatao') || 
    lower.includes('nikal') || 
    lower.includes('eliminar') || 
    lower.includes('supprimer') ||
    lower.includes('take off') ||
    lower.includes('clear')
  ) {
    intent = "REMOVE";
  } else if (
    lower.startsWith('find') || 
    lower.startsWith('search') || 
    lower.includes('look for') || 
    lower.includes('buscar') || 
    lower.includes('dhundo') || 
    lower.includes('under $') || 
    lower.includes('less than $') ||
    lower.includes('below $') ||
    lower.includes('under ') && lower.includes('dollar')
  ) {
    intent = "SEARCH";
  } else if (
    lower.startsWith('change') || 
    lower.startsWith('update') || 
    lower.startsWith('set quantity') || 
    lower.includes('badal do') ||
    lower.includes('make it') ||
    lower.includes('increase') ||
    lower.includes('decrease')
  ) {
    intent = "UPDATE";
  } else if (
    lower.startsWith('suggest') || 
    lower.startsWith('recommend') || 
    lower.includes('kya khareedun') || 
    lower.includes('sugerir') || 
    lower.includes('what should i buy') ||
    lower.includes('ideas for')
  ) {
    intent = "SUGGEST";
  } else {
    intent = "ADD";
  }

  // Check price filter (e.g. "under $5", "< $10", "below 5 dollars", "less than 8 bucks")
  let maxPrice: number | null = null;
  const priceMatch = lower.match(/(?:under|below|less than|\<)\s*\$?(\d+(?:\.\d+)?)(?:\s*(?:dollars?|bucks?))?/i);
  if (priceMatch && priceMatch[1]) {
    maxPrice = parseFloat(priceMatch[1]);
  }

  // Check organic
  const isOrganic = lower.includes('organic') || lower.includes('organico') || lower.includes('orgánica') || lower.includes('biologique');

  // Detect brand
  let brand: string | null = null;
  const brands = [
    'colgate', 'sensodyne', 'toms of maine', "dave's killer bread", 
    'vital farms', 'horizon', 'oatly', 'chobani', 'california olive ranch', 
    'driscoll', 'chiquita', 'seventh generation', 'bounty', 'dove', 
    'stemilt', 'almond breeze', 'amul', 'tata'
  ];
  for (const b of brands) {
    if (lower.includes(b)) {
      brand = b.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      break;
    }
  }

  // Extract items
  const items: Array<{
    name: string;
    quantity: string | number;
    category: "Dairy" | "Produce" | "Snacks" | "Beverages" | "Pantry" | "Personal Care" | "Household" | "Other";
    attributes: {
      brand: string | null;
      max_price: number | null;
      is_organic: boolean | null;
    };
  }> = [];

  // Common item match mapping with rich multivariant data
  const knownItems: Array<{ keyword: string; name: string; category: "Dairy" | "Produce" | "Snacks" | "Beverages" | "Pantry" | "Personal Care" | "Household" | "Other"; defaultUnit: string; substitutes: string[]; seasonal: string[] }> = [
    { keyword: 'milk', name: 'Whole Milk', category: 'Dairy', defaultUnit: '1 gallon', substitutes: ['Almond Milk', 'Oat Milk', 'Soy Milk'], seasonal: ['Iced Chai', 'Cold Brew Coffee'] },
    { keyword: 'doodh', name: 'Whole Milk', category: 'Dairy', defaultUnit: '1 liter', substitutes: ['Almond Milk', 'Soy Milk'], seasonal: ['Masala Chai', 'Cold Coffee'] },
    { keyword: 'leche', name: 'Whole Milk', category: 'Dairy', defaultUnit: '1 liter', substitutes: ['Almond Milk', 'Oat Milk'], seasonal: ['Café con Leche'] },
    { keyword: 'paneer', name: 'Cottage Cheese (Paneer)', category: 'Dairy', defaultUnit: '500g', substitutes: ['Tofu', 'Greek Yogurt'], seasonal: ['Fresh Coriander', 'Garam Masala'] },
    { keyword: 'cheese', name: 'Cheddar Cheese', category: 'Dairy', defaultUnit: '1 block', substitutes: ['Vegan Cheese', 'Swiss Cheese'], seasonal: ['Artisan Crackers', 'Grapes'] },
    { keyword: 'yogurt', name: 'Greek Yogurt Plain', category: 'Dairy', defaultUnit: '32 oz', substitutes: ['Coconut Yogurt', 'Almond Milk Yogurt'], seasonal: ['Fresh Blueberries', 'Granola'] },
    { keyword: 'apple', name: 'Apples', category: 'Produce', defaultUnit: '1 lb', substitutes: ['Pears', 'Bananas'], seasonal: ['Caramel Dip', 'Cinnamon Powder'] },
    { keyword: 'manzana', name: 'Apples', category: 'Produce', defaultUnit: '1 kg', substitutes: ['Pears', 'Oranges'], seasonal: ['Fresh Berries'] },
    { keyword: 'banana', name: 'Bananas', category: 'Produce', defaultUnit: '5 count', substitutes: ['Apples', 'Plantains'], seasonal: ['Peanut Butter', 'Oatmeal'] },
    { keyword: 'plátano', name: 'Bananas', category: 'Produce', defaultUnit: '1 kg', substitutes: ['Apples'], seasonal: ['Oats'] },
    { keyword: 'kela', name: 'Bananas', category: 'Produce', defaultUnit: '6 count', substitutes: ['Apples'], seasonal: ['Peanut Butter'] },
    { keyword: 'avocado', name: 'Avocados', category: 'Produce', defaultUnit: '2 count', substitutes: ['Guacamole', 'Hummus'], seasonal: ['Lime', 'Cilantro', 'Tortilla Chips'] },
    { keyword: 'aguacate', name: 'Avocados', category: 'Produce', defaultUnit: '2 count', substitutes: ['Hummus'], seasonal: ['Lime', 'Cilantro'] },
    { keyword: 'spinach', name: 'Baby Spinach', category: 'Produce', defaultUnit: '1 container', substitutes: ['Kale', 'Arugula'], seasonal: ['Fresh Garlic', 'Mushrooms'] },
    { keyword: 'palak', name: 'Baby Spinach', category: 'Produce', defaultUnit: '1 bunch', substitutes: ['Kale'], seasonal: ['Paneer', 'Ginger Garlic'] },
    { keyword: 'strawberry', name: 'Strawberries', category: 'Produce', defaultUnit: '1 pack', substitutes: ['Blueberries', 'Raspberries'], seasonal: ['Whipped Cream', 'Greek Yogurt'] },
    { keyword: 'blueberry', name: 'Blueberries', category: 'Produce', defaultUnit: '1 pack', substitutes: ['Strawberries', 'Blackberries'], seasonal: ['Oatmeal', 'Greek Yogurt'] },
    { keyword: 'tomato', name: 'Vine-Ripened Tomatoes', category: 'Produce', defaultUnit: '1 lb', substitutes: ['Cherry Tomatoes', 'Canned Crushed Tomatoes'], seasonal: ['Fresh Basil', 'Mozzarella'] },
    { keyword: 'tamatar', name: 'Tomatoes', category: 'Produce', defaultUnit: '1 kg', substitutes: ['Canned Puree'], seasonal: ['Fresh Coriander', 'Green Chillies'] },
    { keyword: 'onion', name: 'Yellow Onions', category: 'Produce', defaultUnit: '2 lbs', substitutes: ['Shallots', 'Red Onions', 'Leeks'], seasonal: ['Garlic', 'Potatoes'] },
    { keyword: 'pyaz', name: 'Onions', category: 'Produce', defaultUnit: '1 kg', substitutes: ['Shallots'], seasonal: ['Ginger Garlic Paste'] },
    { keyword: 'potato', name: 'Russet Potatoes', category: 'Produce', defaultUnit: '5 lbs bag', substitutes: ['Sweet Potatoes', 'Cauliflower'], seasonal: ['Sour Cream', 'Chives'] },
    { keyword: 'toothpaste', name: 'Toothpaste', category: 'Personal Care', defaultUnit: '1 tube', substitutes: ['Sensodyne Sensitive', 'Natural Peppermint Toothpaste'], seasonal: ['Floss Picks', 'Mouthwash'] },
    { keyword: 'soap', name: 'Gentle Body Wash', category: 'Personal Care', defaultUnit: '1 bottle', substitutes: ['Moisturizing Bar Soap'], seasonal: ['Body Lotion'] },
    { keyword: 'shampoo', name: 'Nourishing Shampoo', category: 'Personal Care', defaultUnit: '1 bottle', substitutes: ['Sulfate-Free Shampoo Bar'], seasonal: ['Conditioner'] },
    { keyword: 'bread', name: 'Whole Wheat Bread', category: 'Pantry', defaultUnit: '1 loaf', substitutes: ['Sourdough', 'Gluten-Free Bread', 'Tortillas'], seasonal: ['Jam', 'Peanut Butter'] },
    { keyword: 'pan', name: 'Artisan Bread', category: 'Pantry', defaultUnit: '1 loaf', substitutes: ['Tortillas'], seasonal: ['Butter', 'Olive Oil'] },
    { keyword: 'olive oil', name: 'Extra Virgin Olive Oil', category: 'Pantry', defaultUnit: '1 bottle', substitutes: ['Avocado Oil', 'Coconut Oil'], seasonal: ['Balsamic Vinegar', 'Sea Salt'] },
    { keyword: 'aceite', name: 'Olive Oil', category: 'Pantry', defaultUnit: '1 bottle', substitutes: ['Avocado Oil'], seasonal: ['Vinegar'] },
    { keyword: 'rice', name: 'Basmati Rice', category: 'Pantry', defaultUnit: '1 kg', substitutes: ['Brown Rice', 'Quinoa', 'Cauliflower Rice'], seasonal: ['Curry Powder', 'Lentils'] },
    { keyword: 'chawal', name: 'Basmati Rice', category: 'Pantry', defaultUnit: '1 kg', substitutes: ['Brown Rice'], seasonal: ['Daal / Lentils'] },
    { keyword: 'arroz', name: 'Basmati Rice', category: 'Pantry', defaultUnit: '1 kg', substitutes: ['Quinoa'], seasonal: ['Black Beans'] },
    { keyword: 'pasta', name: 'Penne Rigate Pasta', category: 'Pantry', defaultUnit: '1 box', substitutes: ['Gluten-Free Pasta', 'Chickpea Pasta', 'Zucchini Noodles'], seasonal: ['Marinara Sauce', 'Parmesan'] },
    { keyword: 'egg', name: 'Pasture-Raised Eggs', category: 'Dairy', defaultUnit: '1 dozen', substitutes: ['Liquid Egg Whites', 'Tofu Scramble'], seasonal: ['Whole Wheat Toast', 'Avocado'] },
    { keyword: 'huevo', name: 'Eggs', category: 'Dairy', defaultUnit: '1 dozen', substitutes: ['Tofu'], seasonal: ['Tortillas', 'Salsa'] },
    { keyword: 'anda', name: 'Eggs', category: 'Dairy', defaultUnit: '6 count', substitutes: ['Tofu'], seasonal: ['Toast', 'Butter'] },
    { keyword: 'chip', name: 'Tortilla Chips', category: 'Snacks', defaultUnit: '1 bag', substitutes: ['Baked Pita Chips', 'Air-Popped Popcorn'], seasonal: ['Fresh Salsa', 'Guacamole'] },
    { keyword: 'water', name: 'Sparkling Water', category: 'Beverages', defaultUnit: '1 pack', substitutes: ['Infused Lemon Water', 'Kombucha'], seasonal: ['Fresh Lemons', 'Ice Cubes'] },
    { keyword: 'coffee', name: 'Cold Brew Coffee', category: 'Beverages', defaultUnit: '1 bottle', substitutes: ['Matcha Tea', 'Chicory Coffee'], seasonal: ['Oat Milk Creamer', 'Vanilla Syrup'] },
    { keyword: 'tea', name: 'Organic Green Tea', category: 'Beverages', defaultUnit: '1 box', substitutes: ['Herbal Chamomile Tea', 'Matcha'], seasonal: ['Honey', 'Lemon'] },
    { keyword: 'chai', name: 'Masala Chai Tea', category: 'Beverages', defaultUnit: '1 pack', substitutes: ['Green Tea'], seasonal: ['Cardamom', 'Ginger'] },
    { keyword: 'detergent', name: 'Laundry Detergent', category: 'Household', defaultUnit: '1 bottle', substitutes: ['Eco-Friendly Detergent Pods'], seasonal: ['Fabric Softener'] },
    { keyword: 'paper towel', name: 'Paper Towels', category: 'Household', defaultUnit: '1 pack', substitutes: ['Reusable Microfiber Cloths'], seasonal: ['Surface Cleaner'] },
  ];

  const matchedSubstitutes: string[] = [];
  const matchedSeasonal: string[] = [];

  for (const itemDef of knownItems) {
    if (lower.includes(itemDef.keyword)) {
      // Look for quantity preceding or succeeding
      const qtyRegex = new RegExp(`(\\d+(?:\\.\\d+)?(?:\\s*(?:bottles?|kg|g|lbs?|oz|pack|packets?|dozen|count|liters?|loaf|loaves|tubes?|cartons?|bunches|bunch|boxes|box))?)\\s*(?:of)?\\s*${itemDef.keyword}`, 'i');
      const qMatch = lower.match(qtyRegex);
      let qty: string | number = itemDef.defaultUnit;
      if (qMatch && qMatch[1]) {
        qty = qMatch[1].trim();
      }

      items.push({
        name: (isOrganic && !itemDef.name.toLowerCase().includes('organic') ? 'Organic ' : '') + itemDef.name,
        quantity: qty,
        category: itemDef.category,
        attributes: {
          brand: brand,
          max_price: maxPrice,
          is_organic: isOrganic ? true : null,
        }
      });

      matchedSubstitutes.push(...itemDef.substitutes);
      matchedSeasonal.push(...itemDef.seasonal);
    }
  }

  // If no specific item matched, extract a sensible fallback from the text
  if (items.length === 0) {
    let cleanName = transcript.replace(/(?:please|can you|add|remove|update|find|search for|buy|i want to buy|i need|mujhe|agrega|eliminar|chahiye|to my list|from my list|under \$\d+|under \d+ dollars)/gi, '').trim();
    if (!cleanName) cleanName = 'Grocery Item';
    
    // Capitalize
    cleanName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    items.push({
      name: (isOrganic ? 'Organic ' : '') + cleanName,
      quantity: '1',
      category: 'Pantry',
      attributes: {
        brand: brand,
        max_price: maxPrice,
        is_organic: isOrganic ? true : null,
      }
    });
    matchedSubstitutes.push('Healthy Alternative Option');
    matchedSeasonal.push('Seasonal Farm Harvest');
  }

  // Spoken feedback generation
  let spokenResponse = '';
  if (intent === 'ADD') {
    const itemNames = items.map(i => `${i.quantity} ${i.name}`).join(' and ');
    spokenResponse = `Added ${itemNames} to your shopping list.`;
  } else if (intent === 'REMOVE') {
    spokenResponse = `Removed ${items.map(i => i.name).join(', ')} from your list.`;
  } else if (intent === 'UPDATE') {
    spokenResponse = `Updated ${items[0].name} quantity to ${items[0].quantity}.`;
  } else if (intent === 'SEARCH') {
    spokenResponse = `Searching for ${items.map(i => i.name).join(', ')}${maxPrice ? ` under $${maxPrice}` : ''}.`;
  } else {
    spokenResponse = `Here are smart recommendations for your shopping list.`;
  }

  return {
    intent,
    language_detected: language,
    items,
    smart_insights: {
      substitutes: Array.from(new Set(matchedSubstitutes)).slice(0, 3),
      seasonal_or_complementary: Array.from(new Set(matchedSeasonal)).slice(0, 3),
    },
    spoken_response: spokenResponse
  };
}

// API Route: Voice Command Parser
app.post('/api/parse-voice', async (req, res) => {
  const { transcript, currentList, userHistory } = req.body;

  if (!transcript || typeof transcript !== 'string') {
    return res.status(400).json({ error: 'Transcript is required as a string.' });
  }

  const ai = getAIClient();

  if (!ai) {
    // Fallback parser if API key is not yet configured
    const fallbackResult = parseVoiceFallback(transcript);
    return res.json(fallbackResult);
  }

  try {
    const systemPrompt = `You are the intelligent backend engine for a Voice Command Shopping Assistant application.
Your role is to parse natural language user voice transcripts into structured JSON commands, categorize products, handle smart suggestions, and manage shopping list intent.

Operational Rules:
1. Always output strictly valid JSON conforming to the requested schema.
2. Support multilingual inputs (e.g., English, Hindi, Spanish, French, German, mixed language / Hinglish). Translate item names to standardized English while preserving the original context and attributes.
3. Automatically assign an appropriate standard category for each item: "Dairy", "Produce", "Snacks", "Beverages", "Pantry", "Personal Care", "Household", or "Other".
4. Extract quantity and units accurately (e.g., "2 bottles", "500g", "1 dozen", "5 count"). Default quantity to "1" if unspecified.
5. Extract attributes when mentioned:
   - "brand": string or null
   - "max_price": number or null (e.g., "under $5" -> 5)
   - "is_organic": boolean or null (e.g., "organic apples" -> true)
6. Provide smart context in "smart_insights":
   - "substitutes": Array of 1-3 healthier, vegan, lactose-free, or common alternative suggestions (e.g. for Whole Milk -> Almond Milk, Oat Milk).
   - "seasonal_or_complementary": Array of 1-3 seasonal or related pairing items (e.g. for Basil -> Fresh Pasta, Parmesan; for Summer -> Watermelon, Mint).
7. Handle list operations cleanly in "intent":
   - "ADD": user wants to add item(s) to shopping list
   - "REMOVE": user wants to delete/remove item(s) from shopping list
   - "UPDATE": user wants to change quantity or status of an existing item
   - "SEARCH": user is searching/filtering products by price, brand, or attributes
   - "SUGGEST": user is asking for recommendations or meal ideas
8. Generate a concise, natural "spoken_response" string optimized for Text-to-Speech (TTS) voice confirmation (e.g., "Added 2 bottles of olive oil and 1kg basmati rice to your pantry list.").`;

    const userPrompt = `Parse the following transcribed voice input:
"${transcript}"

Context:
- Current Shopping List: ${JSON.stringify(currentList || [])}
- User History & Favorites: ${JSON.stringify(userHistory || [])}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent: {
              type: Type.STRING,
              enum: ['ADD', 'REMOVE', 'UPDATE', 'SEARCH', 'SUGGEST'],
              description: 'The primary user intent.',
            },
            language_detected: {
              type: Type.STRING,
              description: 'The detected language (e.g. English, Hindi, Hinglish, Spanish).',
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: 'Standardized English item name.',
                  },
                  quantity: {
                    type: Type.STRING,
                    description: 'Quantity and unit e.g. 2 bottles, 500g, 1.',
                  },
                  category: {
                    type: Type.STRING,
                    enum: ['Dairy', 'Produce', 'Snacks', 'Beverages', 'Pantry', 'Personal Care', 'Household', 'Other'],
                    description: 'The product category.',
                  },
                  attributes: {
                    type: Type.OBJECT,
                    properties: {
                      brand: {
                        type: Type.STRING,
                        description: 'Brand name if specified, otherwise null',
                        nullable: true,
                      },
                      max_price: {
                        type: Type.NUMBER,
                        description: 'Max price if specified (e.g. under $5 -> 5), otherwise null',
                        nullable: true,
                      },
                      is_organic: {
                        type: Type.BOOLEAN,
                        description: 'True if organic, otherwise null',
                        nullable: true,
                      },
                    },
                    required: ['brand', 'max_price', 'is_organic'],
                  },
                },
                required: ['name', 'quantity', 'category', 'attributes'],
              },
            },
            smart_insights: {
              type: Type.OBJECT,
              properties: {
                substitutes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of healthier or alternate substitutes.',
                },
                seasonal_or_complementary: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of seasonal or complementary pairing items.',
                },
              },
              required: ['substitutes', 'seasonal_or_complementary'],
            },
            spoken_response: {
              type: Type.STRING,
              description: 'Short confirmation string optimized for Text-to-Speech (TTS).',
            },
          },
          required: ['intent', 'language_detected', 'items', 'smart_insights', 'spoken_response'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from AI model');
    }

    const parsedJson = JSON.parse(text);
    return res.json(parsedJson);
  } catch (err: any) {
    console.error('Gemini API parse error, utilizing fallback parser:', err?.message);
    const fallback = parseVoiceFallback(transcript);
    return res.json(fallback);
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Voice Command Shopping Assistant running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
