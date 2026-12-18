import React from 'react';

interface OperixLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const OperixLogo: React.FC<OperixLogoProps> = ({ size = 'md', showTagline = false }) => {
  const iconDims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconDims} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] via-[#06D6F5] to-[#7C3AED] p-[1.5px] shadow-lg shadow-blue-600/25`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#070B1A]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="url(#opxGrad)" strokeWidth="2.2">
            <defs>
              <linearGradient id="opxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06D6F5" />
                <stop offset="50%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </div>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-wider text-white`}>
          OPER<span className="bg-gradient-to-r from-[#06D6F5] to-[#7C3AED] bg-clip-text text-transparent">IX</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-medium tracking-widest text-slate-400 uppercase">
            Optimize. Connect. Operate.
          </span>
        )}
      </div>
    </div>
  );
};
