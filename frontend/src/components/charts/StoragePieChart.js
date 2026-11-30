import React from 'react';
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { formatBytes } from '../../utils/formatters';

function StoragePieChart({ capacity, database, showIndexStorage = true }) {
  const { isDark } = useTheme();

  const dataBytes = database ? database.storageSize || 0 : 0;
  const indexBytes = showIndexStorage && database ? database.indexSize || 0 : 0;
  const usedBytes = capacity ? capacity.actualUsedBytes || 0 : dataBytes + indexBytes;
  const remainingBytes = capacity ? capacity.remainingBytes || 0 : 0;

  const chartData = showIndexStorage
    ? [
        { name: 'Collection Storage', value: dataBytes, color: '#00ED64' },
        { name: 'Index Storage', value: indexBytes, color: '#14B8A6' },
        {
          name: 'Remaining Capacity',
          value: remainingBytes,
          color: isDark ? '#1E3A48' : '#CBD5E1',
        },
      ]
    : [
        { name: 'Actual Used', value: usedBytes, color: '#00ED64' },
        {
          name: 'Remaining Capacity',
          value: remainingBytes,
          color: isDark ? '#1E3A48' : '#CBD5E1',
        },
      ];

  const nonZeroData = chartData.filter((item) => item.value > 0);
  const displayData =
    nonZeroData.length > 0
      ? nonZeroData
      : [{ name: 'Available Capacity', value: 1, color: isDark ? '#1E3A48' : '#CBD5E1' }];

  return (
    <div className="atlas-card flex flex-col p-5">
      <div>
        <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
          Storage Distribution
        </h3>
        <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
          Proportion of allocated storage vs remaining limit
        </p>
      </div>

      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="46%"
              innerRadius={56}
              outerRadius={84}
              paddingAngle={2}
              stroke="none"
            >
              {displayData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(val) => formatBytes(val)}
              contentStyle={{
                backgroundColor: isDark ? '#0C222D' : '#FFFFFF',
                borderColor: isDark ? '#1E3A48' : '#E3ECE8',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: isDark ? '#F1F5F9' : '#001E2B',
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              wrapperStyle={{ fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default StoragePieChart;
