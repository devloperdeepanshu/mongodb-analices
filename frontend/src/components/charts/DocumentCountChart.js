import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { formatNumber } from '../../utils/formatters';

function DocumentCountChart({ collections = [], maxItems = 8 }) {
  const { isDark } = useTheme();

  const data = collections
    .slice()
    .sort((a, b) => (b.documents || 0) - (a.documents || 0))
    .slice(0, maxItems)
    .map((col) => ({
      name: col.name.length > 16 ? `${col.name.slice(0, 14)}…` : col.name,
      fullName: col.name,
      documents: col.documents || 0,
    }));

  return (
    <div className="atlas-card flex flex-col p-5">
      <div>
        <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
          Document Count Analysis
        </h3>
        <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
          Highest document volume collections in the database
        </p>
      </div>

      <div className="mt-4 h-72 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
            No document count statistics available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? '#1E3A48' : '#E3ECE8'}
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fill: isDark ? '#889397' : '#5C6C75', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fill: isDark ? '#889397' : '#5C6C75', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [formatNumber(value), 'Documents']}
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
              <Bar
                dataKey="documents"
                name="Documents"
                fill="#13AA52"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default DocumentCountChart;
