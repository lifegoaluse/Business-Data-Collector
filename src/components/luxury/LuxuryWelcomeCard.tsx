import React from 'react';
import { Clock, Layers, ShieldCheck } from 'lucide-react';

interface LuxuryWelcomeCardProps {
  appName: string;
  title: string;
  companyName?: string;
  description?: string;
  estimatedMinutes: number;
  sectionCount: number;
  onStart: () => void;
}

export const LuxuryWelcomeCard: React.FC<LuxuryWelcomeCardProps> = ({
  appName,
  title,
  companyName,
  description,
  estimatedMinutes,
  sectionCount,
  onStart,
}) => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="animate-fade-slide relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[rgba(212,175,55,0.28)] bg-[#141A21]/90 p-7 shadow-[0_0_70px_rgba(212,175,55,0.1)] backdrop-blur-xl sm:p-11">
        {/* Top branding bar */}
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3D38B]">
          <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
          <span>{appName}</span>
          <span className="h-px flex-1 bg-gradient-to-r from-[#D4AF37]/60 to-transparent" />
        </div>

        {/* Main Heading */}
        <h1 className="font-luxury-serif mt-6 text-3xl font-bold leading-tight text-[#F8F7F4] sm:text-4xl">
          {title.includes('Company Profile') ? (
            <>
              {title.replace('Company Profile', '')}
              <span className="block italic text-[#F3D38B]">Company Profile</span>
            </>
          ) : (
            title
          )}
        </h1>

        {companyName && (
          <p className="font-luxury-serif mt-2 text-lg italic text-[#D4AF37]">{companyName}</p>
        )}

        <p className="mt-4 text-sm leading-relaxed text-[#A8ADB5] sm:text-base">
          {description ||
            'Help us understand your business, manufacturing capabilities, products, infrastructure, and website requirements through a guided company profile experience.'}
        </p>

        {/* Metadata Pills */}
        <div className="mt-7 flex flex-wrap gap-3 text-xs text-[#F8F7F4]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(212,175,55,0.25)] bg-[#10161D] px-3.5 py-1.5">
            <Clock className="h-3.5 w-3.5 text-[#D4AF37]" /> Est. {estimatedMinutes} minutes
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(212,175,55,0.25)] bg-[#10161D] px-3.5 py-1.5">
            <Layers className="h-3.5 w-3.5 text-[#D4AF37]" /> {sectionCount} sections
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(212,175,55,0.25)] bg-[#10161D] px-3.5 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#34C78B]" /> Auto-Save &amp; Secure
          </span>
        </div>

        {/* Primary Gold CTA */}
        <button
          type="button"
          onClick={onStart}
          className="mt-9 w-full rounded-full bg-gradient-to-r from-[#F3D38B] via-[#D4AF37] to-[#A67C32] py-3.5 text-sm font-semibold tracking-wide text-[#080C10] shadow-[0_8px_30px_rgba(212,175,55,0.25)] transition duration-200 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[#F3D38B] focus:ring-offset-2 focus:ring-offset-[#141A21]"
        >
          Start Form →
        </button>
      </div>
    </div>
  );
};
