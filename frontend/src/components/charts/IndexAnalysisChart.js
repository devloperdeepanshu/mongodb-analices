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

function IndexAnalysisChart({ collections = [], maxItems = 8 }) {
  const { isDark } = useTheme();

  const data = collections
    .slice()
    .sort((a, b) => (b.indexSize || 0) - (a.indexSize || 0))
    .slice(0, maxItems)
    .map((col) => ({
      name: col.name.length > 16 ? `${col.name.slice(0, 14)}…` : col.name,
      fullName: col.name,
      dataMB: Number((col.dataSize / (1024 * 1024)).toFixed(3)),
      indexMB: Number(((col.indexSize || 0) / (1024 * 1024)).toFixed(3)),
      indexCount: col.indexCount || 0,
    }));

  return (
    <div className="atlas-card flex flex-col p-5">
      <div>
        <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
          Index vs Data Size Analysis
        </h3>
        <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
          Compare logical document data size against index overhead per collection
        </p>
      </div>

      <div className="mt-4 h-72 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            No index statistics available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 16 }}>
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
                  payload && payload[0]
                    ? `${payload[0].payload.fullName} (${payload[0].payload.indexCount} indexes)`
                    : ''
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
              <Bar dataKey="dataMB" name="Data Size" fill="#00684A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="indexMB" name="Index Size" fill="#00ED64" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default IndexAnalysisChart;
