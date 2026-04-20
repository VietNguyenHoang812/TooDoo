import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TasksContext } from '../context/TasksContext';
import {
  syncToGDrive,
  syncFromGDrive,
  saveGDriveToken,
  getGDriveToken,
  saveGDriveFileId,
  getGDriveFileId,
  getLocalFilePath,
} from '../utils/storage';

export default function SyncScreen() {
  const { tasks, reloadFromExternal } = useContext(TasksContext);
  const [token, setToken] = useState('');
  const [fileId, setFileId] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [localPath, setLocalPath] = useState('');

  React.useEffect(() => {
    getGDriveToken().then((t) => t && setToken(t));
    getGDriveFileId().then((id) => id && setFileId(id));
    getLocalFilePath().then(setLocalPath);
  }, []);

  async function handlePush() {
    if (!token.trim()) {
      Alert.alert('Error', 'Please enter a Google Drive access token.');
      return;
    }
    setSyncing(true);
    try {
      const id = await syncToGDrive(tasks, token, fileId || undefined);
      await saveGDriveToken(token);
      await saveGDriveFileId(id);
      setFileId(id);
      Alert.alert('Success', `Synced ${tasks.length} tasks to Google Drive.\nFile ID: ${id}`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSyncing(false);
    }
  }

  async function handlePull() {
    if (!token.trim() || !fileId.trim()) {
      Alert.alert('Error', 'Access token and File ID are required to pull.');
      return;
    }
    setSyncing(true);
    try {
      const remoteTasks = await syncFromGDrive(token, fileId);
      await reloadFromExternal(remoteTasks);
      await saveGDriveToken(token);
      await saveGDriveFileId(fileId);
      Alert.alert('Success', `Loaded ${remoteTasks.length} tasks from Google Drive.`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Ionicons name="document-text-outline" size={24} color="#1976D2" />
        <Text style={styles.cardTitle}>Local Markdown File</Text>
        <Text style={styles.cardSub} selectable>{localPath}</Text>
        <Text style={styles.stat}>{tasks.length} tasks stored locally</Text>
      </View>

      <Text style={styles.sectionTitle}>Google Drive Sync</Text>
      <Text style={styles.hint}>
        Get an OAuth 2.0 access token from Google Playground (scope: drive.file), then paste it below.
      </Text>

      <Text style={styles.label}>Access Token</Text>
      <TextInput
        style={styles.input}
        value={token}
        onChangeText={setToken}
        placeholder="ya29.xxxx..."
        placeholderTextColor="#BDBDBD"
        multiline
        numberOfLines={3}
      />

      <Text style={styles.label}>File ID (leave blank to create new)</Text>
      <TextInput
        style={styles.input}
        value={fileId}
        onChangeText={setFileId}
        placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs..."
        placeholderTextColor="#BDBDBD"
      />

      {syncing ? (
        <ActivityIndicator size="large" color="#1976D2" style={{ marginTop: 24 }} />
      ) : (
        <View style={styles.btnRow}>
          <TouchableOpacity style={[styles.btn, styles.pushBtn]} onPress={handlePush}>
            <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
            <Text style={styles.btnText}>Push to Drive</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.pullBtn]} onPress={handlePull}>
            <Ionicons name="cloud-download-outline" size={18} color="#fff" />
            <Text style={styles.btnText}>Pull from Drive</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  content: { padding: 20 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#212121', marginTop: 8 },
  cardSub: { fontSize: 11, color: '#757575', marginTop: 4, textAlign: 'center' },
  stat: { fontSize: 13, color: '#1976D2', marginTop: 8, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#212121', marginBottom: 8 },
  hint: { fontSize: 13, color: '#757575', marginBottom: 16, lineHeight: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#424242', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#212121',
    backgroundColor: '#fff',
  },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  btn: { flex: 1, borderRadius: 10, padding: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  pushBtn: { backgroundColor: '#1976D2' },
  pullBtn: { backgroundColor: '#388E3C' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
