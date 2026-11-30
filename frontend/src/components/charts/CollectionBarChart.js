import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

function CollectionBarChart({ collections = [], showIndexStorage = true, maxItems = 8 }) {
  const { isDark } = useTheme();

  const topCollections = collections.slice(0, maxItems).map((col) => ({
    name: col.name.length > 16 ? `${col.name.slice(0, 14)}…` : col.name,
    fullName: col.name,
    storageMB: Number((col.storageSize / (1024 * 1024)).toFixed(3)),
    indexMB: Number(((col.indexSize || 0) / (1024 * 1024)).toFixed(3)),
    totalMB: Number((col.totalSize / (1024 * 1024)).toFixed(3)),
  }));

  return (
    <div className="atlas-card flex flex-col p-5">
      <div>
        <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
          Collection-Wise Storage (MB)
        </h3>
        <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
          Top {Math.min(maxItems, collections.length)} collections ranked by disk footprint
        </p>
      </div>

      <div className="mt-4 h-72 w-full">
        {topCollections.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            No collection storage data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topCollections}
              margin={{ top: 10, right: 12, left: 0, bottom: 16 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? '#1E3A48' : '#E3ECE8'}
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: isDark ? '#889397' : '#5C6C75', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: isDark ? '#889397' : '#5C6C75', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit=" MB"
              />
              <Tooltip
                formatter={(value, name) => [`${value} MB`, name]}
                labelFormatter={(_label, payload) =>
                  payload && payload[0] ? payload[0].payload.fullName : ''
                }
                contentStyle={{
                  backgroundColor: isDark ? '#0C222D' : '#FFFFFF',
                  borderColor: isDark ? '#1E3A48' : '#E3ECE8',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: isDark ? '#F1F5F9' : '#001E2B',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="storageMB"
                name="Storage Size"
                stackId="a"
                fill="#00ED64"
                radius={showIndexStorage ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              />
              {showIndexStorage ? (
                <Bar
                  dataKey="indexMB"
                  name="Index Size"
                  stackId="a"
                  fill="#14B8A6"
                  radius={[4, 4, 0, 0]}
                />
              ) : null}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default CollectionBarChart;
