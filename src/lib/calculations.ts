import {
  GitHubData,
  WrappedStats,
  CommitStats,
  CodeStats,
  ProfileStats,
  ContributionDay,
  GitHubEvent,
} from './types';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

/**
 * Flatten contribution weeks into a sorted array of days
 */
function flattenContributionDays(data: GitHubData): ContributionDay[] {
  const days: ContributionDay[] = [];

  for (const week of data.contributions.contributionCalendar.weeks) {
    for (const day of week.contributionDays) {
      days.push(day);
    }
  }

  // Sort by date
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Calculate the longest streak of consecutive days with contributions
 */
function calculateLongestStreak(days: ContributionDay[]): number {
  if (days.length === 0) return 0;

  let longestStreak = 0;
  let currentStreak = 0;

  for (const day of days) {
    if (day.contributionCount > 0) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  return longestStreak;
}

/**
 * Calculate the current streak (consecutive days up to today)
 */
function calculateCurrentStreak(days: ContributionDay[]): number {
  if (days.length === 0) return 0;

  // Start from the end (most recent day) and count backwards
  let streak = 0;
  const today = new Date().toISOString().split('T')[0];

  // Find today or the most recent day
  const reversedDays = [...days].reverse();
  let startIndex = 0;

  // If today has no contributions, start from yesterday
  if (reversedDays[0]?.date === today && reversedDays[0]?.contributionCount === 0) {
    startIndex = 1;
  }

  for (let i = startIndex; i < reversedDays.length; i++) {
    const day = reversedDays[i];
    if (day.contributionCount > 0) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate the most active month
 */
function calculateMostActiveMonth(days: ContributionDay[]): CommitStats['mostActiveMonth'] {
  if (days.length === 0) return null;

  const monthlyContributions: Record<string, { month: number; year: number; commits: number }> = {};

  for (const day of days) {
    const date = new Date(day.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;

    if (!monthlyContributions[key]) {
      monthlyContributions[key] = {
        month: date.getMonth(),
        year: date.getFullYear(),
        commits: 0,
      };
    }

    monthlyContributions[key].commits += day.contributionCount;
  }

  const entries = Object.values(monthlyContributions);
  if (entries.length === 0) return null;

  const mostActive = entries.reduce((max, current) =>
    current.commits > max.commits ? current : max
  );

  if (mostActive.commits === 0) return null;

  return {
    month: MONTH_NAMES[mostActive.month],
    year: mostActive.year,
    commits: mostActive.commits,
  };
}

/**
 * Calculate the most active day of the week
 */
function calculateMostActiveDay(days: ContributionDay[]): CommitStats['mostActiveDay'] {
  if (days.length === 0) return null;

  const dailyContributions = [0, 0, 0, 0, 0, 0, 0]; // Sunday to Saturday
  let totalContributions = 0;

  for (const day of days) {
    dailyContributions[day.weekday] += day.contributionCount;
    totalContributions += day.contributionCount;
  }

  if (totalContributions === 0) return null;

  let maxDay = 0;
  let maxCommits = 0;

  for (let i = 0; i < 7; i++) {
    if (dailyContributions[i] > maxCommits) {
      maxCommits = dailyContributions[i];
      maxDay = i;
    }
  }

  return {
    name: DAY_NAMES[maxDay],
    commits: maxCommits,
    percentage: Math.round((maxCommits / totalContributions) * 100),
  };
}

/**
 * Find the single busiest day of the year (most contributions)
 */
function calculateBusiestDay(days: ContributionDay[]): CommitStats['busiestDay'] {
  if (days.length === 0) return null;

  let busiestDay: ContributionDay | null = null;

  for (const day of days) {
    if (!busiestDay || day.contributionCount > busiestDay.contributionCount) {
      busiestDay = day;
    }
  }

  if (!busiestDay || busiestDay.contributionCount === 0) return null;

  return {
    date: busiestDay.date,
    contributions: busiestDay.contributionCount,
  };
}

/**
 * Time period definitions for coding time analysis
 */
const TIME_PERIODS = {
  morning: { start: 6, end: 12, label: 'Morning', emoji: '🌅' },
  afternoon: { start: 12, end: 18, label: 'Afternoon', emoji: '☀️' },
  evening: { start: 18, end: 22, label: 'Evening', emoji: '🌆' },
  night: { start: 22, end: 6, label: 'Night', emoji: '🌙' },
} as const;

/**
 * Determine which time period an hour falls into
 */
function getTimePeriod(hour: number): 'morning' | 'afternoon' | 'evening' | 'night' {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night'; // 22-23 and 0-5
}

/**
 * Calculate favorite time of day for coding based on event timestamps
 * Uses PushEvent timestamps from the GitHub Events API
 */
function calculateFavoriteTimeOfDay(events: GitHubEvent[]): CommitStats['favoriteTimeOfDay'] {
  // Filter for push events (actual coding activity)
  const pushEvents = events.filter((e) => e.type === 'PushEvent');

  if (pushEvents.length === 0) return null;

  // Count events by time period
  const periodCounts: Record<'morning' | 'afternoon' | 'evening' | 'night', number> = {
    morning: 0,
    afternoon: 0,
    evening: 0,
    night: 0,
  };

  for (const event of pushEvents) {
    const date = new Date(event.created_at);
    const hour = date.getUTCHours(); // Using UTC since GitHub stores in UTC
    const period = getTimePeriod(hour);
    periodCounts[period]++;
  }

  // Find the most common period
  const totalEvents = pushEvents.length;
  let maxPeriod: 'morning' | 'afternoon' | 'evening' | 'night' = 'morning';
  let maxCount = 0;

  for (const [period, count] of Object.entries(periodCounts) as Array<
    ['morning' | 'afternoon' | 'evening' | 'night', number]
  >) {
    if (count > maxCount) {
      maxCount = count;
      maxPeriod = period;
    }
  }

  if (maxCount === 0) return null;

  const periodInfo = TIME_PERIODS[maxPeriod];

  return {
    period: maxPeriod,
    label: periodInfo.label,
    percentage: Math.round((maxCount / totalEvents) * 100),
  };
}

/**
 * Calculate commit stats from contribution data
 * Uses contributionCalendar.totalContributions which matches GitHub profile numbers
 */
function calculateCommitStats(data: GitHubData): CommitStats {
  const days = flattenContributionDays(data);

  return {
    // Use totalContributions from calendar - this matches the number on GitHub profiles
    totalCommits: data.contributions.contributionCalendar.totalContributions,
    longestStreak: calculateLongestStreak(days),
    currentStreak: calculateCurrentStreak(days),
    mostActiveMonth: calculateMostActiveMonth(days),
    mostActiveDay: calculateMostActiveDay(days),
    busiestDay: calculateBusiestDay(days),
    favoriteTimeOfDay: calculateFavoriteTimeOfDay(data.events),
    previousYears: data.previousYears,
    contributionWeeks: data.contributions.contributionCalendar.weeks,
  };
}

/**
 * Calculate code stats from repos and languages
 */
function calculateCodeStats(data: GitHubData): CodeStats {
  const { repos, languages } = data;

  // Total stars and forks
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);

  // Top language
  const languageEntries = Object.entries(languages);
  const totalBytes = languageEntries.reduce((sum, [, bytes]) => sum + bytes, 0);

  let topLanguage: CodeStats['topLanguage'] = null;
  if (languageEntries.length > 0 && totalBytes > 0) {
    const sorted = languageEntries.sort(([, a], [, b]) => b - a);
    const [name, bytes] = sorted[0];
    topLanguage = {
      name,
      percentage: Math.round((bytes / totalBytes) * 100),
    };
  }

  // Most starred repo
  let mostStarredRepo: CodeStats['mostStarredRepo'] = null;
  if (repos.length > 0) {
    const sorted = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count);
    const top = sorted[0];
    if (top.stargazers_count > 0) {
      mostStarredRepo = {
        name: top.name,
        description: top.description,
        stars: top.stargazers_count,
        url: top.html_url,
        language: top.language,
      };
    }
  }

  return {
    totalStars,
    totalForks,
    topLanguage,
    mostStarredRepo,
    publicRepos: repos.length,
  };
}

/**
 * Calculate profile stats
 */
function calculateProfileStats(data: GitHubData): ProfileStats {
  const { user } = data;

  // Calculate account age in days
  const createdAt = new Date(user.created_at);
  const now = new Date();
  const accountAge = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

  return {
    username: user.login,
    avatarUrl: user.avatar_url,
    name: user.name,
    bio: user.bio,
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    accountAge,
    profileUrl: user.html_url,
  };
}

/**
 * Calculate all wrapped stats from GitHub data
 */
export function calculateWrappedStats(data: GitHubData): WrappedStats {
  return {
    profile: calculateProfileStats(data),
    commits: calculateCommitStats(data),
    code: calculateCodeStats(data),
    generatedAt: new Date().toISOString(),
  };
}
