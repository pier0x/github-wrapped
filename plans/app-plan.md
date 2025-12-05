# GitHub Wrapped - Project Plan

> A "Spotify Wrapped" style visualization for GitHub activity

---

## 1. Project Overview

### Concept
Users enter a GitHub username and receive a beautifully animated "year in review" showing their GitHub activity, coding patterns, and fun statistics.

### Key Constraints
- ✅ No database required
- ✅ No OAuth login (public API only)
- ✅ Single deployment on Railway
- ✅ Simple, lightweight architecture

---

## 2. Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js | 15 (App Router) |
| Language | TypeScript | 5.x |
| Runtime | React | 19 |
| Styling | Tailwind CSS | 4.x |
| Animations | Framer Motion | 11.x |
| GitHub Client | Octokit | @octokit/rest |
| Caching | node-cache | (in-memory) |
| Deployment | Railway | - |

### Why Next.js 15?
- Stable release with React 19 support
- Turbopack for fast development (`next dev --turbo`)
- App Router with server components
- API routes run server-side (hides tokens)
- Zero-config Railway deployment

---

## 3. GitHub API Strategy

### Rate Limits

| Auth Type | Rate Limit | Our Use |
|-----------|------------|---------|
| Unauthenticated | 60/hour | ❌ Too low |
| Personal Access Token | 5,000/hour | ✅ Use this |

### Implementation
Store YOUR personal access token as an environment variable. This token authenticates YOUR requests to GitHub's API, allowing you to fetch public data about ANY user at 5k requests/hour.

```
┌─────────────────────────────────────────────┐
│  Railway Server                             │
│  ENV: GITHUB_TOKEN=ghp_xxxxxxxxxxxxx        │
│                                             │
│  User requests "octocat" stats              │
│            │                                │
│            ▼                                │
│  Server fetches from GitHub API             │
│  (authenticated with YOUR token)            │
│            │                                │
│            ▼                                │
│  Returns aggregated stats to user           │
└─────────────────────────────────────────────┘
```

### API Endpoints We'll Use

| Endpoint | Purpose | Data |
|----------|---------|------|
| `GET /users/{username}` | Profile info | Avatar, bio, follower count, created_at |
| `GET /users/{username}/repos` | Repositories | All public repos, stars, forks, languages |
| `GET /users/{username}/events/public` | Activity | Last 90 days of events (commits, PRs, issues) |
| `GET /repos/{owner}/{repo}/languages` | Languages | Byte count per language per repo |
| `GET /repos/{owner}/{repo}/commits` | Commits | Commit history (for contribution patterns) |

### Important Limitations
- **Events API**: Only returns last **90 days** (max 300 events)
- **Commits**: Need to iterate through repos
- **Private activity**: Not accessible (by design)

---

## 4. Stats We Can Generate

### Profile Stats
- Total public repositories
- Total stars received (sum across repos)
- Total forks received
- Account age

### Activity Stats (from Events API - last 90 days)
- Total commits pushed
- Pull requests opened
- Issues opened
- Code reviews
- Most active day of week
- Most active time of day

### Code Stats
- Top 5 languages (by bytes across all repos)
- Repos created this year
- Most starred repository
- Average stars per repo

### Fun "Wrapped" Stats
- **Coder Personality**: Based on activity patterns
  - "Night Owl" (commits after 10pm)
  - "Early Bird" (commits before 8am)
  - "Weekend Warrior" (high weekend activity)
  - "Consistent Contributor" (even distribution)
- **Language Affinity**: "You're a TypeScript enthusiast!"
- **Productivity Score**: Relative activity level

---

## 5. Project Structure

```
github-wrapped/
├── app/
│   ├── layout.tsx                 # Root layout with fonts, metadata
│   ├── page.tsx                   # Landing page (username input)
│   ├── globals.css                # Tailwind imports
│   ├── [username]/
│   │   ├── page.tsx               # Wrapped results page
│   │   └── loading.tsx            # Loading skeleton
│   └── api/
│       └── github/
│           └── [username]/
│               └── route.ts       # API endpoint
├── components/
│   ├── UsernameForm.tsx           # Input form
│   ├── WrappedContainer.tsx       # Main wrapped view
│   ├── cards/
│   │   ├── ProfileCard.tsx        # User profile summary
│   │   ├── StatsCard.tsx          # Activity statistics
│   │   ├── LanguagesCard.tsx      # Language breakdown
│   │   ├── PersonalityCard.tsx    # Fun personality type
│   │   └── TopRepoCard.tsx        # Most starred repo
│   └── ui/
│       ├── AnimatedCounter.tsx    # Number animation
│       ├── ProgressBar.tsx        # Language bars
│       └── Card.tsx               # Base card component
├── lib/
│   ├── github.ts                  # GitHub API client
│   ├── calculations.ts            # Stats calculation logic
│   ├── cache.ts                   # In-memory caching
│   └── types.ts                   # TypeScript interfaces
├── public/
│   └── og-image.png               # Social share image
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── package.json
└── .env.local                     # Local env (GITHUB_TOKEN)
```

