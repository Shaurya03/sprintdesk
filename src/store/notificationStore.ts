import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AppNotification {
  id: number;
  title: string;
  read: boolean;
  createdAt: string;
}

interface NotificationState {
  notifications: AppNotification[];
  lastSeenPostId: number;
  addNotifications: (newOnes: AppNotification[]) => void;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      lastSeenPostId: 0,

      addNotifications: (newOnes) => {
        set((state) => {
          const existingIds = new Set(state.notifications.map((n) => n.id));
          const trulyNew = newOnes.filter((n) => !existingIds.has(n.id));
          if (trulyNew.length === 0) return state;

          const maxId = Math.max(state.lastSeenPostId, ...trulyNew.map((n) => n.id));
          return {
            notifications: [...trulyNew, ...state.notifications].slice(0, 20),
            lastSeenPostId: maxId,
          };
        });
      },

      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        }));
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      unreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    { name: 'sprintdesk_notifications' }
  )
);