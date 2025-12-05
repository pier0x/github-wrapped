'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WrappedStats } from '@/lib/types';
import { ContributionGraph } from './ContributionGraph';
import { YearlyChart } from './YearlyChart';
import Image from 'next/image';

interface WrappedSlidesProps {
  stats: WrappedStats;
}

// Slide wrapper component for consistent full-screen centered layout
function Slide({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-screen h-screen flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">{children}</div>
    </div>
  );
}

// Animation variants for slide transitions
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

export function WrappedSlides({ stats }: WrappedSlidesProps) {
  const { profile, commits, code } = stats;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  // Define all slides
  const slides = [
    // Slide 0: Profile Intro
    {
      id: 'profile',
      content: (
        <Slide>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <Image
              src={profile.avatarUrl}
              alt={profile.username}
              width={160}
              height={160}
              className="rounded-full ring-4 ring-purple-500/50 mx-auto mb-6"
            />
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2">
              {profile.name || profile.username}
            </h1>
            <p className="text-gray-400 text-xl mb-6">@{profile.username}</p>
            {profile.bio && (
              <p className="text-gray-300 text-lg max-w-md mx-auto mb-8">{profile.bio}</p>
            )}
            <div className="flex justify-center gap-8 text-gray-300">
              <span>
                <strong className="text-white text-2xl">{profile.followers.toLocaleString()}</strong>
                <br />
                <span className="text-sm">followers</span>
              </span>
              <span>
                <strong className="text-white text-2xl">{profile.publicRepos}</strong>
                <br />
                <span className="text-sm">repos</span>
              </span>
            </div>
            <p className="text-purple-400 mt-8 text-lg">Your 2025 GitHub Wrapped</p>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 1: Contribution Graph
    {
      id: 'graph',
      content: (
        <Slide>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-white text-center mb-8">
              Your Contribution Graph
            </h2>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <ContributionGraph
                weeks={commits.contributionWeeks}
                totalContributions={commits.totalCommits}
              />
            </div>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 2: Total Contributions - Big Number
    {
      id: 'total',
      content: (
        <Slide>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
            className="text-center"
          >
            <p className="text-gray-400 text-xl mb-4">In 2025, you made</p>
            <div className="text-8xl sm:text-9xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              {commits.totalCommits.toLocaleString()}
            </div>
            <p className="text-gray-400 text-2xl mt-4">contributions</p>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 3: Streaks
    {
      id: 'streaks',
      content: (
        <Slide>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-white mb-12">Your Streaks</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto">
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white/5 rounded-2xl p-8 border border-white/10"
              >
                <div className="text-6xl font-bold text-orange-400 mb-2">
                  {commits.longestStreak}
                </div>
                <p className="text-gray-400 text-lg">day longest streak</p>
              </motion.div>
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white/5 rounded-2xl p-8 border border-white/10"
              >
                <div className="text-6xl font-bold text-green-400 mb-2">
                  {commits.currentStreak}
                </div>
                <p className="text-gray-400 text-lg">day current streak</p>
                {commits.currentStreak > 0 && (
                  <p className="text-orange-400 mt-2 text-sm">Keep it going!</p>
                )}
              </motion.div>
            </div>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 4: Activity Patterns
    {
      id: 'activity',
      content: (
        <Slide>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-white mb-12">Your Coding Patterns</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
              {commits.mostActiveMonth && (
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10"
                >
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Most Active Month</p>
                  <div className="text-4xl font-bold text-green-400">
                    {commits.mostActiveMonth.month}
                  </div>
                  <p className="text-gray-500 text-sm mt-1">
                    {commits.mostActiveMonth.commits} contributions
                  </p>
                </motion.div>
              )}
              {commits.mostActiveDay && (
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10"
                >
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Favorite Day</p>
                  <div className="text-4xl font-bold text-blue-400">
                    {commits.mostActiveDay.name}
                  </div>
                  <p className="text-gray-500 text-sm mt-1">
                    {commits.mostActiveDay.percentage}% of contributions
                  </p>
                </motion.div>
              )}
              {commits.busiestDay && (
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10"
                >
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Busiest Day</p>
                  <div className="text-4xl font-bold text-cyan-400">
                    {new Date(commits.busiestDay.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                  <p className="text-gray-500 text-sm mt-1">
                    {commits.busiestDay.contributions} contributions
                  </p>
                </motion.div>
              )}
              {commits.favoriteTimeOfDay && (
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10"
                >
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Favorite Time</p>
                  <div className="text-4xl font-bold text-amber-400">
                    {commits.favoriteTimeOfDay.label}
                  </div>
                  <p className="text-gray-500 text-sm mt-1">
                    {commits.favoriteTimeOfDay.percentage}% of pushes
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 5: Code Stats
    {
      id: 'code',
      content: (
        <Slide>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-white mb-12">Your Code</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
              {code.topLanguage && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: 'spring' }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10"
                >
                  <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Top Language</p>
                  <div className="text-3xl font-bold text-purple-400">
                    {code.topLanguage.name}
                  </div>
                  <p className="text-gray-500 text-sm mt-1">
                    {code.topLanguage.percentage}% of code
                  </p>
                </motion.div>
              )}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10"
              >
                <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Total Stars</p>
                <div className="text-3xl font-bold text-yellow-400">
                  {code.totalStars.toLocaleString()}
                </div>
                <p className="text-gray-500 text-sm mt-1">across all repos</p>
              </motion.div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10"
              >
                <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">Public Repos</p>
                <div className="text-3xl font-bold text-white">
                  {code.publicRepos}
                </div>
                <p className="text-gray-500 text-sm mt-1">repositories</p>
              </motion.div>
            </div>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 6: Yearly Comparison Chart
    {
      id: 'yearly',
      content: (
        <Slide>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-white text-center mb-8">
              Your Journey Over the Years
            </h2>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <YearlyChart
                currentYear={2025}
                currentYearContributions={commits.totalCommits}
                previousYears={commits.previousYears}
              />
            </div>
          </motion.div>
        </Slide>
      ),
    },

    // Slide 7: Final Summary
    {
      id: 'summary',
      content: (
        <Slide>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              That&apos;s a wrap, {profile.name?.split(' ')[0] || profile.username}!
            </h2>
            <p className="text-gray-400 text-lg mb-10">Here&apos;s your 2025 summary</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mb-10">
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {commits.totalCommits.toLocaleString()}
                </div>
                <p className="text-gray-500 text-xs mt-1">contributions</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="text-2xl font-bold text-orange-400">
                  {commits.longestStreak}
                </div>
                <p className="text-gray-500 text-xs mt-1">day streak</p>
              </div>
              {code.topLanguage && (
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="text-2xl font-bold text-purple-400">
                    {code.topLanguage.name}
                  </div>
                  <p className="text-gray-500 text-xs mt-1">top language</p>
                </div>
              )}
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="text-2xl font-bold text-yellow-400">
                  {code.totalStars.toLocaleString()}
                </div>
                <p className="text-gray-500 text-xs mt-1">stars earned</p>
              </div>
            </div>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg shadow-purple-500/25"
            >
              Download Summary
            </motion.button>
            <p className="text-gray-500 text-sm mt-4">Coming soon!</p>
          </motion.div>
        </Slide>
      ),
    },
  ];

  const totalSlides = slides.length;

  const goToNext = () => {
    if (currentSlide < totalSlides - 1) {
      setDirection(1);
      setCurrentSlide((prev) => prev + 1);
    }
  };

  const goToPrev = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((prev) => prev - 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 overflow-hidden relative">
      {/* Slide content */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentSlide}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {slides[currentSlide].content}
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setDirection(index > currentSlide ? 1 : -1);
              setCurrentSlide(index);
            }}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide
                ? 'bg-purple-400 w-6'
                : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>

      {/* Navigation buttons */}
      <div className="fixed bottom-8 right-8 flex gap-3">
        <button
          onClick={goToPrev}
          disabled={currentSlide === 0}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            currentSlide === 0
              ? 'bg-white/10 text-gray-600 cursor-not-allowed'
              : 'bg-white/20 text-white hover:bg-white/30'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <button
          onClick={goToNext}
          disabled={currentSlide === totalSlides - 1}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            currentSlide === totalSlides - 1
              ? 'bg-white/10 text-gray-600 cursor-not-allowed'
              : 'bg-purple-500 text-white hover:bg-purple-600'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* Slide counter */}
      <div className="fixed top-8 right-8 text-gray-500 text-sm">
        {currentSlide + 1} / {totalSlides}
      </div>

      {/* Back to home */}
      <button
        onClick={() => window.location.href = '/'}
        className="fixed top-8 left-8 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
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
      </button>
    </div>
  );
}
