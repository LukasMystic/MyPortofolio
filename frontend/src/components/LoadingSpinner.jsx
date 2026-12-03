import React from 'react';

// Shimmering placeholder blocks while content loads. Announced to screen readers once.
const Block = ({ className = '' }) => (
  <div className={`skeleton rounded-2xl bg-surface dark:bg-surface-dark ${className}`} />
);

export const SiteSkeleton = () => (
  <div role="status" aria-live="polite" className="mx-auto min-h-screen max-w-page px-5 pt-24 sm:px-8">
    <span className="sr-only">Loading the portfolio…</span>
    <div className="flex items-center gap-3">
      <Block className="h-14 w-14 !rounded-full" />
      <div className="space-y-2"><Block className="h-3.5 w-40" /><Block className="h-3 w-28" /></div>
    </div>
    <Block className="mt-8 h-16 w-[80%]" />
    <Block className="mt-4 h-16 w-[60%]" />
    <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
      {[0, 1, 2, 3].map((i) => <Block key={i} className="aspect-[16/10]" />)}
    </div>
  </div>
);

const LoadingSpinner = ({ label = 'Loading…' }) => (
  <div role="status" aria-live="polite" className="w-full">
    <span className="sr-only">{label}</span>
    <div className="mx-auto grid max-w-page gap-6 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-3">
          <Block className="aspect-[4/3]" />
          <Block className="h-4 w-2/3" />
          <Block className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  </div>
);

export default LoadingSpinner;
