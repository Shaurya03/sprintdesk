# SprintDesk — API Documentation

SprintDesk has no backend of its own. It consumes two external public APIs directly from the browser, and reads its primary application data (tasks, users, sprints, comments) from a bundled JSON file rather than a live endpoint. This document describes all three data sources.

---

## 1. Authentication — DummyJSON

Base URL: `https://dummyjson.com`

### `POST /auth/login`

Used by: `authApi.login()`, called from `authStore.login()`.

**Request body:**
```json
{
  "username": "emilys",
  "password": "emilyspass",
  "expiresInMins": 1
}
```

**Response (200):**
```json
{
  "id": 1,
  "username": "emilys",
  "email": "emily.johnson@x.dummyjson.com",
  "firstName": "Emily",
  "lastName": "Johnson",
  "image": "https://dummyjson.com/icon/emilys/128",
  "accessToken": "<jwt>",
  "refreshToken": "<jwt>"
}
```

**Response (400):** invalid credentials — the app shows "Invalid username or password."

`expiresInMins` is deliberately set to 1 (short-lived) so the silent-refresh flow is observable during normal use and demo recording, rather than only in theory.

### `POST /auth/refresh`

Used by: `authApi.refreshAccessToken()`, called from two places — the `apiClient` response interceptor (on a 401) and `authStore.restoreSession()` (on page load).

**Request body:**
```json
{
  "refreshToken": "<jwt>",
  "expiresInMins": 1
}
```

**Response (200):**
```json
{
  "accessToken": "<new jwt>",
  "refreshToken": "<new jwt>"
}
```

**Response (403/401):** refresh token invalid or expired — tokens are cleared and the user is redirected to `/login`.

### `GET /auth/me`

Used by: `authApi.fetchCurrentUser()`, called from `authStore.restoreSession()` after a successful refresh, to repopulate the user object on page reload.

**Request headers:** `Authorization: Bearer <accessToken>`

**Response (200):** same shape as the user fields returned by `/auth/login` (id, username, email, firstName, lastName, image).

---

## 2. Notifications — JSONPlaceholder

Base URL: `https://jsonplaceholder.typicode.com`

### `GET /posts?_limit=5`

Used by: `useNotificationPolling`, polled every 15 seconds.

**Response (200):**
```json
[
  { "userId": 1, "id": 1, "title": "...", "body": "..." },
  { "userId": 1, "id": 2, "title": "...", "body": "..." }
]
```

Only `id` and `title` are used. Each post's `id` is compared against notifications already stored locally — only genuinely new IDs are turned into notifications, so repeated polling of this fixed 5-post endpoint doesn't create duplicate entries. Notification state (read/unread, list) is persisted client-side in `localStorage` via `notificationStore`, this endpoint is never used to fetch notification read-state, only to simulate new incoming events.

---

## 3. Application data — bundled mock dataset

File: `src/data/mock-data.json`, accessed exclusively through `src/services/mockDataSource.ts`.

This is not a live network endpoint — it's a static file shipped with the app. It's wrapped in an async, artificially-delayed service layer (300ms simulated latency) specifically so it *behaves* like a real API from the rest of the app's perspective (loading states, async hooks), and so it could be swapped for real HTTP calls later with no changes needed outside that one file.

| Function | Returns |
|---|---|
| `getInitialTasks(limit = 30)` | First `limit` tasks from the dataset |
| `getUsers()` | All users |
| `getSprints()` | All sprints |
| `getCommentsForTask(taskId)` | Comments belonging to one task (used for the original, pre-store version of comment loading) |
| `getAllComments()` | All comments (used to seed `boardStore` once on load) |
| `getInitialNotifications()` | Initial notification seed data (not currently used — notifications are sourced live from JSONPlaceholder instead) |

All mutations to tasks and comments (add, edit, delete, add comment) happen entirely client-side in `boardStore` (Zustand) after this initial load — they are never written back to `mock-data.json` or any server, and persist only in the browser's `localStorage`.
