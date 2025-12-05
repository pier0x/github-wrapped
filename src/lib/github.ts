import { Octokit } from '@octokit/rest';
import { getCached, setCache, getCacheKey } from './cache';
import {
  GitHubData,
  GitHubUser,
  GitHubRepo,
  GitHubEvent,
  LanguageBreakdown,
  ContributionsCollection,
  YearlyCommits,
  GitHubApiError,
} from './types';

// Initialize Octokit with authentication
const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

// Number of top repos to fetch languages for
const TOP_REPOS_FOR_LANGUAGES = 20;

// Current year for the wrapped
const CURRENT_YEAR = 2025;

// How many previous years to fetch
const PREVIOUS_YEARS_COUNT = 5;

// GraphQL query for full contribution data (current year)
// Uses contributionCalendar.totalContributions which matches GitHub profile numbers
const CONTRIBUTIONS_QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalRepositoryContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
      }
    }
  }
`;

// GraphQL query for yearly contribution count (previous years)
// Uses contributionCalendar.totalContributions to match profile numbers
const YEARLY_CONTRIBUTIONS_QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
        }
      }
    }
  }
`;

interface GraphQLContributionsResponse {
  user: {
    contributionsCollection: ContributionsCollection;
  };
}

interface GraphQLYearlyContributionsResponse {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
      };
    };
  };
}

/**
 * Fetch contribution data for 2025 (Jan 1 to now)
 */
async function fetchCurrentYearContributions(username: string): Promise<ContributionsCollection> {
  // 2025: January 1, 2025 to now
  const from = new Date(`${CURRENT_YEAR}-01-01T00:00:00Z`);
  const to = new Date(); // now

  try {
    const response = await octokit.graphql<GraphQLContributionsResponse>(CONTRIBUTIONS_QUERY, {
      username,
      from: from.toISOString(),
      to: to.toISOString(),
    });

    return response.user.contributionsCollection;
  } catch (error) {
    console.error('[GraphQL Error] Failed to fetch current year contributions:', error);
    return {
      totalCommitContributions: 0,
      totalPullRequestContributions: 0,
      totalIssueContributions: 0,
      totalRepositoryContributions: 0,
      contributionCalendar: {
        totalContributions: 0,
        weeks: [],
      },
    };
  }
}

/**
 * Fetch total contributions for a specific year
 * Uses contributionCalendar.totalContributions to match GitHub profile numbers
 */
async function fetchYearlyContributions(username: string, year: number): Promise<YearlyCommits> {
  const from = new Date(`${year}-01-01T00:00:00Z`);
  const to = new Date(`${year}-12-31T23:59:59Z`);

  try {
    const response = await octokit.graphql<GraphQLYearlyContributionsResponse>(YEARLY_CONTRIBUTIONS_QUERY, {
      username,
      from: from.toISOString(),
      to: to.toISOString(),
    });

    return {
      year,
      commits: response.user.contributionsCollection.contributionCalendar.totalContributions,
    };
  } catch (error) {
    console.error(`[GraphQL Error] Failed to fetch contributions for ${year}:`, error);
    return { year, commits: 0 };
  }
}

/**
 * Fetch contributions for previous years (2024, 2023, 2022, 2021, 2020)
 */
async function fetchPreviousYearsContributions(username: string): Promise<YearlyCommits[]> {
  const years: number[] = [];
  for (let i = 1; i <= PREVIOUS_YEARS_COUNT; i++) {
    years.push(CURRENT_YEAR - i);
  }

  // Fetch all years in parallel
  const results = await Promise.all(
    years.map((year) => fetchYearlyContributions(username, year))
  );

  // Sort by year descending (most recent first)
  return results.sort((a, b) => b.year - a.year);
}

/**
 * Aggregate language bytes from multiple repo language responses
 */
function aggregateLanguages(
  languageResponses: Array<{ data: LanguageBreakdown }>
): LanguageBreakdown {
  const aggregated: LanguageBreakdown = {};

  for (const response of languageResponses) {
    for (const [language, bytes] of Object.entries(response.data)) {
      aggregated[language] = (aggregated[language] || 0) + bytes;
    }
  }

  return aggregated;
}

/**
 * Fetch all public data for a GitHub user
 */
export async function fetchUserData(username: string): Promise<GitHubData> {
  // Check cache first
  const cacheKey = getCacheKey(username);
  const cached = getCached<GitHubData>(cacheKey);

  if (cached) {
    console.log(`[Cache HIT] Returning cached data for ${username}`);
    return cached;
  }

  console.log(`[Cache MISS] Fetching fresh data for ${username}`);

  try {
    // Fetch user profile, repos, events, current year contributions, and previous years in parallel
    const [userResponse, reposResponse, eventsResponse, contributions, previousYears] = await Promise.all([
      octokit.users.getByUsername({ username }),
      octokit.repos.listForUser({
        username,
        per_page: 100,
        sort: 'updated',
        type: 'owner', // Only repos owned by the user, not forks
      }),
      octokit.activity.listPublicEventsForUser({
        username,
        per_page: 100,
      }),
      fetchCurrentYearContributions(username),
      fetchPreviousYearsContributions(username),
    ]);

    const user = userResponse.data as GitHubUser;
    const repos = reposResponse.data as GitHubRepo[];
    const events = eventsResponse.data as GitHubEvent[];

    // Get top repos by stars for language analysis
    const topRepos = [...repos]
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, TOP_REPOS_FOR_LANGUAGES);

    // Fetch languages for top repos in parallel
    const languagePromises = topRepos.map((repo) =>
      octokit.repos
        .listLanguages({
          owner: username,
          repo: repo.name,
        })
        .catch(() => ({ data: {} })) // Ignore errors for individual repos
    );

    const languageResponses = await Promise.all(languagePromises);
    const languages = aggregateLanguages(languageResponses);

    const result: GitHubData = {
      user,
      repos,
      events,
      languages,
      contributions,
      previousYears,
      fetchedAt: new Date().toISOString(),
    };

    // Store in cache
    setCache(cacheKey, result);

    return result;
  } catch (error: unknown) {
    // Handle Octokit errors
    if (error && typeof error === 'object' && 'status' in error) {
      const octokitError = error as { status: number; message?: string };

      if (octokitError.status === 404) {
        throw new GitHubApiError(
          `User '${username}' not found`,
          404,
          'USER_NOT_FOUND'
        );
      }

      if (octokitError.status === 403) {
        throw new GitHubApiError(
          'GitHub API rate limit exceeded. Please try again later.',
          403,
          'RATE_LIMITED'
        );
      }

      if (octokitError.status === 401) {
        throw new GitHubApiError(
          'GitHub API authentication failed. Check your token.',
          401,
          'AUTH_FAILED'
        );
      }

      throw new GitHubApiError(
        octokitError.message || 'GitHub API error',
        octokitError.status,
        'API_ERROR'
      );
    }

    // Unknown error
    throw new GitHubApiError(
      'Failed to fetch GitHub data',
      500,
      'UNKNOWN_ERROR'
    );
  }
}

/**
 * Validate GitHub username format
 * GitHub usernames can contain alphanumeric characters and hyphens
 * Cannot start with a hyphen, max 39 characters
 */
export function isValidUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
  return usernameRegex.test(username);
}

/**
 * Check if the GitHub token is configured
 */
export function isTokenConfigured(): boolean {
  return Boolean(process.env.GITHUB_TOKEN);
}