---

## 6. Implementation Phases

### Phase 1: Project Setup
```bash
# Create Next.js 15 project
npx create-next-app@latest github-wrapped --typescript --tailwind --app --src-dir=false

# Install dependencies
npm install @octokit/rest framer-motion node-cache

# Create GitHub PAT at: https://github.com/settings/tokens
# Scopes needed: (none - public_repo is default for public data)
```

**Environment Variables** (`.env.local`):
```env
GITHUB_TOKEN=ghp_your_personal_access_token_here
```

### Phase 2: GitHub API Client

**`lib/github.ts`** - Core API wrapper:
```typescript
import { Octokit } from '@octokit/rest';
import NodeCache from 'node-cache';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

// Cache results for 10 minutes
const cache = new NodeCache({ stdTTL: 600 });

export async function fetchUserData(username: string) {
  const cacheKey = `user:${username}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  // Parallel fetches for speed
  const [user, repos, events] = await Promise.all([
    octokit.users.getByUsername({ username }),
    octokit.repos.listForUser({ username, per_page: 100, sort: 'updated' }),
    octokit.activity.listPublicEventsForUser({ username, per_page: 100 }),
  ]);

  // Fetch languages for top repos
  const topRepos = repos.data.slice(0, 20);
  const languagePromises = topRepos.map((repo) =>
    octokit.repos.listLanguages({ owner: username, repo: repo.name })
  );
  const languages = await Promise.all(languagePromises);

  const result = {
    user: user.data,
    repos: repos.data,
    events: events.data,
    languages: aggregateLanguages(languages),
  };

  cache.set(cacheKey, result);
  return result;
}
```

### Phase 3: Stats Calculation

**`lib/calculations.ts`** - Transform raw data into stats:
```typescript
export function calculateStats(data: GitHubData): WrappedStats {
  const { user, repos, events, languages } = data;

  // Total stars
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  // Activity by day/hour
  const commitsByDay = analyzeEventTiming(events);

  // Personality type
  const personality = determinePersonality(commitsByDay);

  // Top language
  const topLanguage = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)[0];

  return {
    profile: {
      username: user.login,
      avatarUrl: user.avatar_url,
      name: user.name,
      bio: user.bio,
      followers: user.followers,
      publicRepos: user.public_repos,
    },
    activity: {
      totalCommits: countEventType(events, 'PushEvent'),
      pullRequests: countEventType(events, 'PullRequestEvent'),
      issues: countEventType(events, 'IssuesEvent'),
      mostActiveDay: findMostActiveDay(commitsByDay),
    },
    code: {
      totalStars,
      totalForks: repos.reduce((sum, repo) => sum + repo.forks_count, 0),
      topLanguages: getTopLanguages(languages, 5),
      mostStarredRepo: findMostStarred(repos),
    },
    fun: {
      personality,
      languageEmoji: getLanguageEmoji(topLanguage[0]),
      funFact: generateFunFact(data),
    },
  };
}
```

### Phase 4: API Route

**`app/api/github/[username]/route.ts`**:
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { fetchUserData } from '@/lib/github';
import { calculateStats } from '@/lib/calculations';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    const data = await fetchUserData(username);
    const stats = calculateStats(data);
    return NextResponse.json(stats);
  } catch (error: any) {
    if (error.status === 404) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to fetch GitHub data' },
      { status: 500 }
    );
  }
}
```

### Phase 5: Frontend Components

**Landing Page** (`app/page.tsx`):
```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [username, setUsername] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      router.push(`/${username.trim()}`);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <h1 className="text-5xl font-bold text-white mb-8">
        GitHub Wrapped
      </h1>
      <form onSubmit={handleSubmit} className="flex gap-4">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter GitHub username"
          className="px-6 py-3 rounded-lg bg-white/10 text-white placeholder:text-gray-400 border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          type="submit"
          className="px-8 py-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
        >
          Generate
        </button>
      </form>
    </main>
  );
}
```

