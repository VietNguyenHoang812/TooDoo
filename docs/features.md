# TooDoo Features

## Task Fields
- **task_name** — title of the task
- **type** — category: work | personal | shopping | health | other
- **priority** — urgency: low | medium | high | urgent
- **deadline** — due date in YYYY-MM-DD format
- **status** — progress: todo | in_progress | done

## Core Features
- Add, edit, delete tasks
- Filter by status, type, and priority
- Tasks sorted by priority then deadline
- Overdue tasks highlighted in red
- Tap status icon to cycle: todo → in_progress → done

## Data Storage
- Tasks stored locally in a markdown table (`tasks.md`) inside the app's document directory
- Markdown format is human-readable and editable outside the app

## Google Drive Sync
- Push tasks to Google Drive (creates or updates `toodoo-tasks.md`)
- Pull tasks from a Google Drive file by File ID
- Requires a Google OAuth 2.0 access token (scope: `drive.file`)
- Obtain a token via [Google OAuth Playground](https://developers.google.com/oauthplayground/)

## Markdown Format
```markdown
# TooDoo Tasks

| ID | Task Name | Type | Priority | Deadline | Status | Created At | Updated At |
|-----|-----------|------|----------|----------|--------|------------|------------|
| uuid | Buy groceries | shopping | medium | 2026-04-25 | todo | 2026-04-20T... | 2026-04-20T... |
```
