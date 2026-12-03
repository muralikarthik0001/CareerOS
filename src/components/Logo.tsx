import React from 'react';

export const Logo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="w-9 h-9 rounded-xl bg-[#153D36] flex items-center justify-center shadow-sm border border-[#153D36]/10">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#F8F6EF]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" className="opacity-40" />
          <path d="M15.5 8.5L13 13l-4.5 2.5L11 11l4.5-2.5z" fill="#C78368" stroke="#F8F6EF" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="font-serif text-xl font-semibold tracking-tight text-[#252824]">
            Career<span className="text-[#153D36]">OS</span>
          </span>
        </div>
      )}
    </div>
  );
};

