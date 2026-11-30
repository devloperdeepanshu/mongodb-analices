import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Clock,
  Database,
  FileText,
  HardDrive,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useStorage } from '../context/StorageContext';
import {
  formatBytes,
  formatGB,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatTimestamp,
} from '../utils/formatters';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

function DatabaseOverviewPage() {
  const { openCapacityModal } = useOutletContext() || {};
  const {
    loading,
    refreshing,
    error,
    connected,
    lastSyncedAt,
    database,
    capacity,
    config,
    refreshNow,
  } = useStorage();

  if (loading && !database) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-atlas-midnight dark:text-white">
            Database Overview
          </h1>
          <p className="mt-1 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
            Authoritative MongoDB database telemetry (`db.stats()`) and synchronization state
          </p>
        </div>

        <StatusBadge
          status={connected ? 'healthy' : 'disconnected'}
          customLabel={connected ? 'Cluster Synced' : 'Connection Offline'}
        />
      </div>

      <ErrorBanner
        title="MongoDB Connection Error"
        message={error}
        onRetry={refreshNow}
        retrying={refreshing}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Database Name"
          value={database ? database.name : '--'}
          subtitle="Active target database via server .env"
          icon={Database}
          accentColor="green"
        />

        <StatCard
          title="Number of Collections"
          value={database ? formatNumber(database.collectionsCount) : '--'}
          subtitle="User collections monitored"
          icon={Layers}
          accentColor="teal"
        />

        <StatCard
          title="Total Documents"
          value={database ? formatNumber(database.totalDocuments) : '--'}
          subtitle={
            database
              ? `Avg object size: ${formatBytes(database.avgObjSize)}`
              : 'Across all collections'
          }
          icon={FileText}
          accentColor="slate"
        />

        <StatCard
          title="Actual Storage Consumption"
          value={database ? formatGB(database.actualUsedGB) : '--'}
          subtitle={
            database
              ? `${formatBytes(database.actualUsedBytes)} (storage + index)`
              : 'Allocated disk space'
          }
          icon={HardDrive}
          accentColor="green"
        />

        <StatCard
          title="Total Index Size"
          value={database ? formatBytes(database.indexSize) : '--'}
          subtitle={
            database
              ? `${formatGB(database.indexSizeGB)} dedicated to indexes`
              : 'B-Tree index footprint'
          }
          icon={ShieldCheck}
          accentColor="teal"
        />

        <StatCard
          title="Last Synchronization"
          value={formatRelativeTime(lastSyncedAt)}
          subtitle={formatTimestamp(lastSyncedAt)}
          icon={Clock}
          accentColor="slate"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="atlas-card p-6">
          <h2 className="text-base font-bold text-atlas-midnight dark:text-white">
            MongoDB Storage Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            Exact byte and gigabyte measurements reported directly by MongoDB
          </p>

          <dl className="mt-5 space-y-3.5 text-sm">
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                Logical Data Size (`dataSize`)
              </dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatBytes(database.dataSize) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                Allocated Storage Size (`storageSize`)
              </dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatBytes(database.storageSize) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                Total Index Size (`indexSize`)
              </dt>
              <dd className="font-mono font-semibold text-teal-700 dark:text-teal-300">
                {database ? formatBytes(database.indexSize) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                Combined Actual Disk Used
              </dt>
              <dd className="font-mono font-bold text-atlas-forest dark:text-atlas-green">
                {database ? formatBytes(database.actualUsedBytes) : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                Average Document Size
              </dt>
              <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                {database ? formatBytes(database.avgObjSize) : '--'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="atlas-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-atlas-midnight dark:text-white">
                Configured Capacity vs Actual Usage
              </h2>
              {capacity ? <StatusBadge status={capacity.healthStatus} /> : null}
            </div>
            <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              Actual MongoDB consumption is always read from the database; capacity limits are administrator-managed display quotas.
            </p>

            <dl className="mt-5 space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
                <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                  Configured Total Capacity
                </dt>
                <dd className="font-mono font-bold text-atlas-midnight dark:text-white">
                  {formatGB(config.totalCapacityGB)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
                <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                  Remaining Capacity
                </dt>
                <dd className="font-mono font-semibold text-atlas-forest dark:text-atlas-green">
                  {capacity ? formatGB(capacity.remainingGB) : '--'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-atlas-borderLight/70 pb-3 dark:border-atlas-borderDark/70">
                <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                  Utilization Percentage
                </dt>
                <dd className="font-mono font-semibold text-atlas-midnight dark:text-white">
                  {capacity ? formatPercent(capacity.usagePercent, 2) : '--'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-atlas-mutedLight dark:text-atlas-mutedDark">
                  Configuration Persistence
                </dt>
                <dd className="font-mono text-xs font-semibold uppercase text-atlas-mutedLight dark:text-atlas-mutedDark">
                  {config.persistenceMode || 'mongodb'}
                </dd>
              </div>
            </dl>
          </div>

          {openCapacityModal ? (
            <div className="mt-6">
              <button
                type="button"
                onClick={openCapacityModal}
                className="atlas-btn-primary w-full"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Update Storage Capacity Limit
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default DatabaseOverviewPage;
