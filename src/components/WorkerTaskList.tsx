import { StyleSheet, Text, View } from 'react-native';
import { tasksForWorker } from '../domain/selectors';
import { DEMO_TASKS } from '../domain/demoSeed';
import type { SiteDocument, TaskStatus } from '../domain/types';
import { colors, spacing } from '../theme/tokens';
import { PrimaryButton } from '../ui/primitives';

const NEXT: Record<TaskStatus, TaskStatus | null> = {
  pending: 'in_progress',
  in_progress: 'done',
  done: null,
};

export function WorkerTaskList({
  document,
  workerId,
  onStatus,
}: {
  document: SiteDocument;
  workerId: string;
  onStatus: (taskId: string, status: TaskStatus) => void;
}) {
  const mine = tasksForWorker(document, workerId);
  const titleFor = (id: string) => DEMO_TASKS.find(t => t.id === id)?.title ?? id;

  if (mine.length === 0) {
    return (
      <Text style={styles.empty}>
        No tasks assigned to you yet. The foreman assigns work on the shared board.
      </Text>
    );
  }

  return (
    <View>
      {mine.map(([id, task]) => {
        const next = NEXT[task.status];
        return (
          <View key={id} style={styles.card}>
            <Text style={styles.title}>{titleFor(id)}</Text>
            <Text style={styles.status}>{task.status.replace('_', ' ')}</Text>
            {next ? (
              <PrimaryButton
                label={`Mark ${next.replace('_', ' ')}`}
                onPress={() => onStatus(id, next)}
              />
            ) : (
              <Text style={styles.done}>Complete</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  title: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  status: {
    color: colors.amber,
    marginVertical: spacing.sm,
    textTransform: 'capitalize',
  },
  done: {
    color: colors.success,
    fontWeight: '600',
  },
});