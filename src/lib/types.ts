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
// Aggregated GitHub Data (raw from API)
// ============================================

export interface GitHubData {
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  languages: LanguageBreakdown;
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

export interface ActivityStats {
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  totalReviews: number;
  mostActiveDay: string | null;
  mostActiveHour: number | null;
  eventsLast90Days: number;
}

export interface CodeStats {
  totalStars: number;
  totalForks: number;
  topLanguages: Array<{ language: string; bytes: number; percentage: number }>;
  mostStarredRepo: {
    name: string;
    stars: number;
    url: string;
  } | null;
  reposCreatedThisYear: number;
  averageStarsPerRepo: number;
}

export interface FunStats {
  personality: string;
  personalityDescription: string;
  topLanguage: string | null;
  funFact: string;
}

export interface WrappedStats {
  profile: ProfileStats;
  activity: ActivityStats;
  code: CodeStats;
  fun: FunStats;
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
