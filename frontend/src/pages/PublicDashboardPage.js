import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Database,
  HardDrive,
  Layers,
  Lock,
  Percent,
} from 'lucide-react';
import { fetchPublicDashboard } from '../services/apiClient';
import {
  formatBytes,
  formatGB,
  formatNumber,
  formatPercent,
} from '../utils/formatters';
import PublicLayout from '../layouts/PublicLayout';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import StorageGaugeChart from '../components/charts/StorageGaugeChart';
import StoragePieChart from '../components/charts/StoragePieChart';
import CollectionBarChart from '../components/charts/CollectionBarChart';

function PublicDashboardPage() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [payload, setPayload] = useState(null);

  const loadPublicStats = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const data = await fetchPublicDashboard(token);
        setPayload(data);
        setError('');
      } catch (err) {
        setError(
          err.message || 'This public storage analytics link is unavailable.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    loadPublicStats(false);
  }, [loadPublicStats]);

  useEffect(() => {
    if (!payload || !payload.refreshIntervalSeconds) return undefined;
    const intervalMs = Math.max(10, payload.refreshIntervalSeconds) * 1000;
    const timer = setInterval(() => {
      loadPublicStats(true);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [payload, loadPublicStats]);

  if (loading) {
    return (
      <PublicLayout title="Loading Storage Analytics..." connected={false}>
        <LoadingSkeleton />
      </PublicLayout>
    );
  }

  if (error || !payload) {
    return (
      <PublicLayout title="Storage Analytics" connected={false}>
        <div className="mx-auto max-w-lg py-16 text-center">
          <div className="atlas-card p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-atlas-midnight dark:text-white">
              Public Dashboard Unavailable
            </h2>
            <p className="mt-2 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
              {error ||
                'This shareable link is invalid, has been revoked, or sharing is currently disabled.'}
            </p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const {
    displayTitle,
    connected,
    lastSyncedAt,
    visibility,
    capacity,
    database,
    collections,
  } = payload;

  return (
    <PublicLayout
      title={displayTitle}
      connected={connected}
      lastSyncedAt={lastSyncedAt}
      refreshing={refreshing}
      onRefresh={() => loadPublicStats(false)}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-atlas-forest dark:text-atlas-green">
              Database: {database.name}
            </p>
            <p className="mt-0.5 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
              Live read-only storage consumption overview
            </p>
          </div>
          <StatusBadge status={capacity.healthStatus} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Allocated Capacity"
            value={formatGB(capacity.configuredCapacityGB)}
            subtitle="Configured storage quota"
            icon={HardDrive}
            accentColor="slate"
          />

          <StatCard
            title="Storage Used"
            value={formatGB(capacity.actualUsedGB)}
            subtitle={`${formatBytes(capacity.actualUsedBytes)} consumed`}
            icon={Database}
            accentColor="green"
          />

          <StatCard
            title="Available Storage"
            value={formatGB(capacity.remainingGB)}
            subtitle={
              capacity.isExceeded
                ? `Exceeded by ${formatGB(capacity.overageGB)}`
                : 'Remaining capacity'
            }
            icon={Layers}
            accentColor={capacity.isExceeded ? 'rose' : 'teal'}
          />

          <StatCard
            title="Storage Usage"
            value={formatPercent(capacity.usagePercent, 2)}
            subtitle={`${formatNumber(database.collectionsCount)} collections tracked`}
            badge={<StatusBadge status={capacity.healthStatus} />}
            icon={Percent}
            accentColor={
              capacity.healthStatus === 'critical' ||
              capacity.healthStatus === 'exceeded'
                ? 'rose'
                : capacity.healthStatus === 'warning'
                ? 'amber'
                : 'green'
            }
          />
        </div>

        {visibility.showStorageCharts ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <StorageGaugeChart
                capacity={capacity}
                database={database}
                showIndexBreakdown={visibility.showIndexStorage}
              />
            </div>
            <div>
              <StoragePieChart
                capacity={capacity}
                database={database}
                showIndexStorage={visibility.showIndexStorage}
              />
            </div>
          </div>
        ) : null}

        {visibility.showCollectionBreakdown && collections.length > 0 ? (
          <div className="space-y-6">
            {visibility.showStorageCharts ? (
              <CollectionBarChart
                collections={collections}
                showIndexStorage={visibility.showIndexStorage}
              />
            ) : null}

            <div className="atlas-card overflow-hidden">
              <div className="border-b border-atlas-borderLight px-5 py-4 dark:border-atlas-borderDark">
                <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
                  Collection Storage Breakdown
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-atlas-borderLight dark:divide-atlas-borderDark">
                  <thead className="bg-slate-50/80 dark:bg-atlas-midnight/70">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                        Collection
                      </th>
                      {visibility.showDocumentCounts ? (
                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                          Documents
                        </th>
                      ) : null}
                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                        Data Size
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                        Storage Size
                      </th>
                      {visibility.showIndexStorage ? (
                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                          Index Size
                        </th>
                      ) : null}
                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                        Total Size
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-atlas-borderLight/70 dark:divide-atlas-borderDark/70">
                    {collections.map((col) => (
                      <tr
                        key={col.name}
                        className="hover:bg-slate-50/70 dark:hover:bg-atlas-slate/40"
                      >
                        <td className="px-5 py-3 font-mono text-sm font-semibold text-atlas-midnight dark:text-white">
                          {col.name}
                        </td>
                        {visibility.showDocumentCounts ? (
                          <td className="px-5 py-3 text-right font-mono text-sm text-atlas-midnight dark:text-slate-200">
                            {formatNumber(col.documents)}
                          </td>
                        ) : null}
                        <td className="px-5 py-3 text-right font-mono text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
                          {formatBytes(col.dataSize)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-sm text-atlas-midnight dark:text-slate-200">
                          {formatBytes(col.storageSize)}
                        </td>
                        {visibility.showIndexStorage ? (
                          <td className="px-5 py-3 text-right font-mono text-sm text-teal-700 dark:text-teal-300">
                            {formatBytes(col.indexSize)}
                          </td>
                        ) : null}
                        <td className="px-5 py-3 text-right font-mono text-sm font-semibold text-atlas-forest dark:text-atlas-green">
                          {formatBytes(col.totalSize)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </PublicLayout>
  );
}

export default PublicDashboardPage;
