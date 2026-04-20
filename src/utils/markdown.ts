import { Task } from '../types';

const HEADER = `# TooDoo Tasks\n\n`;

const TABLE_HEADER = `| ID | Task Name | Type | Priority | Deadline | Status | Created At | Updated At |
|-----|-----------|------|----------|----------|--------|------------|------------|
`;

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|');
}

export function tasksToMarkdown(tasks: Task[]): string {
  if (tasks.length === 0) {
    return HEADER + TABLE_HEADER;
  }

  const rows = tasks
    .map(
      (t) =>
        `| ${escapeCell(t.id)} | ${escapeCell(t.task_name)} | ${t.type} | ${t.priority} | ${t.deadline} | ${t.status} | ${t.created_at} | ${t.updated_at} |`
    )
    .join('\n');

  return HEADER + TABLE_HEADER + rows + '\n';
}

export function markdownToTasks(content: string): Task[] {
  const lines = content.split('\n');
  const tasks: Task[] = [];

  // Find table rows (skip header and separator lines)
  let inTable = false;
  let headerPassed = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('| ID |')) {
      inTable = true;
      continue;
    }

    if (inTable && trimmed.startsWith('|---')) {
      headerPassed = true;
      continue;
    }

    if (inTable && headerPassed && trimmed.startsWith('|')) {
      const cells = trimmed
        .split('|')
        .map((c) => c.trim())
        .filter((_, i) => i > 0 && i < 9); // skip first/last empty

      if (cells.length >= 8) {
        tasks.push({
          id: cells[0],
          task_name: cells[1].replace(/\\\|/g, '|'),
          type: cells[2] as Task['type'],
          priority: cells[3] as Task['priority'],
          deadline: cells[4],
          status: cells[5] as Task['status'],
          created_at: cells[6],
          updated_at: cells[7],
        });
      }
    }
  }

  return tasks;
}
