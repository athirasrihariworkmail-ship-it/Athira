import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface DishVisualProps {
  imageUrl: string | null;
  name: string;
  category: string;
  className?: string;
}

export function DishVisual({
  imageUrl,
  name,
  category,
  className = 'w-full h-52',
}: DishVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#FBE5E8]/40 ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#FBE5E8] via-[#FFF8ED] to-[#F4C6CF]/60 flex flex-col items-center justify-center p-6 text-center ${className}`}
      role="img"
      aria-label={`${name} — ${category}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-20 h-20 text-[#C77989]/70 mb-2"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="60" cy="60" r="36" fill="#FFF8ED" stroke="#C77989" strokeWidth="1.5" />
        <path
          d="M42 60c0-9.941 8.059-18 18-18s18 8.059 18 18"
          stroke="#964B5B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="60" cy="64" r="5" fill="#F4C6CF" stroke="#964B5B" strokeWidth="1.5" />
      </svg>
      <div className="flex items-center gap-1.5 text-xs font-medium text-[#964B5B]">
        <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{category} Selection</span>
      </div>
    </div>
  );
}
