import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WrappedContainer } from '@/components/WrappedContainer';
import { fetchUserData, isValidUsername } from '@/lib/github';
import { calculateWrappedStats } from '@/lib/calculations';
import { isGitHubApiError } from '@/lib/types';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ username: string }>;
}

// Generate dynamic metadata based on the username
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;

  return {
    title: `${username}'s GitHub Wrapped`,
    description: `Check out ${username}'s GitHub stats - year in review, Spotify Wrapped style.`,
    openGraph: {
      title: `${username}'s GitHub Wrapped`,
      description: `Check out ${username}'s GitHub stats - year in review, Spotify Wrapped style.`,
    },
  };
}

export default async function UserPage({ params }: PageProps) {
  const { username } = await params;

  // Validate username format
  if (!isValidUsername(username)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Invalid Username</h1>
          <p className="text-gray-400 mb-8">
            &quot;{username}&quot; is not a valid GitHub username format.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors"
          >
            Try Another Username
          </Link>
        </div>
      </div>
    );
  }

  try {
    // Fetch GitHub data directly (server-side)
    const data = await fetchUserData(username);

    // Calculate wrapped stats
    const stats = calculateWrappedStats(data);

    return <WrappedContainer stats={stats} />;
  } catch (error: unknown) {
    console.error(`[Page Error] Failed to fetch data for ${username}:`, error);

    // Handle specific errors
    if (isGitHubApiError(error)) {
      if (error.status === 404) {
        notFound();
      }

      // Rate limited or other API error
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">
              {error.status === 403 ? 'Rate Limited' : 'Error'}
            </h1>
            <p className="text-gray-400 mb-8 max-w-md">{error.message}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors"
            >
              Go Back Home
            </Link>
          </div>
        </div>
      );
    }

    // Unknown error
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Something Went Wrong</h1>
          <p className="text-gray-400 mb-8">
            We couldn&apos;t fetch the data. Please try again later.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors"
          >
            Go Back Home
          </Link>
        </div>
      </div>
    );
  }
}
