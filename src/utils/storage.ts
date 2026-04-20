import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types';
import { tasksToMarkdown, markdownToTasks } from './markdown';

const LOCAL_FILE_URI = FileSystem.documentDirectory + 'tasks.md';
const GDRIVE_FILE_ID_KEY = '@toodoo/gdrive_file_id';
const GDRIVE_TOKEN_KEY = '@toodoo/gdrive_token';

export async function loadTasksFromLocal(): Promise<Task[]> {
  try {
    const info = await FileSystem.getInfoAsync(LOCAL_FILE_URI);
    if (!info.exists) return [];
    const content = await FileSystem.readAsStringAsync(LOCAL_FILE_URI);
    return markdownToTasks(content);
  } catch {
    return [];
  }
}

export async function saveTasksToLocal(tasks: Task[]): Promise<void> {
  const content = tasksToMarkdown(tasks);
  await FileSystem.writeAsStringAsync(LOCAL_FILE_URI, content);
}

export async function getLocalFilePath(): Promise<string> {
  return LOCAL_FILE_URI;
}

export async function saveGDriveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(GDRIVE_TOKEN_KEY, token);
}

export async function getGDriveToken(): Promise<string | null> {
  return AsyncStorage.getItem(GDRIVE_TOKEN_KEY);
}

export async function saveGDriveFileId(fileId: string): Promise<void> {
  await AsyncStorage.setItem(GDRIVE_FILE_ID_KEY, fileId);
}

export async function getGDriveFileId(): Promise<string | null> {
  return AsyncStorage.getItem(GDRIVE_FILE_ID_KEY);
}

export async function syncToGDrive(tasks: Task[], token: string, fileId?: string): Promise<string> {
  const content = tasksToMarkdown(tasks);
  const boundary = '-------314159265358979323846';
  const contentType = 'text/markdown';

  if (fileId) {
    // Update existing file
    const response = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': contentType,
        },
        body: content,
      }
    );
    if (!response.ok) throw new Error(`GDrive update failed: ${response.status}`);
    return fileId;
  } else {
    // Create new file
    const metadata = JSON.stringify({ name: 'toodoo-tasks.md', mimeType: contentType });
    const body =
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${metadata}\r\n` +
      `--${boundary}\r\nContent-Type: ${contentType}\r\n\r\n${content}\r\n` +
      `--${boundary}--`;

    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary="${boundary}"`,
        },
        body,
      }
    );
    if (!response.ok) throw new Error(`GDrive create failed: ${response.status}`);
    const data = await response.json();
    return data.id as string;
  }
}

export async function syncFromGDrive(token: string, fileId: string): Promise<Task[]> {
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) throw new Error(`GDrive fetch failed: ${response.status}`);
  const content = await response.text();
  return markdownToTasks(content);
}
