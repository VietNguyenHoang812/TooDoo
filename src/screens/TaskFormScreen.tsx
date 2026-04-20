import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { TasksContext } from '../context/TasksContext';
import { Task, TaskPriority, TaskStatus, TaskType } from '../types';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'AddTask'>
  | NativeStackScreenProps<RootStackParamList, 'EditTask'>;

const TYPES: TaskType[] = ['work', 'personal', 'shopping', 'health', 'other'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];

function SegmentControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={seg.row}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          style={[seg.btn, value === opt && seg.btnActive]}
          onPress={() => onChange(opt)}
        >
          <Text style={[seg.text, value === opt && seg.textActive]}>
            {opt.replace('_', ' ')}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function TaskFormScreen({ route, navigation }: Props) {
  const { addTask, updateTask } = useContext(TasksContext);
  const existingTask = (route as NativeStackScreenProps<RootStackParamList, 'EditTask'>['route']).params?.task;
  const isEdit = !!existingTask;

  const [taskName, setTaskName] = useState(existingTask?.task_name ?? '');
  const [type, setType] = useState<TaskType>(existingTask?.type ?? 'work');
  const [priority, setPriority] = useState<TaskPriority>(existingTask?.priority ?? 'medium');
  const [deadline, setDeadline] = useState(existingTask?.deadline ?? '');
  const [status, setStatus] = useState<TaskStatus>(existingTask?.status ?? 'todo');

  function validateDeadline(d: string) {
    return /^\d{4}-\d{2}-\d{2}$/.test(d);
  }

  async function handleSave() {
    if (!taskName.trim()) {
      Alert.alert('Validation', 'Task name is required.');
      return;
    }
    if (!validateDeadline(deadline)) {
      Alert.alert('Validation', 'Deadline must be in YYYY-MM-DD format.');
      return;
    }

    if (isEdit && existingTask) {
      await updateTask(existingTask.id, { task_name: taskName.trim(), type, priority, deadline, status });
    } else {
      await addTask({ task_name: taskName.trim(), type, priority, deadline });
    }
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Task Name *</Text>
      <TextInput
        style={styles.input}
        value={taskName}
        onChangeText={setTaskName}
        placeholder="Enter task name"
        placeholderTextColor="#BDBDBD"
      />

      <Text style={styles.label}>Type</Text>
      <SegmentControl options={TYPES} value={type} onChange={setType} />

      <Text style={styles.label}>Priority</Text>
      <SegmentControl options={PRIORITIES} value={priority} onChange={setPriority} />

      {isEdit && (
        <>
          <Text style={styles.label}>Status</Text>
          <SegmentControl options={STATUSES} value={status} onChange={setStatus} />
        </>
      )}

      <Text style={styles.label}>Deadline (YYYY-MM-DD) *</Text>
      <TextInput
        style={styles.input}
        value={deadline}
        onChangeText={setDeadline}
        placeholder="2026-12-31"
        placeholderTextColor="#BDBDBD"
        keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
        maxLength={10}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>{isEdit ? 'Save Changes' : 'Add Task'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#424242', marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#212121',
    backgroundColor: '#FAFAFA',
  },
  saveBtn: {
    marginTop: 32,
    backgroundColor: '#1976D2',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

const seg = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  btn: {
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#E0E0E0',
  },
  btnActive: { backgroundColor: '#1976D2' },
  text: { fontSize: 13, color: '#424242', textTransform: 'capitalize' },
  textActive: { color: '#fff', fontWeight: '600' },
});
