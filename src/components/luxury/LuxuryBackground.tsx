import React from 'react';

export const LuxuryBackground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#080C10] text-[#F8F7F4]">
      {/* Subtle ambient champagne-gold corner lighting */}
      <div className="pointer-events-none fixed -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#D4AF37]/10 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#F3D38B]/10 blur-[120px]" />

      {/* Precision engineering gear watermark */}
      <svg
        className="pointer-events-none fixed bottom-8 right-8 h-72 w-72 text-[#D4AF37]/[0.04]"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
      >
        <circle cx="50" cy="50" r="38" strokeDasharray="3 2" />
        <circle cx="50" cy="50" r="28" />
        <circle cx="50" cy="50" r="14" />
        <path d="M50 4v10M50 86v10M4 50h10M86 50h10M17.5 17.5l7 7M75.5 75.5l7 7M82.5 17.5l-7 7M24.5 75.5l-7 7" />
      </svg>

      <div className="relative z-10">{children}</div>
    </div>
  );
};
