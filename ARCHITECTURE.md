# SprintDesk — Architecture

## Overview

SprintDesk is a client-only React application. There is no custom backend — the app talks directly to two public APIs (DummyJSON for authentication, JSONPlaceholder for notification polling) and uses a bundled JSON file as the primary data source for tasks, users, sprints, and comments.

## Layered structure

```
┌─────────────────────────────────────────────┐
│  Pages (LoginPage, DashboardPage,            │
│         BoardPage, AnalyticsPage)            │
└───────────────────┬───────────────────────────┘
                    │ renders
┌───────────────────▼───────────────────────────┐
│  Components (board/, layout/, ui/)             │
└───────────────────┬───────────────────────────┘
                    │ reads/writes via hooks
┌───────────────────▼───────────────────────────┐
│  Hooks (useTasksQuery, useToast,               │
│         useNotificationPolling)                │
└───────────────────┬───────────────────────────┘
                    │ reads/writes
┌───────────────────▼───────────────────────────┐
│  Zustand Stores (auth, board, theme,           │
│                    toast, notifications)       │
└───────────────────┬───────────────────────────┘
                    │ calls
┌───────────────────▼───────────────────────────┐
│  Services (authApi, apiClient, tokenStore,      │
│             mockDataSource)                     │
└───────────────────┬───────────────────────────┘
                    │ reads from / calls
┌───────────────────▼───────────────────────────┐
│  Data Sources                                   │
│  - mock-data.json (tasks, users, sprints,       │
│    comments)                                    │
│  - DummyJSON (auth, token refresh)              │
│  - JSONPlaceholder (notification polling)       │
└─────────────────────────────────────────────────┘
```

The rule enforced throughout: **only `mockDataSource.ts` imports `mock-data.json` directly.** Every component, hook, and store reaches the mock data through that one file's exported functions. Swapping the mock data source for real backend calls would only require changes inside that one file.

## Data flow: authentication

1. User submits the login form → `authStore.login()` calls `authApi.login()`, which hits `POST https://dummyjson.com/auth/login`.
2. On success, the access token is stored in memory (`tokenStore.ts`, a plain module-level variable) and the refresh token in `localStorage`.
3. Every subsequent request through `apiClient` (an axios instance) has the access token attached automatically via a request interceptor.
4. If any request receives a 401, the response interceptor performs exactly one silent refresh (`POST /auth/refresh`) and retries the original request with the new token. Concurrent 401s while a refresh is already in progress are queued rather than triggering duplicate refresh calls.
5. On page load, `App.tsx` calls `authStore.restoreSession()`, which exchanges the persisted refresh token for a new access token and fetches the current user via `/auth/me`, before any protected route is allowed to render (a full-screen loader is shown during this check).

## Data flow: Kanban board

1. `BoardPage` fetches the initial 30 tasks, all users, sprints, and comments once via TanStack Query hooks (`useTasksQuery`, `useUsersQuery`, `useSprintsQuery`, `useCommentsQuery`), which call functions in `mockDataSource.ts`.
2. On first load, this data is used to seed `boardStore` (Zustand), via `setInitialTasks` / `setInitialComments`. If the store already has persisted data from a previous session (in `localStorage`), the seed is skipped so the user's edits aren't overwritten.
3. From that point on, all board interactions (drag-and-drop reordering, adding, editing, deleting tasks, adding comments) go through `boardStore`'s actions directly — the app does not re-fetch from the mock data source after the initial load.
4. dnd-kit's `DndContext` in `BoardPage` handles drag events; `onDragEnd` calls `boardStore.moveTask()`, which recalculates task order within the affected column.

## Data flow: analytics

`AnalyticsPage` reads directly from `boardStore`'s live `tasks` array (not from a separate fetch), so the two charts (Sprint Velocity, Task Status Distribution) update immediately whenever the board changes — no manual refresh needed.

## Data flow: notifications

`useNotificationPolling` runs inside `AppShell`, polling `GET https://jsonplaceholder.typicode.com/posts?_limit=5` on a 15-second interval. New post IDs (ones not already in `notificationStore`) are converted into notifications and prepended to the list, capped at 20. Polling pauses via the `visibilitychange` event when the browser tab is hidden, and resumes when it becomes visible again.

## Why Zustand + TanStack Query together, not just one

TanStack Query owns the *initial* fetch of static-ish data (tasks, users, sprints, comments) — it handles the loading/error state of that one-time load well. Once loaded, ongoing state (drag-and-drop reordering, edits, new tasks) is genuinely client-side application state with no server round-trip involved, which is exactly what Zustand is for. Keeping edited board state in TanStack Query's cache would mean fighting its refetch/invalidation model for something that isn't really "server state" after the initial load.
