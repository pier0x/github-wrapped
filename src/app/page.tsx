import { UsernameForm } from '@/components/UsernameForm';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4">
      <div className="text-center mb-8">
        <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4">
          GitHub Wrapped
        </h1>
        <p className="text-gray-400 text-lg max-w-md mx-auto">
          Your year in code, beautifully visualized. Enter a GitHub username to see the stats.
        </p>
      </div>

      <UsernameForm />

      <footer className="absolute bottom-8 text-gray-500 text-sm">
        <p>
          Uses public GitHub data only. No login required.
        </p>
      </footer>
    </main>
  );
}
