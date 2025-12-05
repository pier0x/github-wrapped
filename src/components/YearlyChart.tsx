'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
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

// Custom dot component to highlight current year
function CustomDot(props: {
  cx?: number;
  cy?: number;
  payload?: ChartDataPoint;
}) {
  const { cx, cy, payload } = props;
  if (!cx || !cy || !payload) return null;

  if (payload.isCurrentYear) {
    // Larger, highlighted dot for current year
    return (
      <g>
        {/* Outer glow */}
        <circle
          cx={cx}
          cy={cy}
          r={12}
          fill="url(#dotGlow)"
          opacity={0.4}
        />
        {/* Inner dot */}
        <circle
          cx={cx}
          cy={cy}
          r={6}
          fill="url(#currentYearGradient)"
          stroke="#fff"
          strokeWidth={2}
        />
      </g>
    );
  }

  // Regular dot for previous years
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill="#6b7280"
      stroke="#374151"
      strokeWidth={2}
    />
  );
}

// Custom active dot (on hover)
function CustomActiveDot(props: {
  cx?: number;
  cy?: number;
}) {
  const { cx, cy } = props;
  if (!cx || !cy) return null;

  return (
    <circle
      cx={cx}
      cy={cy}
      r={8}
      fill="url(#currentYearGradient)"
      stroke="#fff"
      strokeWidth={2}
    />
  );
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
        <AreaChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <defs>
            {/* Gradient for current year dot */}
            <linearGradient id="currentYearGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a855f7" stopOpacity={1} />
              <stop offset="100%" stopColor="#ec4899" stopOpacity={1} />
            </linearGradient>
            {/* Gradient for area fill */}
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a855f7" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#ec4899" stopOpacity={0.05} />
            </linearGradient>
            {/* Gradient for line stroke */}
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6b7280" stopOpacity={1} />
              <stop offset="70%" stopColor="#a855f7" stopOpacity={1} />
              <stop offset="100%" stopColor="#ec4899" stopOpacity={1} />
            </linearGradient>
            {/* Glow effect for current year dot */}
            <radialGradient id="dotGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#ec4899" stopOpacity={0} />
            </radialGradient>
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
            cursor={{ stroke: 'rgba(168, 85, 247, 0.3)', strokeWidth: 1 }}
          />

          {/* Area under the line */}
          <Area
            type="monotone"
            dataKey="contributions"
            stroke="none"
            fill="url(#areaGradient)"
            animationDuration={1500}
            animationEasing="ease-out"
          />

          {/* The line itself */}
          <Line
            type="monotone"
            dataKey="contributions"
            stroke="url(#lineGradient)"
            strokeWidth={3}
            dot={<CustomDot />}
            activeDot={<CustomActiveDot />}
            animationDuration={1500}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
