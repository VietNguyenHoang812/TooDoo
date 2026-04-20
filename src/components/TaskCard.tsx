import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Task } from '../types';
import { Ionicons } from '@expo/vector-icons';

const PRIORITY_COLORS: Record<Task['priority'], string> = {
  low: '#4CAF50',
  medium: '#2196F3',
  high: '#FF9800',
  urgent: '#F44336',
};

const STATUS_ICONS: Record<Task['status'], { name: keyof typeof Ionicons.glyphMap; color: string }> = {
  todo: { name: 'ellipse-outline', color: '#9E9E9E' },
  in_progress: { name: 'time-outline', color: '#2196F3' },
  done: { name: 'checkmark-circle', color: '#4CAF50' },
};

interface Props {
  task: Task;
  onPress: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}

export default function TaskCard({ task, onPress, onDelete, onToggleStatus }: Props) {
  const isOverdue = task.status !== 'done' && task.deadline < new Date().toISOString().split('T')[0];
  const statusIcon = STATUS_ICONS[task.status];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.left}>
        <TouchableOpacity onPress={onToggleStatus}>
          <Ionicons name={statusIcon.name} size={24} color={statusIcon.color} />
        </TouchableOpacity>
      </View>
      <View style={styles.middle}>
        <Text style={[styles.name, task.status === 'done' && styles.done]}>{task.task_name}</Text>
        <View style={styles.meta}>
          <View style={[styles.badge, { backgroundColor: PRIORITY_COLORS[task.priority] }]}>
            <Text style={styles.badgeText}>{task.priority}</Text>
          </View>
          <Text style={styles.type}>{task.type}</Text>
          <Text style={[styles.deadline, isOverdue && styles.overdue]}>
            {isOverdue ? '⚠ ' : ''}
            {task.deadline}
          </Text>
        </View>
      </View>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={20} color="#F44336" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  left: { marginRight: 12 },
  middle: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#212121', marginBottom: 4 },
  done: { textDecorationLine: 'line-through', color: '#9E9E9E' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  type: { fontSize: 12, color: '#757575', textTransform: 'capitalize' },
  deadline: { fontSize: 12, color: '#757575' },
  overdue: { color: '#F44336', fontWeight: '600' },
  deleteBtn: { padding: 4 },
});
