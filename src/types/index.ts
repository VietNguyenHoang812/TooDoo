export type TaskType = 'work' | 'personal' | 'shopping' | 'health' | 'other';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  task_name: string;
  type: TaskType;
  priority: TaskPriority;
  deadline: string; // ISO date string YYYY-MM-DD
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface TaskFilter {
  type?: TaskType;
  priority?: TaskPriority;
  status?: TaskStatus;
}
