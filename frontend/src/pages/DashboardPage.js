import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  FileStack,
  HardDrive,
  Layers,
  Percent,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { useStorage } from '../context/StorageContext';
import {
  formatBytes,
  formatGB,
  formatNumber,
  formatPercent,
  formatTimestamp,
} from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import StorageGaugeChart from '../components/charts/StorageGaugeChart';
import StoragePieChart from '../components/charts/StoragePieChart';

function DashboardPage() {
  const { openCapacityModal } = useOutletContext() || {};
  const {
    loading,
    refreshing,
    error,
    connected,
    lastSyncedAt,
    database,
    collections,
    capacity,
    config,
    refreshNow,
  } = useStorage();

  if (loading && !database) {
    return <LoadingSkeleton />;
  }

  const topCollections = collections.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-atlas-midnight dark:text-white">
              Storage Dashboard
            </h1>
            {database ? (
              <span className="rounded-md border border-atlas-borderLight bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-atlas-forest dark:border-atlas-borderDark dark:bg-atlas-slate dark:text-atlas-green">
                {database.name}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
            Real-time MongoDB storage telemetry vs administrator capacity limit
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/sharing" className="atlas-btn-secondary text-xs">
            <Share2 className="h-3.5 w-3.5" />
            <span>
              {config.publicShare && config.publicShare.enabled
                ? 'Manage Client Link'
                : 'Share Public Link'}
            </span>
          </Link>

          {openCapacityModal ? (
            <button
              type="button"
              onClick={openCapacityModal}
              className="atlas-btn-primary text-xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit Storage Limit</span>
            </button>
          ) : null}
        </div>
      </div>

      <ErrorBanner
        title="MongoDB Connection Error"
        message={error}
        onRetry={refreshNow}
        retrying={refreshing}
      />

      {/* Primary Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Configured Capacity"
          value={formatGB(capacity ? capacity.configuredCapacityGB : config.totalCapacityGB)}
          subtitle="Admin-defined display limit"
          badge={
            <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Limit
            </span>
          }
          icon={HardDrive}
          accentColor="slate"
          delay={0}
          action={
            openCapacityModal ? (
              <button
                type="button"
                onClick={openCapacityModal}
                className="text-xs font-semibold text-atlas-forest hover:underline dark:text-atlas-green"
              >
                Edit
              </button>
            ) : null
          }
        />

        <StatCard
          title="Actual Storage Used"
          value={connected ? formatGB(capacity ? capacity.actualUsedGB : 0) : '--'}
          subtitle={
            connected && database
              ? `${formatBytes(database.actualUsedBytes)} on disk`
              : 'Waiting for MongoDB'
          }
          badge={
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-atlas-forest dark:text-atlas-green">
              Live DB
            </span>
          }
          icon={Database}
          accentColor="green"
          delay={0.05}
        />

        <StatCard
          title="Available Storage"
          value={connected ? formatGB(capacity ? capacity.remainingGB : 0) : '--'}
          subtitle={
            capacity && capacity.isExceeded
              ? `Exceeded by ${formatGB(capacity.overageGB)}`
              : 'Remaining before configured limit'
          }
          icon={Layers}
          accentColor={capacity && capacity.isExceeded ? 'rose' : 'teal'}
          delay={0.1}
        />

        <StatCard
          title="Storage Utilization"
          value={connected ? formatPercent(capacity ? capacity.usagePercent : 0, 2) : '--'}
          subtitle={
            connected
              ? `Warning at ${config.warningThresholdPercent}% · Critical at ${config.criticalThresholdPercent}%`
              : 'Telemetry unavailable'
          }
          badge={capacity ? <StatusBadge status={capacity.healthStatus} /> : null}
          icon={Percent}
          accentColor={
            capacity && (capacity.healthStatus === 'critical' || capacity.healthStatus === 'exceeded')
              ? 'rose'
              : capacity && capacity.healthStatus === 'warning'
              ? 'amber'
              : 'green'
          }
          delay={0.15}
        />
      </div>

      {/* Main Utilization Gauge & Distribution Pie */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <StorageGaugeChart
            capacity={capacity}
            database={database}
            showIndexBreakdown
          />
        </div>
        <div>
          <StoragePieChart
            capacity={capacity}
            database={database}
            showIndexStorage
          />
        </div>
      </div>

      {/* Quick Database Snapshot & Top Collections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="atlas-card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
              Database Snapshot
            </h3>
            <Link
              to="/database"
              className="inline-flex items-center gap-1 text-xs font-semibold text-atlas-forest hover:underline dark:text-atlas-green"
            >
              Details <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-2.5 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">Database</dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? database.name : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-2.5 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">Collections</dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatNumber(database.collectionsCount) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-2.5 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">Total Documents</dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatNumber(database.totalDocuments) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-2.5 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">Logical Data Size</dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatBytes(database.dataSize) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-2.5 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">Total Index Size</dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatBytes(database.indexSize) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">Last Synced</dt>
              <dd className="text-xs font-medium text-atlas-midnight dark:text-slate-300">
                {formatTimestamp(lastSyncedAt)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="atlas-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
                Top Storage Consumers
              </h3>
              <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
                Largest collections by combined storage and index footprint
              </p>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1 text-xs font-semibold text-atlas-forest hover:underline dark:text-atlas-green"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {topCollections.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              <FileStack className="mb-2 h-8 w-8 opacity-40" />
              <p>No collections found in this database.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {topCollections.map((col) => (
                <div key={col.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-atlas-midnight dark:text-white">
                        {col.name}
                      </span>
                      <span className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                        ({formatNumber(col.documents)} docs)
                      </span>
                    </div>
                    <div className="font-mono font-semibold text-atlas-midnight dark:text-slate-200">
                      {formatBytes(col.totalSize)}{' '}
                      <span className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                        ({formatPercent(col.storageSharePercent, 1)})
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-atlas-green"
                      style={{
                        width: `${Math.min(100, Math.max(2, col.storageSharePercent))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
