import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Clock,
  Database,
  HardDrive,
  LayoutDashboard,
  Menu,
  Pause,
  Play,
  RefreshCw,
  Share2,
  SlidersHorizontal,
  Table2,
  X,
} from 'lucide-react';
import { useStorage } from '../context/StorageContext';
import { formatGB, formatRelativeTime, formatTimestamp } from '../utils/formatters';
import ThemeToggle from '../components/common/ThemeToggle';
import StatusBadge from '../components/common/StatusBadge';
import EditCapacityModal from '../components/modals/EditCapacityModal';
import AdminAuthModal from '../components/modals/AdminAuthModal';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/analytics', label: 'Storage Analytics', icon: BarChart3 },
  { to: '/collections', label: 'Collections', icon: Table2 },
  { to: '/database', label: 'Database Overview', icon: Database },
  { to: '/sharing', label: 'Client Sharing', icon: Share2 },
];

function AtlasLeafLogo() {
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

function AdminLayout() {
  const {
    connected,
    refreshing,
    saving,
    error,
    adminAuthRequired,
    autoRefreshEnabled,
    setAutoRefreshEnabled,
    lastSyncedAt,
    capacity,
    config,
    refreshNow,
    updateCapacity,
    unlockAdmin,
  } = useStorage();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [capacityModalOpen, setCapacityModalOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-atlas-midnight text-slate-200">
      <div>
        <div className="flex items-center justify-between border-b border-atlas-borderDark px-5 py-4">
          <div className="flex items-center gap-3">
            <AtlasLeafLogo />
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                MongoDB Storage
              </p>
              <p className="text-[11px] font-medium text-atlas-green">
                Atlas Analytics Console
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Monitoring
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-atlas-evergreen text-atlas-green shadow-sm ring-1 ring-atlas-green/30'
                      : 'text-slate-300 hover:bg-atlas-slate hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-atlas-borderDark p-4">
        <div className="rounded-xl border border-atlas-borderDark bg-atlas-slate/60 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Configured Limit
            </span>
            <HardDrive className="h-3.5 w-3.5 text-atlas-green" />
          </div>
          <p className="mt-1 font-mono text-lg font-bold text-white">
            {formatGB(config.totalCapacityGB)}
          </p>
          <button
            type="button"
            onClick={() => setCapacityModalOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-atlas-green/30 bg-atlas-green/10 px-3 py-1.5 text-xs font-semibold text-atlas-green transition hover:bg-atlas-green/20"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit Storage Limit
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-atlas-canvasLight dark:bg-atlas-midnight">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-atlas-borderDark lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
          />
          <aside className="relative z-50 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      ) : null}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-atlas-borderLight bg-white/90 px-4 py-3 backdrop-blur-md dark:border-atlas-borderDark dark:bg-atlas-midnight/90 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="atlas-btn-secondary p-2 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>

              <StatusBadge
                status={connected ? 'healthy' : 'disconnected'}
                customLabel={connected ? 'MongoDB Connected' : 'Disconnected'}
              />

              <div
                className="hidden items-center gap-1.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark sm:flex"
                title={formatTimestamp(lastSyncedAt)}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Synced {formatRelativeTime(lastSyncedAt)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoRefreshEnabled((prev) => !prev)}
                className="atlas-btn-secondary px-3 py-1.5 text-xs"
                title="Toggle automatic background refresh"
              >
                {autoRefreshEnabled ? (
                  <Pause className="h-3.5 w-3.5 text-atlas-forest dark:text-atlas-green" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                )}
                <span className="hidden sm:inline">
                  {autoRefreshEnabled
                    ? `Auto (${config.refreshIntervalSeconds}s)`
                    : 'Auto Paused'}
                </span>
              </button>

              <button
                type="button"
                onClick={refreshNow}
                disabled={refreshing}
                className="atlas-btn-secondary px-3 py-1.5 text-xs"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={() => setCapacityModalOpen(true)}
                className="atlas-btn-primary px-3 py-1.5 text-xs"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Edit Storage Limit</span>
              </button>

              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet context={{ openCapacityModal: () => setCapacityModalOpen(true) }} />
        </main>
      </div>

      <EditCapacityModal
        isOpen={capacityModalOpen}
        onClose={() => setCapacityModalOpen(false)}
        currentCapacityGB={config.totalCapacityGB}
        actualUsedGB={capacity ? capacity.actualUsedGB : 0}
        onSave={updateCapacity}
        saving={saving}
      />

      <AdminAuthModal
        isOpen={adminAuthRequired}
        onUnlock={unlockAdmin}
        errorMessage={error}
      />
    </div>
  );
}

export default AdminLayout;
