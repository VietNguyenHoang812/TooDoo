import { useState, useEffect, useCallback } from 'react';
import { Task, TaskFilter } from '../types';
import { loadTasksFromLocal, saveTasksToLocal } from '../utils/storage';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasksFromLocal().then((loaded) => {
      setTasks(loaded);
      setLoading(false);
    });
  }, []);

  const persist = useCallback(async (updated: Task[]) => {
    setTasks(updated);
    await saveTasksToLocal(updated);
  }, []);

  const addTask = useCallback(
    async (data: Omit<Task, 'id' | 'status' | 'created_at' | 'updated_at'>) => {
      const now = new Date().toISOString();
      const task: Task = {
        ...data,
        id: uuidv4(),
        status: 'todo',
        created_at: now,
        updated_at: now,
      };
      await persist([...tasks, task]);
      return task;
    },
    [tasks, persist]
  );

  const updateTask = useCallback(
    async (id: string, data: Partial<Omit<Task, 'id' | 'created_at'>>) => {
      const updated = tasks.map((t) =>
        t.id === id ? { ...t, ...data, updated_at: new Date().toISOString() } : t
      );
      await persist(updated);
    },
    [tasks, persist]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      await persist(tasks.filter((t) => t.id !== id));
    },
    [tasks, persist]
  );

  const filterTasks = useCallback(
    (filter: TaskFilter): Task[] => {
      return tasks.filter((t) => {
        if (filter.type && t.type !== filter.type) return false;
        if (filter.priority && t.priority !== filter.priority) return false;
        if (filter.status && t.status !== filter.status) return false;
        return true;
      });
    },
    [tasks]
  );

  const reloadFromExternal = useCallback(async (externalTasks: Task[]) => {
    await persist(externalTasks);
  }, [persist]);

  return { tasks, loading, addTask, updateTask, deleteTask, filterTasks, reloadFromExternal };
}
