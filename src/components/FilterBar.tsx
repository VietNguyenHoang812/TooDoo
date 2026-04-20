import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { TaskFilter, TaskPriority, TaskStatus, TaskType } from '../types';

interface Props {
  filter: TaskFilter;
  onChange: (filter: TaskFilter) => void;
}

const TYPES: TaskType[] = ['work', 'personal', 'shopping', 'health', 'other'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function FilterBar({ filter, onChange }: Props) {
  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Text style={styles.label}>Status:</Text>
        {STATUSES.map((s) => (
          <Chip
            key={s}
            label={s.replace('_', ' ')}
            active={filter.status === s}
            onPress={() => onChange({ ...filter, status: filter.status === s ? undefined : s })}
          />
        ))}
        <Text style={styles.label}>Type:</Text>
        {TYPES.map((t) => (
          <Chip
            key={t}
            label={t}
            active={filter.type === t}
            onPress={() => onChange({ ...filter, type: filter.type === t ? undefined : t })}
          />
        ))}
        <Text style={styles.label}>Priority:</Text>
        {PRIORITIES.map((p) => (
          <Chip
            key={p}
            label={p}
            active={filter.priority === p}
            onPress={() => onChange({ ...filter, priority: filter.priority === p ? undefined : p })}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#F5F5F5', paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 6 },
  label: { fontSize: 12, color: '#757575', fontWeight: '600', marginLeft: 8 },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#E0E0E0',
  },
  chipActive: { backgroundColor: '#1976D2' },
  chipText: { fontSize: 12, color: '#424242', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
});
