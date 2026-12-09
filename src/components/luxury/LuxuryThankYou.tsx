import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface LuxuryThankYouProps {
  referenceNumber: string;
  submittedAt?: string;
}

export const LuxuryThankYou: React.FC<LuxuryThankYouProps> = ({
  referenceNumber,
  submittedAt,
}) => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="animate-fade-slide w-full max-w-lg rounded-2xl border border-[rgba(212,175,55,0.3)] bg-[#141A21]/95 p-8 text-center shadow-[0_0_60px_rgba(212,175,55,0.12)] backdrop-blur-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10">
          <CheckCircle2 className="h-9 w-9 text-[#F3D38B]" />
        </div>
        <h1 className="font-luxury-serif mt-5 text-2xl font-bold text-[#F8F7F4] sm:text-3xl">
          Thank You for Sharing Your{' '}
          <span className="italic text-[#F3D38B]">Business Profile</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A8ADB5]">
          Your company information has been successfully submitted. Our team will review your details and contact you if additional information is required.
        </p>

        <div className="mt-6 rounded-xl border border-[rgba(212,175,55,0.25)] bg-[#10161D] p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8ADB5]">
            Submission Reference
          </div>
          <div className="mt-1 text-lg font-bold tracking-wider text-[#F3D38B]">
            {referenceNumber}
          </div>
          {submittedAt && (
            <div className="mt-1 text-xs text-[#A8ADB5]">
              Submitted on {new Date(submittedAt).toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
