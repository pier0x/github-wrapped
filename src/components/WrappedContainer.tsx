'use client';

import { motion } from 'framer-motion';
import { WrappedStats } from '@/lib/types';
import { YearlyChart } from './YearlyChart';
import { ContributionGraph } from './ContributionGraph';
import Image from 'next/image';
import Link from 'next/link';

interface WrappedContainerProps {
  stats: WrappedStats;
}

export function WrappedContainer({ stats }: WrappedContainerProps) {
  const { profile, commits, code } = stats;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back
          </Link>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 mb-6 border border-white/10"
        >
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Image
              src={profile.avatarUrl}
              alt={profile.username}
              width={120}
              height={120}
              className="rounded-full ring-4 ring-purple-500/50"
            />
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-white">
                {profile.name || profile.username}
              </h1>
              <p className="text-gray-400 text-lg">@{profile.username}</p>
              {profile.bio && (
                <p className="text-gray-300 mt-2 max-w-md">{profile.bio}</p>
              )}
              <div className="flex flex-wrap gap-4 mt-4 justify-center sm:justify-start">
                <span className="text-gray-300">
                  <strong className="text-white">{profile.followers.toLocaleString()}</strong> followers
                </span>
                <span className="text-gray-300">
                  <strong className="text-white">{profile.publicRepos}</strong> repos
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contribution Graph */}
        {commits.contributionWeeks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 mb-6 border border-white/10 relative"
          >
            <h2 className="text-xl font-semibold text-white mb-6">2025 Contribution Graph</h2>
            <ContributionGraph
              weeks={commits.contributionWeeks}
              totalContributions={commits.totalCommits}
            />
          </motion.div>
        )}

        {/* Commit Stats - Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-2xl p-6 sm:p-8 mb-6 border border-purple-500/30"
        >
          <h2 className="text-xl font-semibold text-white mb-6">Contribution Activity</h2>

          {/* Total Commits - Big number */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.4, type: 'spring' }}
              className="text-7xl sm:text-8xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
            >
              {commits.totalCommits.toLocaleString()}
            </motion.div>
            <p className="text-gray-400 text-lg mt-2">contributions in 2025</p>
          </div>

          {/* Streak and Activity Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Longest Streak */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="bg-white/5 rounded-xl p-4 text-center"
            >
              <div className="text-3xl font-bold text-orange-400">
                {commits.longestStreak}
              </div>
              <p className="text-gray-400 text-sm mt-1">day longest streak</p>
            </motion.div>

            {/* Most Active Month */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="bg-white/5 rounded-xl p-4 text-center"
            >
              {commits.mostActiveMonth ? (
                <>
                  <div className="text-3xl font-bold text-green-400">
                    {commits.mostActiveMonth.month.slice(0, 3)}
                  </div>
                  <p className="text-gray-400 text-sm mt-1">
                    most active ({commits.mostActiveMonth.commits} contributions)
                  </p>
                </>
              ) : (
                <>
                  <div className="text-3xl font-bold text-gray-500">-</div>
                  <p className="text-gray-400 text-sm mt-1">most active month</p>
                </>
              )}
            </motion.div>

            {/* Most Active Day */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.7 }}
              className="bg-white/5 rounded-xl p-4 text-center"
            >
              {commits.mostActiveDay ? (
                <>
                  <div className="text-3xl font-bold text-blue-400">
                    {commits.mostActiveDay.name.slice(0, 3)}
                  </div>
                  <p className="text-gray-400 text-sm mt-1">
                    favorite day ({commits.mostActiveDay.percentage}% of contributions)
                  </p>
                </>
              ) : (
                <>
                  <div className="text-3xl font-bold text-gray-500">-</div>
                  <p className="text-gray-400 text-sm mt-1">favorite day</p>
                </>
              )}
            </motion.div>
          </div>

          {/* Current Streak */}
          {commits.currentStreak > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.8 }}
              className="mt-4 text-center"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 text-orange-300 text-sm">
                <span className="animate-pulse">🔥</span>
                {commits.currentStreak} day streak going!
              </span>
            </motion.div>
          )}

          {/* Busiest Day and Favorite Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            {/* Busiest Day of the Year */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.85 }}
              className="bg-white/5 rounded-xl p-4"
            >
              {commits.busiestDay ? (
                <>
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Busiest Day</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-cyan-400">
                      {new Date(commits.busiestDay.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="text-gray-400 text-sm">
                      ({commits.busiestDay.contributions} contributions)
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Busiest Day</p>
                  <div className="text-2xl font-bold text-gray-500">-</div>
                </>
              )}
            </motion.div>

            {/* Favorite Time of Day */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.9 }}
              className="bg-white/5 rounded-xl p-4"
            >
              {commits.favoriteTimeOfDay ? (
                <>
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Favorite Coding Time</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-amber-400">
                      {commits.favoriteTimeOfDay.label}
                    </span>
                    <span className="text-gray-400 text-sm">
                      ({commits.favoriteTimeOfDay.percentage}% of pushes)
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Favorite Coding Time</p>
                  <div className="text-2xl font-bold text-gray-500">-</div>
                </>
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* Yearly Contributions Chart */}
        {commits.previousYears.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 mb-6 border border-white/10"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Contributions Over the Years</h2>
            <YearlyChart
              currentYear={2025}
              currentYearContributions={commits.totalCommits}
              previousYears={commits.previousYears}
            />
          </motion.div>
        )}

        {/* Code Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Top Language */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Top Language</p>
            {code.topLanguage ? (
              <>
                <p className="text-3xl font-bold text-white">{code.topLanguage.name}</p>
                <div className="mt-3">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${code.topLanguage.percentage}%` }}
                      transition={{ duration: 0.8, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                    />
                  </div>
                  <p className="text-gray-400 text-sm mt-1">{code.topLanguage.percentage}% of your code</p>
                </div>
              </>
            ) : (
              <p className="text-2xl font-bold text-gray-500">No data</p>
            )}
          </motion.div>

          {/* Stars & Repos */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-400 text-sm uppercase tracking-wide">Total Stars</p>
                <p className="text-3xl font-bold text-yellow-400 mt-1">
                  {code.totalStars.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm uppercase tracking-wide">Public Repos</p>
                <p className="text-3xl font-bold text-white mt-1">{code.publicRepos}</p>
              </div>
            </div>
          </motion.div>
        </div>


        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="text-center text-gray-500 text-sm mt-8"
        >
          <p>Generated at {new Date(stats.generatedAt).toLocaleString()}</p>
        </motion.div>
      </div>
    </div>
  );
}
