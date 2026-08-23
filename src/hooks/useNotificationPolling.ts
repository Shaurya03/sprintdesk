import { useEffect, useRef } from 'react';
import { useNotificationStore } from '../store/notificationStore';

const POLL_INTERVAL_MS = 15000;
const ENDPOINT = 'https://jsonplaceholder.typicode.com/posts?_limit=5';

interface RawPost {
  id: number;
  title: string;
}

export function useNotificationPolling() {
  const addNotifications = useNotificationStore((s) => s.addNotifications);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function poll() {
      try {
        const response = await fetch(ENDPOINT);
        const posts: RawPost[] = await response.json();
        addNotifications(
          posts.map((p) => ({
            id: p.id,
            title: p.title,
            read: false,
            createdAt: new Date().toISOString(),
          }))
        );
      } catch {
        // Silently ignore poll failures; next interval will retry.
      }
    }

    function startPolling() {
      poll();
      intervalRef.current = setInterval(poll, POLL_INTERVAL_MS);
    }

    function stopPolling() {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stopPolling();
      } else {
        startPolling();
      }
    }

    if (!document.hidden) startPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [addNotifications]);
}