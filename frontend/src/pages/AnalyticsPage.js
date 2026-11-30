import React from 'react';
import { useStorage } from '../context/StorageContext';
import { formatBytes, formatPercent } from '../utils/formatters';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import StoragePieChart from '../components/charts/StoragePieChart';
import CollectionBarChart from '../components/charts/CollectionBarChart';
import IndexAnalysisChart from '../components/charts/IndexAnalysisChart';
import DocumentCountChart from '../components/charts/DocumentCountChart';

function AnalyticsPage() {
  const {
    loading,
    refreshing,
    error,
    database,
    collections,
    capacity,
    refreshNow,
  } = useStorage();

  if (loading && !database) {
    return <LoadingSkeleton />;
  }

  const dataSize = database ? database.dataSize || 0 : 0;
  const storageSize = database ? database.storageSize || 0 : 0;
  const indexSize = database ? database.indexSize || 0 : 0;
  const actualUsed = database ? database.actualUsedBytes || 0 : 0;

  const indexRatio = dataSize > 0 ? (indexSize / dataSize) * 100 : 0;
  const compressionRatio = storageSize > 0 ? dataSize / storageSize : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-atlas-midnight dark:text-white">
          Storage Analytics
        </h1>
        <p className="mt-1 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
          Deep visual breakdown of collection footprint, index overhead, and document distribution
        </p>
      </div>

      <ErrorBanner
        title="MongoDB Connection Error"
        message={error}
        onRetry={refreshNow}
        retrying={refreshing}
      />

      {/* Analytics Highlight Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="atlas-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
            Logical Data Size
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-atlas-midnight dark:text-white">
            {formatBytes(dataSize)}
          </p>
          <p className="mt-1 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            Uncompressed BSON document size
          </p>
        </div>

        <div className="atlas-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
            WiredTiger Storage
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-atlas-forest dark:text-atlas-green">
            {formatBytes(storageSize)}
          </p>
          <p className="mt-1 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            Compression ratio: {compressionRatio.toFixed(2)}x
          </p>
        </div>

        <div className="atlas-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
            Total Index Storage
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-teal-600 dark:text-teal-300">
            {formatBytes(indexSize)}
          </p>
          <p className="mt-1 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            {formatPercent(indexRatio, 1)} relative to logical data
          </p>
        </div>

        <div className="atlas-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
            Total Disk Footprint
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold text-atlas-midnight dark:text-white">
            {formatBytes(actualUsed)}
          </p>
          <p className="mt-1 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            Storage size + index allocation
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StoragePieChart
          capacity={capacity}
          database={database}
          showIndexStorage
        />
        <CollectionBarChart collections={collections} showIndexStorage />
        <IndexAnalysisChart collections={collections} />
        <DocumentCountChart collections={collections} />
      </div>
    </div>
  );
}

export default AnalyticsPage;
