import { Octokit } from '@octokit/rest';
import { getCached, setCache, getCacheKey } from './cache';
import {
  GitHubData,
  GitHubUser,
  GitHubRepo,
  GitHubEvent,
  LanguageBreakdown,
  GitHubApiError,
} from './types';

// Initialize Octokit with authentication
const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

// Number of top repos to fetch languages for
const TOP_REPOS_FOR_LANGUAGES = 20;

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
    // Fetch user profile, repos, and events in parallel
    const [userResponse, reposResponse, eventsResponse] = await Promise.all([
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
