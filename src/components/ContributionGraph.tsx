'use client';

import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { ContributionWeek } from '@/lib/types';

interface ContributionGraphProps {
  weeks: ContributionWeek[];
  totalContributions: number;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Get color intensity based on contribution count
 * Uses purple/pink theme colors
 */
function getContributionColor(count: number, max: number): string {
  if (count === 0) return 'bg-white/5';

  const intensity = count / max;

  if (intensity <= 0.25) return 'bg-purple-900/60';
  if (intensity <= 0.5) return 'bg-purple-700/70';
  if (intensity <= 0.75) return 'bg-purple-500/80';
  return 'bg-gradient-to-br from-purple-400 to-pink-400';
}

/**
 * Format date for tooltip display
 */
function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Get month positions for labels
 */
function getMonthPositions(weeks: ContributionWeek[]): { month: string; weekIndex: number }[] {
  const positions: { month: string; weekIndex: number }[] = [];
  let lastMonth = -1;

  weeks.forEach((week, weekIndex) => {
    // Get the first day of the week that has a date
    const firstDay = week.contributionDays[0];
    if (firstDay) {
      const date = new Date(firstDay.date);
      const month = date.getMonth();

      if (month !== lastMonth) {
        positions.push({
          month: MONTH_LABELS[month],
          weekIndex,
        });
        lastMonth = month;
      }
    }
  });

  return positions;
}

export function ContributionGraph({ weeks, totalContributions }: ContributionGraphProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    count: number;
  } | null>(null);

  // Calculate max contributions for color scaling
  const maxContributions = useMemo(() => {
    let max = 0;
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        if (day.contributionCount > max) {
          max = day.contributionCount;
        }
      }
    }
    return max || 1;
  }, [weeks]);

  // Get month label positions
  const monthPositions = useMemo(() => getMonthPositions(weeks), [weeks]);

  const cellSize = 12;
  const cellGap = 3;
  const dayLabelWidth = 28;
  const monthLabelHeight = 20;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      {/* Container with horizontal scroll on mobile */}
      <div className="overflow-x-auto pb-2">
        <div
          className="inline-block min-w-max"
          style={{
            paddingLeft: dayLabelWidth,
            paddingTop: monthLabelHeight,
          }}
        >
          {/* Month labels */}
          <div
            className="absolute flex text-xs text-gray-500"
            style={{
              top: 0,
              left: dayLabelWidth,
              height: monthLabelHeight,
            }}
          >
            {monthPositions.map(({ month, weekIndex }) => (
              <div
                key={`${month}-${weekIndex}`}
                className="absolute"
                style={{
                  left: weekIndex * (cellSize + cellGap),
                }}
              >
                {month}
              </div>
            ))}
          </div>

          {/* Day labels */}
          <div
            className="absolute flex flex-col text-xs text-gray-500"
            style={{
              left: 0,
              top: monthLabelHeight,
              width: dayLabelWidth,
            }}
          >
            {DAY_LABELS.map((day, index) => (
              <div
                key={day}
                className="flex items-center justify-end pr-2"
                style={{
                  height: cellSize + cellGap,
                  // Only show Mon, Wed, Fri to avoid crowding
                  visibility: index % 2 === 1 ? 'visible' : 'hidden',
                }}
              >
                {day.slice(0, 1)}
              </div>
            ))}
          </div>

          {/* Contribution grid */}
          <div className="flex gap-[3px] relative">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-[3px]">
                {/* Pad with empty cells if week doesn't start on Sunday */}
                {week.contributionDays.length < 7 && weekIndex === 0 && (
                  <>
                    {Array.from({ length: 7 - week.contributionDays.length }).map((_, i) => (
                      <div
                        key={`pad-${i}`}
                        className="rounded-sm bg-transparent"
                        style={{ width: cellSize, height: cellSize }}
                      />
                    ))}
                  </>
                )}

                {week.contributionDays.map((day) => (
                  <motion.div
                    key={day.date}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      duration: 0.3,
                      delay: weekIndex * 0.01,
                    }}
                    className={`rounded-sm cursor-pointer transition-all hover:ring-2 hover:ring-white/50 ${getContributionColor(
                      day.contributionCount,
                      maxContributions
                    )}`}
                    style={{ width: cellSize, height: cellSize }}
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setTooltip({
                        x: rect.left + rect.width / 2,
                        y: rect.top,
                        date: day.date,
                        count: day.contributionCount,
                      });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                ))}

                {/* Pad with empty cells if week doesn't end on Saturday */}
                {week.contributionDays.length < 7 && weekIndex === weeks.length - 1 && (
                  <>
                    {Array.from({ length: 7 - week.contributionDays.length }).map((_, i) => (
                      <div
                        key={`pad-end-${i}`}
                        className="rounded-sm bg-transparent"
                        style={{ width: cellSize, height: cellSize }}
                      />
                    ))}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
        <span>{totalContributions.toLocaleString()} contributions in 2025</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <div className="flex gap-[2px]">
            <div className="w-3 h-3 rounded-sm bg-white/5" />
            <div className="w-3 h-3 rounded-sm bg-purple-900/60" />
            <div className="w-3 h-3 rounded-sm bg-purple-700/70" />
            <div className="w-3 h-3 rounded-sm bg-purple-500/80" />
            <div className="w-3 h-3 rounded-sm bg-gradient-to-br from-purple-400 to-pink-400" />
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y - 8,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-gray-900/95 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-2 shadow-xl text-sm">
            <p className="text-white font-medium">
              {tooltip.count} contribution{tooltip.count !== 1 ? 's' : ''}
            </p>
            <p className="text-gray-400 text-xs">{formatDate(tooltip.date)}</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
