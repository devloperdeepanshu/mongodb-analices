import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

function ErrorBanner({ title = 'Connection Issue', message, onRetry, retrying = false }) {
  if (!message) return null;

  return (
    <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 text-rose-800 dark:text-rose-200 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-0.5 text-xs opacity-90">{message}</p>
        </div>
      </div>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-500/40 bg-white/70 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-white dark:bg-rose-950/50 dark:text-rose-200 dark:hover:bg-rose-950"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`} />
          Retry Connection
        </button>
      ) : null}
    </div>
  );
}

export default ErrorBanner;
