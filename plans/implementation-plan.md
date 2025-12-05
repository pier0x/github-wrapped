# GitHub Wrapped - Implementation Plan (Infrastructure Focus)

> This plan focuses on setting up all infrastructure before tackling the "wrapped" content/stats specifics.

---

## Current State Analysis

**Already Done:**
- Next.js 16.0.7 initialized (App Router, Turbopack-ready)
- React 19.2.0 installed
- Tailwind CSS 4 configured
- TypeScript configured with `@/*` path alias mapping to `./src/*`
- Basic boilerplate pages exist

**Project uses `src/` directory** (not root `app/` as in original plan)

---

## Phase 1: Dependencies

### Install Required Packages

```bash
npm install @octokit/rest framer-motion node-cache
```

| Package | Purpose |
|---------|---------|
| `@octokit/rest` | Type-safe GitHub API client |
| `framer-motion` | Animation library for wrapped cards |
| `node-cache` | In-memory caching to reduce API calls |

---

## Phase 2: Directory Structure

Create the following structure:

```
src/
├── app/
│   ├── layout.tsx           ← UPDATE (metadata, fonts)
│   ├── page.tsx             ← UPDATE (landing page with form)
│   ├── globals.css          ← UPDATE (add custom styles)
│   ├── [username]/
│   │   ├── page.tsx         ← CREATE (results page)
│   │   └── loading.tsx      ← CREATE (loading skeleton)
│   └── api/
│       └── github/
│           └── [username]/
│               └── route.ts ← CREATE (API endpoint)
├── components/
│   ├── UsernameForm.tsx     ← CREATE (input form)
│   └── WrappedContainer.tsx ← CREATE (main wrapper - shell for now)
└── lib/
    ├── types.ts             ← CREATE (TypeScript interfaces)
    ├── github.ts            ← CREATE (GitHub API client)
    └── cache.ts             ← CREATE (caching utilities)
```

---

## Phase 3: Type Definitions

**File: `src/lib/types.ts`**

Define all TypeScript interfaces for:

1. **Raw GitHub API responses** (from Octokit)
   - `GitHubUser` - user profile data
   - `GitHubRepo` - repository data
   - `GitHubEvent` - activity events

2. **Aggregated data structure**
   - `GitHubData` - combined raw data from all API calls

3. **Calculated stats structure** (shell for now)
   - `WrappedStats` - the final processed stats object
   - `ProfileStats`, `ActivityStats`, `CodeStats` - sub-sections

4. **API response types**
   - `ApiResponse<T>` - success/error wrapper
   - `ApiError` - error structure

---

## Phase 4: Caching Layer

**File: `src/lib/cache.ts`**

Implement:
- Initialize `node-cache` with 10-minute TTL
- `getCached<T>(key: string): T | undefined`
- `setCache<T>(key: string, data: T): void`
- `getCacheKey(username: string): string`

Purpose: Prevent redundant API calls for the same user within 10 minutes.

---

## Phase 5: GitHub API Client

**File: `src/lib/github.ts`**

Implement:

1. **Initialize Octokit client** with `process.env.GITHUB_TOKEN`

2. **Core fetch function: `fetchUserData(username: string)`**
   - Fetch in parallel:
     - `GET /users/{username}` - profile
     - `GET /users/{username}/repos` - repositories (up to 100)
     - `GET /users/{username}/events/public` - recent activity
   - For top N repos, fetch languages:
     - `GET /repos/{owner}/{repo}/languages`
   - Check cache before fetching
   - Store result in cache

3. **Error handling**
   - 404 → User not found
   - 403 → Rate limited
   - Other → Generic error

4. **Return type:** `GitHubData` (raw aggregated data)

---

## Phase 6: API Route

**File: `src/app/api/github/[username]/route.ts`**

Implement:

```typescript
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
): Promise<NextResponse>
```

Logic:
1. Extract username from params
2. Validate username format (alphanumeric + hyphens)
3. Call `fetchUserData(username)`
4. For now, return raw `GitHubData` (stats calculation comes later)
5. Handle errors with appropriate status codes

