import { NextRequest, NextResponse } from 'next/server';
import { fetchUserData, isValidUsername, isTokenConfigured } from '@/lib/github';
import { isGitHubApiError, ApiResponse, GitHubData } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
): Promise<NextResponse<ApiResponse<GitHubData>>> {
  const { username } = await params;

  // Check if GitHub token is configured
  if (!isTokenConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: 'GitHub API token not configured. Please set GITHUB_TOKEN environment variable.',
        status: 500,
      },
      { status: 500 }
    );
  }

  // Validate username format
  if (!isValidUsername(username)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid GitHub username format. Usernames can only contain alphanumeric characters and hyphens.',
        status: 400,
      },
      { status: 400 }
    );
  }

  try {
    const data = await fetchUserData(username);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: unknown) {
    console.error(`[API Error] Failed to fetch data for ${username}:`, error);

    if (isGitHubApiError(error)) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          status: error.status,
        },
        { status: error.status }
      );
    }

    // Unknown error
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred while fetching GitHub data.',
        status: 500,
      },
      { status: 500 }
    );
  }
}
