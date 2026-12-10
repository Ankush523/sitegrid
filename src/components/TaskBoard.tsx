import { StyleSheet, Text, View } from 'react-native';
import type { SiteDocument, TaskStatus } from '../domain/types';
import { DEMO_TASKS } from '../domain/demoSeed';
import { colors, spacing } from '../theme/tokens';
import { Field, PrimaryButton, GhostButton } from '../ui/primitives';
import { useState } from 'react';

const COLUMNS: TaskStatus[] = ['pending', 'in_progress', 'done'];

const columnTitle: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  done: 'Done',
};

export function TaskBoard({
  document,
  workerIds,
  onUpsert,
  onSeedDemo,
}: {
  document: SiteDocument;
  workerIds: string[];
  onUpsert: (taskId: string, status: TaskStatus, assignee: string) => void;
  onSeedDemo: () => void;
}) {
  const tasks = Object.entries(document.tasks);
  const [newId, setNewId] = useState('');
  const [assignee, setAssignee] = useState(workerIds[0] ?? '');

  const titleFor = (id: string) => DEMO_TASKS.find(t => t.id === id)?.title ?? id;

  return (
    <View>
      {tasks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No tasks on the board yet.</Text>
          <PrimaryButton label="Load demo tasks" onPress={onSeedDemo} />
        </View>
      ) : (
        COLUMNS.map(status => (
          <View key={status} style={styles.column}>
            <Text style={styles.columnTitle}>{columnTitle[status]}</Text>
            {tasks
              .filter(([, t]) => t.status === status)
              .map(([id, t]) => (
                <View key={id} style={styles.card} accessibilityLabel={`Task ${titleFor(id)}`}>
                  <Text style={styles.cardTitle}>{titleFor(id)}</Text>
                  <Text style={styles.meta}>
                    {id} · {t.assignee || 'Unassigned'}
                  </Text>
                  <View style={styles.actions}>
                    {COLUMNS.filter(s => s !== t.status).map(s => (
                      <GhostButton
                        key={s}
                        label={columnTitle[s]}
                        onPress={() => onUpsert(id, s, t.assignee)}
                      />
                    ))}
                  </View>
                  {workerIds.length > 0 ? (
                    <View style={styles.assignRow}>
                      {workerIds.slice(0, 4).map(wid => (
                        <GhostButton
                          key={wid}
                          label={wid.slice(-4)}
                          onPress={() => onUpsert(id, t.status, wid)}
                        />
                      ))}
                    </View>
                  ) : null}
                </View>
              ))}
          </View>
        ))
      )}
      <Text style={styles.section}>New task</Text>
      <Field label="Task id" value={newId} onChangeText={setNewId} placeholder="task-id" autoCapitalize="none" />
      <Field label="Assignee id" value={assignee} onChangeText={setAssignee} autoCapitalize="none" />
      <PrimaryButton
        label="Add task"
        onPress={() => {
          const id = newId.trim();
          if (!id) return;
          onUpsert(id, 'pending', assignee.trim());
          setNewId('');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  emptyText: {
    color: colors.textMuted,
  },
  column: {
    marginBottom: spacing.lg,
  },
  columnTitle: {
    color: colors.amber,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    marginBottom: spacing.sm,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  cardTitle: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'Menlo',
  },
  actions: {
    marginTop: spacing.sm,
  },
  assignRow: {
    marginTop: 4,
  },
  section: {
    color: colors.textMuted,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
});