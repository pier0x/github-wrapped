'use client';

import { motion } from 'framer-motion';
import { GitHubData } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';

interface WrappedContainerProps {
  data: GitHubData;
}

export function WrappedContainer({ data }: WrappedContainerProps) {
  const { user, repos, events, languages } = data;

  // Sort languages by bytes
  const sortedLanguages = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Calculate total stars
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  // Find most starred repo
  const mostStarredRepo = repos.reduce(
    (max, repo) => (repo.stargazers_count > (max?.stargazers_count || 0) ? repo : max),
    repos[0]
  );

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
              src={user.avatar_url}
              alt={user.login}
              width={120}
              height={120}
              className="rounded-full ring-4 ring-purple-500/50"
            />
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-white">
                {user.name || user.login}
              </h1>
              <p className="text-gray-400 text-lg">@{user.login}</p>
              {user.bio && (
                <p className="text-gray-300 mt-2 max-w-md">{user.bio}</p>
              )}
              <div className="flex flex-wrap gap-4 mt-4 justify-center sm:justify-start">
                <span className="text-gray-300">
                  <strong className="text-white">{user.followers}</strong> followers
                </span>
                <span className="text-gray-300">
                  <strong className="text-white">{user.following}</strong> following
                </span>
                <span className="text-gray-300">
                  <strong className="text-white">{user.public_repos}</strong> repos
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Total Stars */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <p className="text-gray-400 text-sm uppercase tracking-wide">Total Stars</p>
            <p className="text-4xl font-bold text-white mt-2">{totalStars}</p>
          </motion.div>

          {/* Total Repos */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <p className="text-gray-400 text-sm uppercase tracking-wide">Public Repos</p>
            <p className="text-4xl font-bold text-white mt-2">{repos.length}</p>
          </motion.div>

          {/* Recent Events */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <p className="text-gray-400 text-sm uppercase tracking-wide">Recent Events</p>
            <p className="text-4xl font-bold text-white mt-2">{events.length}</p>
          </motion.div>
        </div>

        {/* Languages Card */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 mb-6 border border-white/10"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Top Languages</h2>
          <div className="space-y-3">
            {sortedLanguages.map(([language, bytes], index) => {
              const totalBytes = sortedLanguages.reduce((sum, [, b]) => sum + b, 0);
              const percentage = Math.round((bytes / totalBytes) * 100);
              return (
                <motion.div
                  key={language}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                >
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white font-medium">{language}</span>
                    <span className="text-gray-400">{percentage}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Most Starred Repo */}
        {mostStarredRepo && mostStarredRepo.stargazers_count > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/10"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Most Starred Repository</h2>
            <a
              href={mostStarredRepo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block hover:bg-white/5 rounded-lg p-4 -m-4 transition-colors"
            >
              <p className="text-lg font-medium text-purple-400">{mostStarredRepo.name}</p>
              {mostStarredRepo.description && (
                <p className="text-gray-400 mt-1">{mostStarredRepo.description}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {mostStarredRepo.stargazers_count}
                </span>
                {mostStarredRepo.language && (
                  <span>{mostStarredRepo.language}</span>
                )}
              </div>
            </a>
          </motion.div>
        )}

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          className="text-center text-gray-500 text-sm mt-8"
        >
          <p>Data fetched at {new Date(data.fetchedAt).toLocaleString()}</p>
        </motion.div>
      </div>
    </div>
  );
}
