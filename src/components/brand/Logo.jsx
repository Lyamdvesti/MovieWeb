import React from 'react';

const sizes = {
  sm: { icon: 24, text: 'text-sm' },
  md: { icon: 32, text: 'text-xl' },
  lg: { icon: 48, text: 'text-3xl' },
};

export default function Logo({ size = 'md', className = '', showText = true }) {
  const s = sizes[size] || sizes.md;
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Outer broken orbit ring */}
        <path
          d="M24 4C12.954 4 4 12.954 4 24s8.954 20 20 20"
          stroke="#E8C547"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.9"
        />
        <path
          d="M44 24c0-11.046-8.954-20-20-20"
          stroke="#7B61FF"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        {/* Inner orbit arc */}
        <path
          d="M24 10C16.268 10 10 16.268 10 24s6.268 14 14 14"
          stroke="#E8C547"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
        {/* Center dot - the "planet" */}
        <circle cx="24" cy="24" r="4" fill="#E8C547" />
        <circle cx="24" cy="24" r="2" fill="#0A0A0F" />
        {/* Orbiting particle */}
        <circle cx="38" cy="12" r="2.5" fill="#7B61FF" opacity="0.8" />
        {/* Small accent dots */}
        <circle cx="10" cy="36" r="1.5" fill="#E8C547" opacity="0.4" />
      </svg>
      
      {showText && (
        <span className={`font-display font-bold tracking-tight ${s.text}`}>
          <span className="text-gravity-gold">ANTI</span>
          <span className="dark:text-white text-dark-bg">GRAVITY</span>
        </span>
      )}
    </div>
  );
}
