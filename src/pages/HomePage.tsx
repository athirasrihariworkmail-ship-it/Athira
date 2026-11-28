import React from 'react';
import { ArrowRight, Check, Plus, Sparkles } from 'lucide-react';
import { DishVisual } from '../components/DishVisual.tsx';
import { useCart } from '../context/CartContext.tsx';
import { AppPage, MenuItem } from '../types/index.ts';

interface HomePageProps {
  menuItems: MenuItem[];
  menuLoading: boolean;
  onNavigate: (page: AppPage) => void;
}

const TESTIMONIALS = [
  {
    name: 'Meenakshi Sundaram',
    context: 'Family Weekend Brunch Guest',
    quote:
      'We celebrated my mother’s birthday at Athira Hotel last Sunday. The Ghee Roast Masala Dosa arrived crisp and fragrant, and the warm hospitality made our whole family feel right at home.',
  },
  {
    name: 'Arjun Karthikeyan',
    context: 'Regular Online Dinner Patron',
    quote:
      'Ordering the Saffron Dum Biryani and Rose Falooda online is effortless. Packaging keeps everything piping hot, and having the GST invoice ready to download immediately is a thoughtful touch.',
  },
  {
    name: 'Priyadharshini Nair',
    context: 'Hospitality & Culinary Reviewer',
    quote:
      'From the serene pastel dining room to the delicate saffron notes in the Rasmalai, Athira Hotel balances comforting heritage recipes with crisp, attentive service.',
  },
];

export function HomePage({ menuItems, menuLoading, onNavigate }: HomePageProps) {
  const { addItem, getItemQuantity } = useCart();

  const featuredDishes = menuItems
    .filter((item) => item.isFeatured && item.isAvailable)
    .slice(0, 6);

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="bg-white border border-[#F6E28D] rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#8F6200]">
              Athira Hotel · South Indian &amp; Coastal Kitchen
            </p>
            <h1
              className="font-display font-semibold text-[#49352F] leading-[1.12] tracking-tight text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)' }}
            >
              Good Food, Great Moments at Athira Hotel.
            </h1>
            <p className="text-base leading-relaxed text-[#765C54] max-w-xl">
              Step into a welcoming sanctuary of slow-simmered coastal curries, golden fermented tiffins, fragrant dum biryanis, and rose-infused sweets prepared fresh every day.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#8F6200] text-white text-sm font-medium shadow-sm hover:bg-[#744E00] transition-colors cursor-pointer"
              >
                <span>Explore Menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('order')}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#FEF5C8] border border-[#F6E28D] text-[#49352F] text-sm font-medium hover:bg-[#F6E28D]/70 transition-colors cursor-pointer"
              >
                <span>Order Now</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[480px] bg-[#FEF5C8]">
            <img
              src="/src/assets/images/hero_athira_feast_1795870786699.jpg"
              alt="Signature feast table at Athira Hotel featuring crisp dosa, saffron dum biryani, paneer curry, and rose falooda"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Featured Dishes Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#8F6200]">
              Chef&apos;s Signature Selections
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#49352F] tracking-tight">
              Featured Dishes from Our Kitchen
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8F6200] hover:text-[#744E00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Full Menu</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {menuLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-[#F6E28D]/70 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-52 bg-[#FEF5C8]/60" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-24 bg-[#FEF5C8] rounded" />
                  <div className="h-5 w-3/4 bg-[#FEF5C8] rounded" />
                  <div className="h-4 w-full bg-[#FFFDF2] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDishes.map((dish) => {
              const qty = getItemQuantity(dish.id);
              return (
                <article
                  key={dish.id}
                  className="group bg-white border border-[#F6E28D]/90 rounded-2xl overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col"
                >
                  <DishVisual
                    imageUrl={dish.imageUrl}
                    name={dish.name}
                    category={dish.category}
                    className="h-52"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#765C54]">
                        <span>{dish.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dish.isVegetarian ? 'Vegetarian' : 'Non-Veg'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{dish.prepTimeMinutes} min</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#49352F] leading-snug">
                        {dish.name}
                      </h3>
                      <p className="text-sm text-[#765C54] leading-relaxed line-clamp-2">
                        {dish.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F6E28D]/50">
                      <span className="text-base font-semibold text-[#49352F] tabular-nums">
                        ₹{dish.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => addItem(dish)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-medium transition-colors cursor-pointer ${
                          qty > 0
                            ? 'bg-[#FEF5C8] text-[#8F6200] border border-[#D4A12A]'
                            : 'bg-[#8F6200] text-white hover:bg-[#744E00]'
                        }`}
                      >
                        {qty > 0 ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="tabular-nums">In Bag ({qty})</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Short About Us Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FEF5C8]/45 border border-[#F6E28D] rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[280px] lg:min-h-[380px]">
            <img
              src="/src/assets/images/about_athira_dining_1795870786417.jpg"
              alt="Serene pastel yellow and warm cream dining interior at Athira Hotel"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#8F6200]">
              Our Heritage &amp; Kitchen Philosophy
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#49352F] tracking-tight text-balance">
              Crafted with Fresh Ingredients and Genuine Warmth
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#765C54]">
              At Athira Hotel, every morning begins with stone-ground spice blends, farm-fresh coconut milk, and unhurried preparation. Whether you join us around our linen-draped tables or order straight to your doorstep, we bring thoughtful comfort to every plate.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F6E28D]">
              <div>
                <p className="font-display text-2xl font-semibold text-[#8F6200] tabular-nums">
                  6 Courses
                </p>
                <p className="text-xs text-[#765C54]">Breakfast through Desserts</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#8F6200] tabular-nums">
                  100% Fresh
                </p>
                <p className="text-xs text-[#765C54]">Daily local market produce</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#8F6200] tabular-nums">
                  30 min
                </p>
                <p className="text-xs text-[#765C54]">Average kitchen dispatch</p>
              </div>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] rounded-full bg-white border border-[#D4A12A] text-sm font-medium text-[#49352F] hover:bg-[#FEF5C8] transition-colors cursor-pointer"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-medium text-[#8F6200]">Guest Voices</p>
          <h2 className="font-display text-3xl font-semibold text-[#49352F] tracking-tight">
            Moments Shared Around Our Table
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="bg-white border border-[#F6E28D] rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-6"
            >
              <p className="text-sm leading-relaxed text-[#49352F]">
                &ldquo;{item.quote}&rdquo;
              </p>
              <footer className="pt-4 border-t border-[#F6E28D]/60">
                <p className="font-semibold text-sm text-[#49352F]">
                  {item.name}
                </p>
                <p className="text-xs text-[#765C54] mt-0.5">{item.context}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
