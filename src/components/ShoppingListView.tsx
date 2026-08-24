import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Plus, 
  Minus, 
  Tag, 
  DollarSign, 
  Leaf, 
  ShoppingBag, 
  Filter, 
  Share2, 
  CheckCheck, 
  Sparkles,
  ArrowRightLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingItem, CategoryType } from '../types';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onUpdateQuantity: (id: string, newQty: string | number) => void;
  onClearCompleted: () => void;
  onClearAll: () => void;
  onSwapSubstitute?: (originalId: string, substituteName: string) => void;
  onOpenSearchForCategory?: (category: CategoryType) => void;
}

interface SwipeableItemProps {
  item: ShoppingItem;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onSwapSubstitute?: (originalId: string, substituteName: string) => void;
  handleIncrement: (item: ShoppingItem) => void;
  handleDecrement: (item: ShoppingItem) => void;
}

const SwipeableShoppingItem: React.FC<SwipeableItemProps> = ({
  item,
  onToggleItem,
  onDeleteItem,
  onSwapSubstitute,
  handleIncrement,
  handleDecrement,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);

  const handleDrag = (_: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x < 0) {
      const progress = Math.min(1, Math.abs(info.offset.x) / 75);
      setDragProgress(progress);
    } else {
      setDragProgress(0);
    }
  };

  const handleDragEnd = (_: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    setDragProgress(0);
    if (info.offset.x < -70 || (info.offset.x < -25 && info.velocity.x < -300)) {
      setIsDeleting(true);
      setTimeout(() => {
        onDeleteItem(item.id);
      }, 180);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        x: -240,
        scale: 0.9,
        height: 0,
        marginBottom: 0,
        paddingTop: 0,
        paddingBottom: 0,
        transition: { duration: 0.24, ease: 'easeInOut' },
      }}
      className="relative overflow-hidden rounded-2xl select-none"
    >
      {/* Swipe-to-delete Underneath Action Layer */}
      <div className="absolute inset-0 bg-gradient-to-l from-rose-600/70 via-rose-700/50 to-rose-900/30 border border-rose-500/40 rounded-2xl flex items-center justify-end px-5 pointer-events-none">
        <div
          className="flex items-center space-x-2 text-rose-200 transition-transform duration-100"
          style={{
            transform: `scale(${0.75 + dragProgress * 0.4})`,
            opacity: Math.max(0.4, dragProgress),
          }}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-200">
            {dragProgress >= 0.85 ? 'Release to Delete' : 'Swipe to Delete'}
          </span>
          <div className="w-8 h-8 rounded-xl bg-rose-500/40 border border-rose-400/60 flex items-center justify-center shadow-[0_0_12px_rgba(244,63,94,0.5)]">
            <Trash2 className="w-4 h-4 text-rose-100" />
          </div>
        </div>
      </div>

      {/* Top Draggable Surface */}
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -130, right: 0 }}
        dragElastic={{ left: 0.5, right: 0.05 }}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        animate={isDeleting ? { x: -300, opacity: 0 } : { x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
        className={`relative group p-4 rounded-2xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-md cursor-grab active:cursor-grabbing ${
          item.checked
            ? 'bg-slate-900/75 border-white/10 opacity-50'
            : 'bg-slate-900/85 border-white/15 hover:border-cyan-400/40 hover:bg-slate-900/95 shadow-lg'
        }`}
      >
        {/* Left: Checkbox + Name + Attributes */}
        <div className="flex items-start space-x-3 flex-1 min-w-0">
          <button
            id={`btn-toggle-item-${item.id}`}
            onClick={() => onToggleItem(item.id)}
            className="mt-0.5 text-slate-400 hover:text-cyan-400 transition-colors shrink-0"
          >
            {item.checked ? (
              <CheckCircle2 className="w-5 h-5 text-cyan-400 fill-cyan-400/20" />
            ) : (
              <Circle className="w-5 h-5 text-slate-500 hover:text-cyan-300" />
            )}
          </button>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center flex-wrap gap-1.5">
              <span
                className={`text-sm font-medium ${
                  item.checked
                    ? 'line-through text-slate-500'
                    : 'text-white'
                }`}
              >
                {item.name}
              </span>

              {/* Attribute Badges */}
              {item.attributes.is_organic && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <Leaf className="w-2.5 h-2.5 mr-0.5" />
                  Organic
                </span>
              )}

              {item.attributes.brand && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/10 text-slate-300 border border-white/20">
                  <Tag className="w-2.5 h-2.5 mr-0.5 text-cyan-300" />
                  {item.attributes.brand}
                </span>
              )}

              {item.attributes.max_price && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  <DollarSign className="w-2.5 h-2.5 mr-0.5" />
                  Under ${item.attributes.max_price}
                </span>
              )}
            </div>

            {/* Substitute Suggestions for this item */}
            {item.substitutes && item.substitutes.length > 0 && onSwapSubstitute && (
              <div className="flex items-center flex-wrap gap-1.5 pt-1">
                <span className="text-[11px] text-slate-400 flex items-center">
                  <Sparkles className="w-3 h-3 text-cyan-300 mr-1" />
                  Alternatives:
                </span>
                {item.substitutes.slice(0, 2).map((sub, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => onSwapSubstitute(item.id, sub)}
                    className="text-[11px] font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 px-2.5 py-0.5 rounded-lg border border-emerald-400/30 flex items-center space-x-1 transition-all backdrop-blur-md"
                    title={`Swap ${item.name} with ${sub}`}
                  >
                    <span>Swap for {sub}</span>
                    <ArrowRightLeft className="w-2.5 h-2.5 ml-0.5" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quantity Stepper & Delete */}
        <div className="flex items-center justify-between sm:justify-end space-x-3 shrink-0 pl-8 sm:pl-0">
          {/* Quantity Modifier */}
          <div className="flex items-center bg-white/10 rounded-xl border border-white/20 p-0.5 backdrop-blur-md">
            <button
              onClick={() => handleDecrement(item)}
              className="p-1.5 rounded-lg text-slate-300 hover:bg-white/15 hover:text-white transition-all"
              title="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-2.5 py-0.5 text-xs font-bold text-cyan-300 min-w-14 text-center font-mono">
              {item.quantity}
            </span>
            <button
              onClick={() => handleIncrement(item)}
              className="p-1.5 rounded-lg text-slate-300 hover:bg-white/15 hover:text-white transition-all"
              title="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Delete Button */}
          <button
            onClick={() => onDeleteItem(item.id)}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 rounded-xl border border-transparent hover:border-rose-400/30 transition-all backdrop-blur-md"
            title="Remove item (or swipe left)"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const CATEGORIES: CategoryType[] = [
  'Produce',
  'Dairy',
  'Pantry',
  'Beverages',
  'Snacks',
  'Personal Care',
  'Household',
  'Other',
];

const CATEGORY_ICONS: Record<CategoryType, string> = {
  Produce: '🍎',
  Dairy: '🥛',
  Pantry: '🍚',
  Beverages: '🧃',
  Snacks: '🥨',
  'Personal Care': '🧼',
  Household: '🧴',
  Other: '📦',
};

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  onToggleItem,
  onDeleteItem,
  onUpdateQuantity,
  onClearCompleted,
  onClearAll,
  onSwapSubstitute,
  onOpenSearchForCategory,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [copiedNotification, setCopiedNotification] = useState(false);

  const completedCount = items.filter((i) => i.checked).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Filter items by category tab
  const filteredItems = selectedCategory === 'ALL'
    ? items
    : items.filter((i) => i.category === selectedCategory);

  // Group by category if ALL is selected
  const groupedByCategory = CATEGORIES.reduce((acc, cat) => {
    const matching = filteredItems.filter((i) => i.category === cat);
    if (matching.length > 0) {
      acc[cat] = matching;
    }
    return acc;
  }, {} as Record<CategoryType, ShoppingItem[]>);

  // Remaining other categories
  const otherItems = filteredItems.filter((i) => !CATEGORIES.includes(i.category));
  if (otherItems.length > 0) {
    groupedByCategory['Other'] = otherItems;
  }

  const handleExportList = () => {
    if (items.length === 0) return;
    const text = items
      .map(
        (i) =>
          `[${i.checked ? 'X' : ' '}] ${i.quantity} ${i.name} (${i.category})${
            i.attributes.brand ? ` - ${i.attributes.brand}` : ''
          }${i.attributes.is_organic ? ' [Organic]' : ''}`
      )
      .join('\n');

    navigator.clipboard.writeText(`🛒 Shopping List:\n\n${text}`);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const parseNumericQty = (qty: string | number): number => {
    if (typeof qty === 'number') return qty;
    const match = qty.match(/^(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 1;
  };

  const handleIncrement = (item: ShoppingItem) => {
    const num = parseNumericQty(item.quantity);
    const unitPart = typeof item.quantity === 'string' ? item.quantity.replace(/^(\d+(?:\.\d+)?)\s*/, '') : '';
    const newNum = num + 1;
    onUpdateQuantity(item.id, unitPart ? `${newNum} ${unitPart}` : newNum);
  };

  const handleDecrement = (item: ShoppingItem) => {
    const num = parseNumericQty(item.quantity);
    if (num <= 1) {
      onDeleteItem(item.id);
      return;
    }
    const unitPart = typeof item.quantity === 'string' ? item.quantity.replace(/^(\d+(?:\.\d+)?)\s*/, '') : '';
    const newNum = num - 1;
    onUpdateQuantity(item.id, unitPart ? `${newNum} ${unitPart}` : newNum);
  };

  return (
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-3xl flex flex-col h-full overflow-hidden text-slate-100">
      {/* Header with Title & Stats */}
      <div className="p-5 sm:p-6 border-b border-white/15 bg-white/5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400">Current Shopping List</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                  {totalCount} {totalCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span>{completedCount} of {totalCount} items gathered ({progressPercent}%)</span>
                {totalCount > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-[11px] text-cyan-300/80 font-medium">Swipe left to delete</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            <button
              id="btn-export-shopping-list"
              onClick={handleExportList}
              disabled={items.length === 0}
              title="Copy formatted list to clipboard"
              className="px-3 py-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 flex items-center space-x-1.5 transition-all disabled:opacity-30 backdrop-blur-md"
            >
              <Share2 className="w-3.5 h-3.5 text-cyan-300" />
              <span>{copiedNotification ? 'Copied!' : 'Export'}</span>
            </button>

            {completedCount > 0 && (
              <button
                id="btn-clear-completed-items"
                onClick={onClearCompleted}
                className="px-3 py-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/20 hover:bg-emerald-500/30 text-xs font-medium text-emerald-200 flex items-center space-x-1.5 transition-all backdrop-blur-md shadow-[0_0_10px_rgba(16,185,129,0.2)]"
              >
                <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>Clear Done</span>
              </button>
            )}

            {totalCount > 0 && (
              <button
                id="btn-clear-all-items"
                onClick={onClearAll}
                className="p-2 rounded-xl border border-white/20 text-slate-400 hover:text-rose-300 hover:border-rose-400/40 hover:bg-rose-500/20 transition-all backdrop-blur-md"
                title="Clear entire list"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {totalCount > 0 && (
          <div className="mt-4 w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-1.5 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.6)]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}
      </div>

      {/* Category Tabs */}
      <div className="px-5 py-2.5 border-b border-white/15 bg-white/5 overflow-x-auto flex items-center space-x-2 scrollbar-none">
        <button
          id="btn-tab-category-all"
          onClick={() => setSelectedCategory('ALL')}
          className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all backdrop-blur-md ${
            selectedCategory === 'ALL'
              ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
              : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          All Items ({totalCount})
        </button>

        {CATEGORIES.map((cat) => {
          const count = items.filter((i) => i.category === cat).length;
          if (count === 0 && selectedCategory !== cat) return null;
          return (
            <button
              key={cat}
              id={`btn-tab-category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-all backdrop-blur-md ${
                selectedCategory === cat
                  ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{CATEGORY_ICONS[cat]}</span>
              <span>{cat}</span>
              {count > 0 && <span className="text-[10px] opacity-80">({count})</span>}
            </button>
          );
        })}
      </div>

      {/* Shopping List Items Body */}
      <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-5">
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-14 h-14 rounded-3xl bg-white/5 border border-white/10 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <ShoppingBag className="w-7 h-7 text-cyan-400/60" />
            </div>
            <h4 className="text-sm font-semibold text-white">
              Your shopping list is empty
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
              Speak a command like <span className="font-semibold text-cyan-300">"Add 2 bottles of olive oil and 1kg rice"</span> or tap quick preset commands above.
            </p>
          </div>
        ) : (
          Object.entries(groupedByCategory).map(([category, catItems]) => (
            <div key={category} className="space-y-3">
              {/* Category Section Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-base">{CATEGORY_ICONS[category as CategoryType] || '📦'}</span>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                    {category}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">
                    ({catItems.length})
                  </span>
                </div>
              </div>

              {/* Items in Category */}
              <div className="space-y-2.5">
                <AnimatePresence mode="popLayout">
                  {catItems.map((item) => (
                    <SwipeableShoppingItem
                      key={item.id}
                      item={item}
                      onToggleItem={onToggleItem}
                      onDeleteItem={onDeleteItem}
                      onSwapSubstitute={onSwapSubstitute}
                      handleIncrement={handleIncrement}
                      handleDecrement={handleDecrement}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
