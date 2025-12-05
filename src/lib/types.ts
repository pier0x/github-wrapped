// ============================================
// GitHub API Response Types (from Octokit)
// ============================================

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  size: number;
  stargazers_count: number;
  watchers_count: number;
  language: string | null;
  forks_count: number;
  open_issues_count: number;
  default_branch: string;
  topics: string[];
  visibility: string;
}

export interface GitHubEvent {
  id: string;
  type: string;
  actor: {
    id: number;
    login: string;
    avatar_url: string;
  };
  repo: {
    id: number;
    name: string;
    url: string;
  };
  payload: Record<string, unknown>;
  public: boolean;
  created_at: string;
}

// Language breakdown per repo (bytes of code)
export interface LanguageBreakdown {
  [language: string]: number;
}

// ============================================
// GitHub GraphQL Contribution Types
// ============================================

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  contributionCount: number;
  weekday: number; // 0 = Sunday, 6 = Saturday
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface ContributionCalendar {
  totalContributions: number;
  weeks: ContributionWeek[];
}

export interface ContributionsCollection {
  totalCommitContributions: number;
  totalPullRequestContributions: number;
  totalIssueContributions: number;
  totalRepositoryContributions: number;
  contributionCalendar: ContributionCalendar;
}

// Yearly commit data for historical comparison
export interface YearlyCommits {
  year: number;
  commits: number;
}

// ============================================
// Aggregated GitHub Data (raw from API)
// ============================================

export interface GitHubData {
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  languages: LanguageBreakdown;
  contributions: ContributionsCollection; // Current year (2025)
  previousYears: YearlyCommits[]; // Previous years (2024, 2023, etc.)
  fetchedAt: string;
}

// ============================================
// Calculated Stats (for wrapped display)
// These will be populated by calculations.ts later
// ============================================

export interface ProfileStats {
  username: string;
  avatarUrl: string;
  name: string | null;
  bio: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  accountAge: number; // in days
  profileUrl: string;
}

export interface CommitStats {
  totalCommits: number;
  longestStreak: number; // consecutive days
  currentStreak: number; // current consecutive days
  mostActiveMonth: {
    month: string; // e.g., "January"
    year: number;
    commits: number;
  } | null;
  mostActiveDay: {
    name: string; // e.g., "Tuesday"
    commits: number;
    percentage: number;
  } | null;
  busiestDay: {
    date: string; // YYYY-MM-DD
    contributions: number;
  } | null;
  favoriteTimeOfDay: {
    period: 'morning' | 'afternoon' | 'evening' | 'night';
    label: string; // e.g., "Morning (6am-12pm)"
    percentage: number;
  } | null;
  previousYears: YearlyCommits[]; // Historical yearly data
  contributionWeeks: ContributionWeek[]; // Weekly contribution data for heatmap
}

export interface CodeStats {
  totalStars: number;
  totalForks: number;
  topLanguage: {
    name: string;
    percentage: number;
  } | null;
  mostStarredRepo: {
    name: string;
    description: string | null;
    stars: number;
    url: string;
    language: string | null;
  } | null;
  publicRepos: number;
}

export interface WrappedStats {
  profile: ProfileStats;
  commits: CommitStats;
  code: CodeStats;
  generatedAt: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  status: number;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ============================================
// Error Types
// ============================================

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

export const isGitHubApiError = (error: unknown): error is GitHubApiError => {
  return error instanceof GitHubApiError;
};

// ============================================
// Cache Types
// ============================================

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}
