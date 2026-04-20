import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { TasksContext } from '../context/TasksContext';
import TaskCard from '../components/TaskCard';
import FilterBar from '../components/FilterBar';
import { TaskFilter } from '../types';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Props = {};

export default function HomeScreen(_props: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { tasks, deleteTask, updateTask, loading } = useContext(TasksContext);
  const [filter, setFilter] = useState<TaskFilter>({});

  const filtered = tasks.filter((t) => {
    if (filter.type && t.type !== filter.type) return false;
    if (filter.priority && t.priority !== filter.priority) return false;
    if (filter.status && t.status !== filter.status) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return a.deadline.localeCompare(b.deadline);
  });

  function handleDelete(id: string) {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(id) },
    ]);
  }

  function handleToggleStatus(id: string, current: string) {
    const next: Record<string, 'todo' | 'in_progress' | 'done'> = {
      todo: 'in_progress',
      in_progress: 'done',
      done: 'todo',
    };
    updateTask(id, { status: next[current] });
  }

  return (
    <View style={styles.container}>
      <FilterBar filter={filter} onChange={setFilter} />
      {loading ? (
        <Text style={styles.empty}>Loading...</Text>
      ) : sorted.length === 0 ? (
        <Text style={styles.empty}>No tasks found. Tap + to add one.</Text>
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('EditTask', { task: item })}
              onDelete={() => handleDelete(item.id)}
              onToggleStatus={() => handleToggleStatus(item.id, item.status)}
            />
          )}
          contentContainerStyle={styles.list}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddTask')}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  list: { paddingVertical: 8, paddingBottom: 80 },
  empty: { textAlign: 'center', marginTop: 60, color: '#9E9E9E', fontSize: 16 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1976D2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
});
