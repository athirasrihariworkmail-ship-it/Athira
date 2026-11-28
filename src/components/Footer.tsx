import React from 'react';
import { Mail, Phone } from 'lucide-react';
import { AppPage } from '../types/index.ts';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#FEF5C8]/55 border-t border-[#F6E28D] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#49352F]">
              Athira Hotel
            </h2>
            <p className="text-sm leading-relaxed text-[#765C54] max-w-xs">
              Warm hospitality, thoughtfully prepared South Indian and coastal classics, and fresh seasonal dining made to order.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#49352F] mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-[#765C54]">
              {(
                [
                  ['home', 'Home'],
                  ['menu', 'Menu'],
                  ['order', 'Order Online'],
                  ['about', 'About Us'],
                  ['contact', 'Contact'],
                ] as [AppPage, string][]
              ).map(([page, label]) => (
                <li key={page}>
                  <button
                    type="button"
                    onClick={() => onNavigate(page)}
                    className="hover:text-[#8F6200] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#49352F]">
              Contact Details
            </h3>
            <div className="space-y-2.5 text-sm text-[#765C54]">
              <a
                href="tel:7200510494"
                className="flex items-center gap-2.5 hover:text-[#8F6200] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#8F6200] shrink-0" aria-hidden="true" />
                <span className="tabular-nums">7200510494</span>
              </a>
              <a
                href="mailto:athira77@gmail.com"
                className="flex items-center gap-2.5 hover:text-[#8F6200] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#8F6200] shrink-0" aria-hidden="true" />
                <span>athira77@gmail.com</span>
              </a>
              <p className="text-xs text-[#765C54] pt-1">
                Open daily · 7:30 AM – 10:30 PM
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#F6E28D]/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#765C54]">
          <p>© {new Date().getFullYear()} Athira Hotel. All rights reserved.</p>
          <p>Fresh ingredients · Crafted with warmth</p>
        </div>
      </div>
    </footer>
  );
}
