import React from 'react';
import { Clock, Eye, RefreshCw } from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';
import StatusBadge from '../components/common/StatusBadge';
import { formatRelativeTime, formatTimestamp } from '../utils/formatters';

function AtlasLeafMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none">
      <rect width="32" height="32" rx="8" fill="#023430" />
      <path
        d="M16.6 5.2C16.35 4.85 15.65 4.85 15.4 5.2C12.65 9.1 9.5 12.55 9.5 17.55C9.5 22.15 12.6 25.4 15.45 26.35L15.7 28H16.3L16.55 26.35C19.4 25.4 22.5 22.15 22.5 17.55C22.5 12.55 19.35 9.1 16.6 5.2Z"
        fill="#00ED64"
      />
    </svg>
  );
}

function PublicLayout({
  title = 'MongoDB Storage Analytics',
  connected = false,
  lastSyncedAt,
  refreshing = false,
  onRefresh,
  children,
}) {
  return (
    <div className="min-h-screen bg-atlas-canvasLight dark:bg-atlas-midnight">
      <header className="sticky top-0 z-30 border-b border-atlas-borderLight bg-white/90 px-4 py-3.5 backdrop-blur-md dark:border-atlas-borderDark dark:bg-atlas-midnight/90 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AtlasLeafMark />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-atlas-midnight dark:text-white sm:text-base">
                  {title}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  <Eye className="h-3 w-3" />
                  Read-Only Client View
                </span>
              </div>
              <div
                className="mt-0.5 flex items-center gap-2 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark"
                title={formatTimestamp(lastSyncedAt)}
              >
                <Clock className="h-3 w-3" />
                <span>
                  {lastSyncedAt
                    ? `Last updated ${formatRelativeTime(lastSyncedAt)}`
                    : 'Waiting for snapshot'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <StatusBadge
              status={connected ? 'healthy' : 'disconnected'}
              customLabel={connected ? 'Live Telemetry' : 'Unavailable'}
            />

            {onRefresh ? (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="atlas-btn-secondary px-3 py-1.5 text-xs"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>Refresh</span>
              </button>
            ) : null}

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-8">{children}</main>

      <footer className="border-t border-atlas-borderLight px-4 py-5 text-center text-xs text-atlas-mutedLight dark:border-atlas-borderDark dark:text-atlas-mutedDark">
        MongoDB Storage Analytics &middot; Secure Read-Only Client Snapshot
      </footer>
    </div>
  );
}

export default PublicLayout;
