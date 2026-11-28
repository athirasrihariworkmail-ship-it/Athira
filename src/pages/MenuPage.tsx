import React, { useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus, Search, ShoppingBag } from 'lucide-react';
import { DishVisual } from '../components/DishVisual.tsx';
import { useCart } from '../context/CartContext.tsx';
import { AppPage, MenuCategory, MenuItem } from '../types/index.ts';

interface MenuPageProps {
  menuItems: MenuItem[];
  menuLoading: boolean;
  menuError: string | null;
  onNavigate: (page: AppPage) => void;
}

const CATEGORIES: MenuCategory[] = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Beverages',
  'Desserts',
];

export function MenuPage({
  menuItems,
  menuLoading,
  menuError,
  onNavigate,
}: MenuPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { addItem, updateQuantity, getItemQuantity, totalCount, subtotal } =
    useCart();

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const catMatch =
        selectedCategory === 'All' || item.category === selectedCategory;
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#F6E28D]">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-medium text-[#8F6200]">
            Athira Hotel Kitchen
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#49352F] tracking-tight">
            Our Seasonal Menu
          </h1>
          <p className="text-sm text-[#765C54]">
            Freshly cooked to order across six daily courses. Filter by category or search your favorite dish.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-[#765C54] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dosa, biryani, chai..."
            aria-label="Search food items"
            className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-full bg-white border border-[#F6E28D] text-sm text-[#49352F] placeholder:text-[#765C54]/70 focus:outline-2 focus:outline-[#8F6200]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Food categories"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#8F6200] text-white shadow-sm'
                  : 'bg-white border border-[#F6E28D] text-[#49352F] hover:bg-[#FEF5C8]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Inline Cart Bar when items are in cart */}
      {totalCount > 0 && (
        <div className="bg-[#FEF5C8] border border-[#F6E28D] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-[#49352F]">
            <ShoppingBag className="w-4 h-4 text-[#8F6200]" aria-hidden="true" />
            <span>
              <strong className="tabular-nums">{totalCount}</strong>{' '}
              {totalCount === 1 ? 'item' : 'items'} in your bag
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Subtotal:{' '}
              <strong className="tabular-nums">₹{subtotal.toFixed(2)}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('order')}
            className="inline-flex items-center gap-2 px-5 py-2 min-h-[40px] rounded-full bg-[#8F6200] text-white text-xs sm:text-sm font-medium hover:bg-[#744E00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Proceed to Order</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Error / Loading / Grid */}
      {menuError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-sm text-red-800">
          {menuError}
        </div>
      )}

      {menuLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-white border border-[#F6E28D]/70 rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="h-52 bg-[#FEF5C8]/60" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-28 bg-[#FEF5C8] rounded" />
                <div className="h-5 w-3/4 bg-[#FEF5C8] rounded" />
                <div className="h-4 w-full bg-[#FFFDF2] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white border border-[#F6E28D] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-xl text-[#49352F]">
            No matching dishes found
          </p>
          <p className="text-sm text-[#765C54]">
            Try clearing your search or selecting a different food category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 min-h-[40px] rounded-full bg-[#FEF5C8] text-sm font-medium text-[#49352F] hover:bg-[#F6E28D] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const qty = getItemQuantity(item.id);
            return (
              <article
                key={item.id}
                className={`group bg-white border border-[#F6E28D]/90 rounded-2xl overflow-hidden shadow-sm transition-all duration-200 flex flex-col ${
                  item.isAvailable
                    ? 'hover:-translate-y-0.5 hover:shadow-md'
                    : 'opacity-80'
                }`}
              >
                <DishVisual
                  imageUrl={item.imageUrl}
                  name={item.name}
                  category={item.category}
                  className="h-52"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#765C54]">
                      <div className="flex items-center gap-2">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.isVegetarian ? 'Veg' : 'Non-Veg'}</span>
                      </div>
                      <span
                        className={
                          item.isAvailable
                            ? 'text-[#3B6B4C] font-medium'
                            : 'text-[#8F6200] font-medium'
                        }
                      >
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-semibold text-[#49352F] leading-snug">
                      {item.name}
                    </h2>
                    <p className="text-sm text-[#765C54] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F6E28D]/50">
                    <span className="text-base font-semibold text-[#49352F] tabular-nums">
                      ₹{item.price}
                    </span>

                    {!item.isAvailable ? (
                      <span className="text-xs font-medium text-[#765C54]">
                        Currently Sold Out
                      </span>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#8F6200] text-white text-xs font-medium hover:bg-[#744E00] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-[#FEF5C8] border border-[#F6E28D] rounded-full p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, qty - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-8 h-8 rounded-full bg-white text-[#49352F] flex items-center justify-center hover:bg-[#FFFDF2] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[1.5rem] text-center text-xs font-semibold text-[#49352F] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, qty + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-8 h-8 rounded-full bg-[#8F6200] text-white flex items-center justify-center hover:bg-[#744E00] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
