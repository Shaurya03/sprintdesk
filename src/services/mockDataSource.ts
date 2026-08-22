import rawData from '../data/mock-data.json';
import type { MockDataset, Task, Comment, AppNotification } from '../types/domain';

/*
 * This is the ONLY module in the app allowed to import mock-data.json directly.
 * Everything else (hooks, components) goes through this file's functions.
 * Swapping this file's internals for real fetch() calls to a backend would
 * require no changes anywhere else in the app.
 *
 * Artificial latency is added so loading states are visible and testable,
 * the way a real network call would behave.
 */

const dataset = rawData as MockDataset;

const SIMULATED_LATENCY_MS = 300;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), SIMULATED_LATENCY_MS));
}

export async function getInitialTasks(limit = 30): Promise<Task[]> {
  return delay(dataset.tasks.slice(0, limit));
}

export async function getUsers() {
  return delay(dataset.users);
}

export async function getSprints() {
  return delay(dataset.sprints);
}

export async function getCommentsForTask(taskId: number): Promise<Comment[]> {
  return delay(dataset.comments.filter((c) => c.taskId === taskId));
}

export async function getAllComments(): Promise<Comment[]> {
  return delay(dataset.comments);
}

export async function getInitialNotifications(): Promise<AppNotification[]> {
  return delay(dataset.notifications);
}