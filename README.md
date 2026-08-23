# SprintDesk

A sprint management dashboard built as a frontend engineering assignment. SprintDesk provides a Kanban-based workspace for managing sprint tasks, with authentication, drag-and-drop task management, live analytics, and real-time notifications.

**Live demo:** https://sprintdesk-nine.vercel.app
**Repository:** https://github.com/Shaurya03/sprintdesk

Demo credentials (DummyJSON test account): `emilys` / `emilyspass`

---

## Tech Stack

- **Framework:** React 18 (via Vite), TypeScript (strict mode)
- **Routing:** React Router v6
- **Server state:** TanStack Query v5
- **Client state:** Zustand (with localStorage persistence for board data, theme, and notifications)
- **Styling:** Tailwind CSS v3
- **Drag and drop:** @dnd-kit/core, @dnd-kit/sortable
- **Charts:** Recharts
- **Testing:** Vitest, React Testing Library
- **Auth:** DummyJSON (access + refresh token flow)
- **Notifications:** JSONPlaceholder (polling)
- **Primary data source:** provided `mock-data.json`

---

## Getting Started

```bash
git clone https://github.com/Shaurya03/sprintdesk.git
cd sprintdesk
npm install
npm run dev
```

The app runs at `http://localhost:5173` by default. No environment variables are required — authentication goes directly to DummyJSON's public API, and notifications poll JSONPlaceholder's public API, both called directly from the browser.

### Running tests

```bash
npm run test06
```

This runs the full unit test suite (17 tests) covering `useToast`, the Zustand board store's `addTask`/`moveTask`/`deleteTask` actions, and the auth interceptor's refresh-and-retry logic.

### Production build

```bash
npm run build
npm run preview
```

---

## Architecture

The app follows a layered structure so the mock data source can be swapped for a real backend with minimal changes elsewhere:

```
UI Components (pages, board, ui)
        ↓
Hooks (TanStack Query hooks, useToast, useNotificationPolling)
        ↓
Zustand Stores (auth, board, theme, toast, notifications)
        ↓
Service Layer (authApi, apiClient, mockDataSource)
        ↓
Data Source (mock-data.json / DummyJSON / JSONPlaceholder)
```

`src/services/mockDataSource.ts` is the only file that imports `mock-data.json` directly. Every other part of the app reads data through hooks and stores, never touching the raw JSON.

### State management split

- **Server state** (initial tasks, users, sprints, comments): TanStack Query, fetched once with `staleTime: Infinity` since ownership transfers to Zustand after the initial load.
- **Client/application state**: Zustand — authentication session, Kanban board (tasks, comments), theme, toasts, notifications. Board state, theme, and notifications persist to localStorage.
- **Local component state**: form fields in the task drawer, add-task modal, and login form stay as local `useState`, since they don't need to be shared elsewhere.

### Authentication flow

- Access token is kept in memory only (a plain module-level variable), and is intentionally lost on page refresh.
- Refresh token is persisted in localStorage, standing in for what would be an httpOnly cookie in a production backend.
- A shared axios instance (`apiClient`) attaches the access token via a request interceptor and, on a 401 response, performs exactly one silent refresh (via DummyJSON's `/auth/refresh`) before retrying the original request. Concurrent requests that fail while a refresh is already in flight are queued and resolved together rather than triggering duplicate refresh calls.
- On page load, `restoreSession()` exchanges the persisted refresh token for a fresh access token and fetches the current user, showing a full-screen loader while this resolves.

---

## What's implemented

**Authentication**
Login/logout, protected and public-only routes, silent token refresh with request queuing, session restore on page refresh, full-screen loading state during session validation.

**Kanban board**
Four columns (Backlog, In Progress, Review, Done), drag-and-drop within and across columns via dnd-kit, task detail drawer (edit title/description/priority/assignee, delete with confirmation, comments), add-task modal, persisted board state across refreshes.

**Analytics**
Two live, data-driven charts (Sprint Velocity, Task Status Distribution), responsive down to mobile widths.

**Component library**
Button, Input, Select, Modal, Toast, Skeleton, DataTable — all built from scratch with Tailwind and used throughout the app (not just built and left unused).

**Notifications**
Polling JSONPlaceholder every 15 seconds, bell icon with unread count, notification panel with mark-as-read / mark-all-as-read, persisted across sessions, polling pauses when the browser tab is hidden and resumes when visible.

**Testing & performance**
17 unit tests passing via `npm run test06`. Route-level code splitting via `React.lazy` + `Suspense`. Lighthouse scores (production build, desktop): Dashboard 95 Performance / 100 Accessibility, Board 95 / 96, Analytics 95 / 100.

---

## Known limitations

Built under real time constraints; the following were consciously scoped out rather than rushed:

- **Analytics**: only Sprint Velocity and Task Status Distribution are implemented. Priority Breakdown and Completion Trend charts were not built. With more time, these would follow the same pattern as the existing charts, deriving from live board state via Recharts.
- **Notifications**: pagination beyond the latest 20 notifications is not implemented, and a toast-on-new-notification-while-the-panel-is-closed was not added.
- **Optional bonus features** across all tasks were not attempted, given time constraints: Remember Me / password strength indicator, undo-last-drag / priority-and-assignee filtering on the board, Storybook / axe-core testing for the component library, custom date-range filtering / PNG export for analytics.
- **Keyboard-accessible drag-and-drop** is wired up via dnd-kit's `KeyboardSensor`, but has not been manually end-to-end verified with keyboard-only navigation.

---

## Project structure

```
src/
  components/
    board/       # TaskCard, Column, TaskDrawer, AddTaskModal
    layout/       # AppShell, RouteGuards, NotificationBell
    ui/           # Button, Input, Select, Modal, Toast, Skeleton, DataTable
  data/          # mock-data.json
  hooks/         # TanStack Query hooks, useToast, useNotificationPolling
  lib/           # queryClient
  pages/         # LoginPage, DashboardPage, BoardPage, AnalyticsPage
  services/      # authApi, apiClient, tokenStore, mockDataSource
  store/         # authStore, boardStore, themeStore, toastStore, notificationStore
  types/         # domain.ts, auth.ts
```
