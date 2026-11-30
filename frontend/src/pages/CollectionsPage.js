import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search, Table2 } from 'lucide-react';
import { useStorage } from '../context/StorageContext';
import { formatBytes, formatNumber, formatPercent } from '../utils/formatters';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

const COLUMNS = [
  { key: 'name', label: 'Collection Name', align: 'left' },
  { key: 'documents', label: 'Documents', align: 'right' },
  { key: 'dataSize', label: 'Data Size', align: 'right' },
  { key: 'storageSize', label: 'Storage Size', align: 'right' },
  { key: 'indexSize', label: 'Index Size', align: 'right' },
  { key: 'totalSize', label: 'Total Size', align: 'right' },
];

function CollectionsPage() {
  const { loading, refreshing, error, collections, refreshNow } = useStorage();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState('totalSize');
  const [sortDirection, setSortDirection] = useState('desc');

  function handleSort(columnKey) {
    if (sortKey === columnKey) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(columnKey);
      setSortDirection(columnKey === 'name' ? 'asc' : 'desc');
    }
  }

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? collections.filter((col) => col.name.toLowerCase().includes(query))
      : collections;

    return filtered.slice().sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDirection === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      const numA = Number(valA) || 0;
      const numB = Number(valB) || 0;
      return sortDirection === 'asc' ? numA - numB : numB - numA;
    });
  }, [collections, searchQuery, sortKey, sortDirection]);

  const totals = useMemo(() => {
    return filteredAndSorted.reduce(
      (acc, col) => ({
        documents: acc.documents + (col.documents || 0),
        dataSize: acc.dataSize + (col.dataSize || 0),
        storageSize: acc.storageSize + (col.storageSize || 0),
        indexSize: acc.indexSize + (col.indexSize || 0),
        totalSize: acc.totalSize + (col.totalSize || 0),
      }),
      { documents: 0, dataSize: 0, storageSize: 0, indexSize: 0, totalSize: 0 }
    );
  }, [filteredAndSorted]);

  if (loading && collections.length === 0) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-atlas-midnight dark:text-white">
            Collections
          </h1>
          <p className="mt-1 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
            Collection-wise document counts, data size, storage size, and index overhead
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search collections..."
            className="atlas-input pl-9"
          />
        </div>
      </div>

      <ErrorBanner
        title="MongoDB Connection Error"
        message={error}
        onRetry={refreshNow}
        retrying={refreshing}
      />

      <div className="atlas-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-atlas-borderLight dark:divide-atlas-borderDark">
            <thead className="bg-slate-50/80 dark:bg-atlas-midnight/70">
              <tr>
                {COLUMNS.map((col) => {
                  const isActive = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1.5 transition hover:text-atlas-midnight dark:hover:text-white ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        {isActive ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-atlas-forest dark:text-atlas-green" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-atlas-forest dark:text-atlas-green" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                        )}
                      </button>
                    </th>
                  );
                })}
                <th
                  scope="col"
                  className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
                >
                  Share
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-atlas-borderLight/70 dark:divide-atlas-borderDark/70">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-atlas-mutedLight dark:text-atlas-mutedDark">
                      <Table2 className="mb-2 h-8 w-8 opacity-40" />
                      <p className="text-sm font-medium">
                        {searchQuery
                          ? `No collections matching "${searchQuery}"`
                          : 'No collections found in this database'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((col) => (
                  <tr
                    key={col.name}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-atlas-slate/40"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-atlas-midnight dark:text-white">
                          {col.name}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {col.indexCount || 0} idx
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm text-atlas-midnight dark:text-slate-200">
                      {formatNumber(col.documents)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
                      {formatBytes(col.dataSize)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm text-atlas-midnight dark:text-slate-200">
                      {formatBytes(col.storageSize)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm text-teal-700 dark:text-teal-300">
                      {formatBytes(col.indexSize)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm font-semibold text-atlas-forest dark:text-atlas-green">
                      {formatBytes(col.totalSize)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
                      {formatPercent(col.storageSharePercent, 1)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {filteredAndSorted.length > 0 ? (
              <tfoot className="border-t-2 border-atlas-borderLight bg-slate-50/90 dark:border-atlas-borderDark dark:bg-atlas-midnight/80">
                <tr className="font-semibold text-atlas-midnight dark:text-white">
                  <td className="px-5 py-3.5 text-xs uppercase tracking-wider">
                    Total ({filteredAndSorted.length} collections)
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm">
                    {formatNumber(totals.documents)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm">
                    {formatBytes(totals.dataSize)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm">
                    {formatBytes(totals.storageSize)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-teal-700 dark:text-teal-300">
                    {formatBytes(totals.indexSize)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-atlas-forest dark:text-atlas-green">
                    {formatBytes(totals.totalSize)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs">100%</td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      </div>
    </div>
  );
}

export default CollectionsPage;
