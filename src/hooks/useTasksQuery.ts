import { useQuery } from '@tanstack/react-query';
import { getInitialTasks, getUsers, getSprints, getAllComments } from '../services/mockDataSource';

export function useTasksQuery() {
  return useQuery({
    queryKey: ['tasks', 'initial'],
    queryFn: () => getInitialTasks(30),
    staleTime: Infinity,
  });
}

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
    staleTime: Infinity,
  });
}

export function useSprintsQuery() {
  return useQuery({
    queryKey: ['sprints'],
    queryFn: getSprints,
    staleTime: Infinity,
  });
}

export function useCommentsQuery() {
  return useQuery({
    queryKey: ['comments', 'initial'],
    queryFn: getAllComments,
    staleTime: Infinity,
  });
}