**Results Page** (`app/[username]/page.tsx`):
```typescript
import { WrappedContainer } from '@/components/WrappedContainer';

interface Props {
  params: Promise<{ username: string }>;
}

export default async function UserPage({ params }: Props) {
  const { username } = await params;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/${username}`,
    { next: { revalidate: 600 } } // Cache for 10 min
  );

  if (!res.ok) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <p className="text-white text-xl">User not found</p>
      </div>
    );
  }

  const stats = await res.json();
  return <WrappedContainer stats={stats} />;
}
```

### Phase 6: Animations with Framer Motion

**`components/WrappedContainer.tsx`** (simplified):
```typescript
'use client';

import { motion } from 'framer-motion';
import { ProfileCard } from './cards/ProfileCard';
import { StatsCard } from './cards/StatsCard';
import { LanguagesCard } from './cards/LanguagesCard';

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.2, duration: 0.5 },
  }),
};

export function WrappedContainer({ stats }: { stats: WrappedStats }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {[ProfileCard, StatsCard, LanguagesCard].map((Card, i) => (
          <motion.div
            key={i}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
          >
            <Card stats={stats} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
```

---

## 7. Railway Deployment

### Step 1: Prepare Repository
```bash
# Initialize git if not already
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
gh repo create github-wrapped --public --push
```

### Step 2: Deploy to Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your `github-wrapped` repository
5. Railway auto-detects Next.js ✓

### Step 3: Configure Environment Variables

In Railway dashboard → Variables:
```
GITHUB_TOKEN=ghp_your_token_here
NEXT_PUBLIC_BASE_URL=https://your-app.up.railway.app
```

### Step 4: Generate Domain

1. Go to Settings → Networking
2. Click "Generate Domain"
3. You'll get: `https://github-wrapped-xxxx.up.railway.app`

### Railway Configuration (optional)

Create `railway.toml` in project root:
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm start"
healthcheckPath = "/"
restartPolicyType = "on_failure"
restartPolicyMaxRetries = 3
```

---

## 8. Environment Variables Summary

| Variable | Where | Value |
|----------|-------|-------|
| `GITHUB_TOKEN` | Railway + `.env.local` | Your GitHub PAT |
| `NEXT_PUBLIC_BASE_URL` | Railway + `.env.local` | Your Railway URL |

---

## 9. Getting a GitHub Personal Access Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: `github-wrapped-app`
4. Expiration: 90 days (or custom)
5. Scopes: **None required** (public data access is default)
6. Click "Generate token"
7. Copy and save immediately (won't be shown again)

---

## 10. Estimated API Calls Per User Request

| Call | Count |
|------|-------|
| Get user profile | 1 |
| List repos (100 max) | 1 |
| List events (100 max) | 1 |
| Get languages (top 20 repos) | 20 |
| **Total per user** | ~23 |

With 5,000 requests/hour limit:
- **~217 unique users per hour** before rate limit
- With 10-minute caching: effectively unlimited for repeated lookups

---

## 11. Optional Enhancements

| Feature | Difficulty | Description |
|---------|------------|-------------|
| Share as image | Medium | Use `html-to-image` to export cards as PNG |
| Compare users | Low | Side-by-side stats comparison |
| Year selector | Medium | Filter events by specific year |
| Dark/Light mode | Low | Theme toggle |
| Social meta tags | Low | OG images for Twitter/LinkedIn sharing |

---

## 12. File Checklist

### Must Create
- [ ] `app/layout.tsx`
- [ ] `app/page.tsx`
- [ ] `app/globals.css`
- [ ] `app/[username]/page.tsx`
- [ ] `app/[username]/loading.tsx`
- [ ] `app/api/github/[username]/route.ts`
- [ ] `lib/github.ts`
- [ ] `lib/calculations.ts`
- [ ] `lib/types.ts`
- [ ] `components/WrappedContainer.tsx`
- [ ] `components/cards/*.tsx` (5 cards)
- [ ] `tailwind.config.ts`
- [ ] `next.config.ts`
- [ ] `.env.local`

### Dependencies to Install
```bash
npm install @octokit/rest framer-motion node-cache
```

---

## 13. Commands Quick Reference

```bash
# Development
npm run dev              # Start dev server (port 3000)
npm run dev -- --turbo   # Start with Turbopack (faster)

# Production
npm run build           # Build for production
npm start               # Start production server

# Deployment
railway up              # Deploy via Railway CLI
```

---

## Ready to Build! 🚀

This document contains everything needed to build and deploy GitHub Wrapped. The architecture is intentionally simple: one Next.js app, no database, server-side API calls with caching.

**Next Steps:**
1. Create the project with `create-next-app`
2. Set up the GitHub API client
3. Build the calculation logic
4. Create the UI components
5. Deploy to Railway

---

*Document created for GitHub Wrapped project*