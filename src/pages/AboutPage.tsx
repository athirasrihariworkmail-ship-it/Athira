import React from 'react';
import { ArrowRight, Heart, Leaf, ShieldCheck, Utensils } from 'lucide-react';
import { AppPage } from '../types/index.ts';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

const VALUES = [
  {
    icon: Leaf,
    title: '01. Farm-Fresh Sourcing',
    description:
      'Every morning begins with hand-picked regional produce, cold-pressed sesame and coconut oils, and whole spices roasted and ground in small batches.',
  },
  {
    icon: Utensils,
    title: '02. Culinary Craftsmanship',
    description:
      'Our chefs balance heirloom South Indian fermentation techniques with slow-cooked coastal gravies so each dish tastes unmistakably homemade yet refined.',
  },
  {
    icon: Heart,
    title: '03. Warm Hospitality',
    description:
      'Whether dining in our calm pastel dining hall or receiving an online delivery at home, attentive care and consistent portion warmth come standard.',
  },
  {
    icon: ShieldCheck,
    title: '04. Transparent Hygiene',
    description:
      'Open-standard kitchen hygiene, eco-friendly spill-proof packaging, and itemized GST billing build complete trust with every guest.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-[#8F6200]">
            Welcome to Athira Hotel
          </p>
          <h1
            className="font-display font-semibold text-[#49352F] leading-[1.15] tracking-tight text-balance"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3rem)' }}
          >
            A Quiet Haven for Honest Recipes &amp; Memorable Gatherings
          </h1>
          <p className="text-base leading-relaxed text-[#765C54]">
            Athira Hotel was founded on a simple conviction: great dining never feels rushed or ostentatious. It feels like stepping into a sunlit room where familiar aromas of ghee-roasted spices, freshly brewed filter coffee, and cardamom sweets welcome you at the door.
          </p>
          <p className="text-base leading-relaxed text-[#765C54]">
            Our kitchen honors coastal and South Indian culinary traditions while embracing modern convenience—allowing guests to reserve their table, explore seasonal menus, and order freshly packed meals online in moments.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#8F6200] text-white text-sm font-medium hover:bg-[#744E00] transition-colors cursor-pointer"
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-white border border-[#F6E28D] text-sm font-medium text-[#49352F] hover:bg-[#FEF5C8] transition-colors cursor-pointer"
            >
              <span>Visit or Contact Us</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#F6E28D] shadow-sm min-h-[340px]">
          <img
            src="/src/assets/images/about_athira_dining_1795870786417.jpg"
            alt="Warm pastel yellow and cream dining space at Athira Hotel"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Our Story & Quality Commitment */}
      <section className="bg-white border border-[#F6E28D] rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden min-h-[260px]">
          <img
            src="/src/assets/images/dish_breakfast_dosa_1795870785073.jpg"
            alt="Freshly made Ghee Roast Masala Dosa with brass tumbler filter coffee"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <p className="text-xs font-medium text-[#8F6200]">Our Story</p>
          <h2 className="font-display text-3xl font-semibold text-[#49352F] tracking-tight">
            From Family Kitchen Notes to Your Table
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#765C54]">
            What began as a collection of treasured family recipes—stone-ground idli batter, slow-reduced saffron rasmalai, and single-estate Chikmagalur coffee—grew into Athira Hotel. We never use artificial flavorings or shortcuts; every broth, chutney, and masala is simmered fresh daily.
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-[#765C54]">
            Customer satisfaction shapes every decision in our kitchen, from customizing spice levels on online orders to designing a serene, welcoming dining atmosphere for families and travelers alike.
          </p>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="space-y-8">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-medium text-[#8F6200]">
            Mission &amp; Values
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#49352F] tracking-tight">
            What Guides Every Plate We Serve
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white border border-[#F6E28D] rounded-2xl p-6 shadow-sm space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-[#FEF5C8] text-[#8F6200] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#49352F]">
                  {val.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#765C54]">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
