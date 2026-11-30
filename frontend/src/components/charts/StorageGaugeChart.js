import React from 'react';
import { motion } from 'framer-motion';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { formatBytes, formatGB, formatPercent } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

function getGaugeColor(healthStatus) {
  switch (healthStatus) {
    case 'exceeded':
    case 'critical':
      return '#F43F5E';
    case 'warning':
      return '#F59E0B';
    default:
      return '#00ED64';
  }
}

function StorageGaugeChart({ capacity, database, showIndexBreakdown = true }) {
  const usagePercent = capacity ? capacity.usagePercent : 0;
  const clampedPercent = capacity ? capacity.clampedUsagePercent : 0;
  const remainingPercent = Math.max(0, 100 - clampedPercent);
  const healthStatus = capacity ? capacity.healthStatus : 'healthy';
  const activeColor = getGaugeColor(healthStatus);

  const gaugeData = [
    { name: 'Used', value: clampedPercent > 0 ? clampedPercent : 0.001 },
    { name: 'Available', value: remainingPercent },
  ];

  const storageBytes = database ? database.storageSize || 0 : 0;
  const indexBytes = database ? database.indexSize || 0 : 0;
  const capacityBytes = capacity ? capacity.configuredCapacityBytes || 1 : 1;

  const storageBarPct = Math.min(100, (storageBytes / capacityBytes) * 100);
  const indexBarPct = showIndexBreakdown
    ? Math.min(Math.max(0, 100 - storageBarPct), (indexBytes / capacityBytes) * 100)
    : 0;

  return (
    <div className="atlas-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
            Storage Capacity Utilization
          </h3>
          <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            Real MongoDB storage consumption compared against configured display capacity
          </p>
        </div>
        <StatusBadge status={healthStatus} />
      </div>

      <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Radial Utilization Gauge */}
        <div className="relative flex h-56 items-center justify-center md:col-span-5">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={gaugeData}
                cx="50%"
                cy="55%"
                startAngle={210}
                endAngle={-30}
                innerRadius="70%"
                outerRadius="92%"
                dataKey="value"
                stroke="none"
                cornerRadius={6}
              >
                <Cell fill={activeColor} />
                <Cell fill="rgba(136, 147, 151, 0.2)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-4 text-center">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
              Utilization
            </span>
            <span className="mt-1 font-mono text-3xl font-bold text-atlas-midnight dark:text-white">
              {formatPercent(usagePercent, 1)}
            </span>
            <span className="mt-1 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              of {formatGB(capacity ? capacity.configuredCapacityGB : 0)}
            </span>
          </div>
        </div>

        {/* Breakdown Metrics & Segmented Bar */}
        <div className="space-y-5 md:col-span-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-atlas-borderLight bg-slate-50/70 p-3.5 dark:border-atlas-borderDark dark:bg-atlas-midnight/60">
              <p className="text-[11px] font-medium text-atlas-mutedLight dark:text-atlas-mutedDark">
                Total Capacity
              </p>
              <p className="mt-1 font-mono text-base font-bold text-atlas-midnight dark:text-white">
                {formatGB(capacity ? capacity.configuredCapacityGB : 0)}
              </p>
            </div>

            <div className="rounded-xl border border-atlas-borderLight bg-slate-50/70 p-3.5 dark:border-atlas-borderDark dark:bg-atlas-midnight/60">
              <p className="text-[11px] font-medium text-atlas-mutedLight dark:text-atlas-mutedDark">
                Actual Used
              </p>
              <p className="mt-1 font-mono text-base font-bold text-atlas-forest dark:text-atlas-green">
                {formatGB(capacity ? capacity.actualUsedGB : 0)}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-atlas-borderLight bg-slate-50/70 p-3.5 dark:border-atlas-borderDark dark:bg-atlas-midnight/60 sm:col-span-1">
              <p className="text-[11px] font-medium text-atlas-mutedLight dark:text-atlas-mutedDark">
                Available
              </p>
              <p className="mt-1 font-mono text-base font-bold text-atlas-midnight dark:text-white">
                {formatGB(capacity ? capacity.remainingGB : 0)}
              </p>
            </div>
          </div>

          {/* Horizontal Segmented Storage Bar */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-atlas-midnight dark:text-slate-200">
                Storage Allocation Breakdown
              </span>
              <span className="font-mono text-atlas-mutedLight dark:text-atlas-mutedDark">
                {formatBytes(capacity ? capacity.actualUsedBytes : 0)} /{' '}
                {formatGB(capacity ? capacity.configuredCapacityGB : 0)}
              </span>
            </div>

            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${storageBarPct}%` }}
                transition={{ duration: 0.5 }}
                style={{ backgroundColor: activeColor }}
                title={`Collection Storage: ${formatBytes(storageBytes)}`}
              />
              {showIndexBreakdown && indexBarPct > 0 ? (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${indexBarPct}%` }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="bg-teal-400"
                  title={`Index Storage: ${formatBytes(indexBytes)}`}
                />
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: activeColor }}
                />
                <span>Collection Storage ({formatBytes(storageBytes)})</span>
              </div>

              {showIndexBreakdown ? (
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-teal-400" />
                  <span>Index Storage ({formatBytes(indexBytes)})</span>
                </div>
              ) : null}

              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-300 dark:bg-slate-700" />
                <span>Remaining ({formatBytes(capacity ? capacity.remainingBytes : 0)})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StorageGaugeChart;
