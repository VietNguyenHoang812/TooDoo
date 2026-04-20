# TooDoo

A cross-platform to-do app (Android + Web/Linux) that uses a markdown file as its database, with optional Google Drive sync.

## Tech Stack
- React Native (Expo)
- TypeScript
- expo-file-system (local markdown storage)
- @react-navigation/native (navigation)
- Google Drive REST API (cloud sync)

## Task Fields
| Field | Values |
|-------|--------|
| task_name | any string |
| type | work \| personal \| shopping \| health \| other |
| priority | low \| medium \| high \| urgent |
| deadline | YYYY-MM-DD |

## Getting Started

```bash
npm install
npm run android   # Android
npm run web       # Ubuntu/Linux browser
```

## Google Drive Sync

1. Get an OAuth 2.0 token at https://developers.google.com/oauthplayground/ (scope: `drive.file`)
2. Open the **Sync** tab in the app
3. Paste your token and tap **Push to Drive** to upload
4. Use the returned File ID to **Pull from Drive** on other devices

## Project Structure

```
src/
├── components/     # TaskCard, FilterBar
├── context/        # TasksContext (global state)
├── hooks/          # useTasks (CRUD + persistence)
├── screens/        # HomeScreen, TaskFormScreen, SyncScreen
├── types/          # Task, TaskFilter types
└── utils/          # markdown parser, storage helpers
docs/
└── features.md     # Full feature documentation
```

## Data Format

Tasks are stored as a markdown table in `tasks.md` inside the device's document directory. See [docs/features.md](docs/features.md) for details.
