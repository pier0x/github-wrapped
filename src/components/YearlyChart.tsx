'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { YearlyCommits } from '@/lib/types';

interface YearlyChartProps {
  currentYear: number;
  currentYearContributions: number;
  previousYears: YearlyCommits[];
}

interface ChartDataPoint {
  year: string;
  contributions: number;
  isCurrentYear: boolean;
}

// Custom tooltip component
function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDataPoint; value: number }>;
}) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-gray-900/95 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 shadow-xl">
        <p className="text-white font-semibold">{data.year}</p>
        <p className="text-purple-400">
          {data.contributions.toLocaleString()} contributions
        </p>
      </div>
    );
  }
  return null;
}

export function YearlyChart({
  currentYear,
  currentYearContributions,
  previousYears,
}: YearlyChartProps) {
  // Prepare data for the chart - sorted by year ascending (oldest first)
  const chartData: ChartDataPoint[] = [
    ...previousYears.map((y) => ({
      year: y.year.toString(),
      contributions: y.commits,
      isCurrentYear: false,
    })),
    {
      year: currentYear.toString(),
      contributions: currentYearContributions,
      isCurrentYear: true,
    },
  ].sort((a, b) => parseInt(a.year) - parseInt(b.year));

  // Calculate the max value for better Y axis scaling
  const maxContributions = Math.max(...chartData.map((d) => d.contributions));
  const yAxisMax = Math.ceil(maxContributions / 1000) * 1000 + 500;

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
        >
          <defs>
            {/* Gradient for current year */}
            <linearGradient id="currentYearGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a855f7" stopOpacity={1} />
              <stop offset="100%" stopColor="#ec4899" stopOpacity={1} />
            </linearGradient>
            {/* Gradient for previous years */}
            <linearGradient id="previousYearGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b7280" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#4b5563" stopOpacity={0.8} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="year"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            dy={10}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            tickFormatter={(value) => {
              if (value >= 1000) {
                return `${(value / 1000).toFixed(1)}k`;
              }
              return value.toString();
            }}
            domain={[0, yAxisMax]}
            width={45}
          />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
          />

          <Bar
            dataKey="contributions"
            radius={[6, 6, 0, 0]}
            animationDuration={1500}
            animationEasing="ease-out"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={
                  entry.isCurrentYear
                    ? 'url(#currentYearGradient)'
                    : 'url(#previousYearGradient)'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
