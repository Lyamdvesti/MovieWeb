import React from 'react';

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`flex-shrink-0 w-[180px] md:w-[200px] ${className}`}>
      <div className="skeleton w-full aspect-[2/3] rounded-xl mb-3" />
      <div className="skeleton h-4 w-3/4 rounded mb-2" />
      <div className="skeleton h-3 w-1/2 rounded" />
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="relative w-full h-[80vh] min-h-[500px]">
      <div className="skeleton w-full h-full" />
      <div className="absolute bottom-20 left-8 md:left-16 space-y-4 z-10">
        <div className="skeleton h-12 w-96 max-w-[70vw] rounded-lg" />
        <div className="skeleton h-5 w-64 rounded" />
        <div className="flex gap-3">
          <div className="skeleton h-4 w-16 rounded-full" />
          <div className="skeleton h-4 w-16 rounded-full" />
          <div className="skeleton h-4 w-16 rounded-full" />
        </div>
        <div className="flex gap-4 mt-4">
          <div className="skeleton h-12 w-36 rounded-xl" />
          <div className="skeleton h-12 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonRow({ count = 7 }) {
  return (
    <div className="space-y-4">
      <div className="skeleton h-7 w-48 rounded-lg" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton h-4 rounded"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 'md' }) {
  const sizeClasses = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-20 h-20' };
  return <div className={`skeleton rounded-full ${sizeClasses[size]}`} />;
}
