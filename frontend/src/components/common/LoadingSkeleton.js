import React from 'react';

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="atlas-card h-36 p-5">
            <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="mt-4 h-7 w-36 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="mt-8 h-3 w-44 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="atlas-card h-80 p-6 lg:col-span-2" />
        <div className="atlas-card h-80 p-6" />
      </div>
    </div>
  );
}

export default LoadingSkeleton;
