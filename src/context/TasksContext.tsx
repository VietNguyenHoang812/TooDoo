import React, { createContext, ReactNode } from 'react';
import { Task } from '../types';
import { useTasks } from '../hooks/useTasks';

interface TasksContextValue {
  tasks: Task[];
  loading: boolean;
  addTask: (data: Omit<Task, 'id' | 'status' | 'created_at' | 'updated_at'>) => Promise<Task>;
  updateTask: (id: string, data: Partial<Omit<Task, 'id' | 'created_at'>>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  reloadFromExternal: (tasks: Task[]) => Promise<void>;
}

export const TasksContext = createContext<TasksContextValue>({} as TasksContextValue);

export function TasksProvider({ children }: { children: ReactNode }) {
  const value = useTasks();
  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