Response structure:
```typescript
// Success
{ success: true, data: GitHubData }

// Error
{ success: false, error: string, status: number }
```

---

## Phase 7: Environment Configuration

**File: `.env.local`** (create from template)

```env
# GitHub Personal Access Token
# Get one at: https://github.com/settings/tokens
# No special scopes needed for public data
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx

# Base URL for API calls (set to localhost for dev)
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

**File: `.env.example`** (commit this, not .env.local)

```env
GITHUB_TOKEN=your_github_token_here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## Phase 8: Update Layout

**File: `src/app/layout.tsx`**

Update:
- Title: "GitHub Wrapped"
- Description: "Your GitHub year in review - Spotify Wrapped style"
- Keep Geist fonts (they're nice)
- Add dark mode class to html/body if needed

---

## Phase 9: Landing Page

**File: `src/app/page.tsx`**

Replace boilerplate with:
- Full-screen gradient background
- Centered "GitHub Wrapped" title
- `<UsernameForm />` component
- Brief tagline/description

---

## Phase 10: Username Form Component

**File: `src/components/UsernameForm.tsx`**

Client component with:
- Text input for GitHub username
- Submit button
- Basic validation (not empty, valid characters)
- On submit: `router.push(\`/${username}\`)`
- Loading state on submit

---

## Phase 11: Results Page Shell

**File: `src/app/[username]/page.tsx`**

Server component that:
1. Extracts username from params
2. Calls internal API: `fetch(\`/api/github/${username}\`)`
3. Handles 404 (user not found) with friendly message
4. Passes data to `<WrappedContainer />` (for now, just display raw JSON)

---

## Phase 12: Loading State

**File: `src/app/[username]/loading.tsx`**

Simple loading skeleton:
- Matches the gradient background
- Animated spinner or pulsing cards
- "Loading {username}'s wrapped..." text

---

## Phase 13: Wrapped Container Shell

**File: `src/components/WrappedContainer.tsx`**

Client component (for future animations) that:
- Receives `data` prop with GitHub data
- For now: Display formatted JSON or simple data dump
- Placeholder for future card components

---

## Phase 14: Verification Checklist

Before moving to "wrapped content" phase, verify:

- [ ] `npm run dev` starts without errors
- [ ] Landing page loads with username form
- [ ] Form navigates to `/username` on submit
- [ ] Loading state appears while fetching
- [ ] API route fetches data from GitHub
- [ ] Data displays on results page (even if raw)
- [ ] 404 handling works for non-existent users
- [ ] Rate limit errors are handled gracefully
- [ ] Cache prevents duplicate API calls within 10 minutes

---

## File Creation Order

Execute in this order to avoid import errors:

1. Install dependencies
2. Create `.env.local` and `.env.example`
3. Create `src/lib/types.ts`
4. Create `src/lib/cache.ts`
5. Create `src/lib/github.ts`
6. Create `src/app/api/github/[username]/route.ts`
7. Create `src/components/UsernameForm.tsx`
8. Create `src/components/WrappedContainer.tsx`
9. Update `src/app/layout.tsx`
10. Update `src/app/page.tsx`
11. Create `src/app/[username]/loading.tsx`
12. Create `src/app/[username]/page.tsx`
13. Test end-to-end

---

## Post-Setup: What's Deferred

These will be tackled AFTER infrastructure is working:

- [ ] Stats calculation logic (`lib/calculations.ts`)
- [ ] Individual wrapped cards (ProfileCard, StatsCard, etc.)
- [ ] Animations and transitions
- [ ] Personality determination logic
- [ ] Fun facts generation
- [ ] Share-as-image functionality
- [ ] OG image for social sharing
- [ ] Railway deployment configuration

---

## Technical Notes

### Next.js 16 Specifics
- Params are now `Promise<{ username: string }>` in routes
- Use `await params` to extract values
- App Router conventions apply

### Rate Limiting Strategy
- With PAT: 5,000 requests/hour
- ~23 API calls per user lookup
- 10-minute cache = ~217 unique users/hour max
- Cached lookups are instant and free

### Error Boundaries
Consider adding `error.tsx` files for graceful error handling in production.

---

*Ready for implementation.*
