import { StyleSheet, Text, View } from 'react-native';
import { nearestWorkers } from '../domain/selectors';
import type { SiteDocument } from '../domain/types';
import { colors, spacing } from '../theme/tokens';

export function NearestWorkersCard({
  document,
  workerId,
  floor,
  zone,
}: {
  document: SiteDocument;
  workerId: string;
  floor: string;
  zone: string;
}) {
  const peers = nearestWorkers(document, workerId, floor, zone, 5);

  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <Text style={styles.title}>Five nearest on {floor}</Text>
      {peers.length === 0 ? (
        <Text style={styles.empty}>No coworkers on your floor in the mesh yet.</Text>
      ) : (
        peers.map(p => (
          <View key={p.id} style={styles.row}>
            <Text style={styles.zone}>{p.record.zone}</Text>
            <Text style={styles.id}>{p.id.slice(-8)}</Text>
            <Text style={styles.dist}>
              {p.distance === 0 ? 'Same zone' : `Zone Δ ${p.distance}`}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  title: {
    color: colors.amber,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  empty: {
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: spacing.sm,
  },
  zone: {
    color: colors.text,
    fontWeight: '600',
    width: 48,
  },
  id: {
    flex: 1,
    fontFamily: 'Menlo',
    fontSize: 12,
    color: colors.textMuted,
  },
  dist: {
    color: colors.textMuted,
    fontSize: 12,
  },
});