import { StyleSheet, Text, View } from 'react-native';
import type { SiteDocument } from '../domain/types';
import { colors, spacing } from '../theme/tokens';

function formatPing(ms: number): string {
  if (!ms) return '—';
  const sec = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (sec < 60) return `${sec}s ago`;
  return `${Math.round(sec / 60)}m ago`;
}

export function WorkersPanel({
  document,
  title = 'Workers on site',
  highlightId,
}: {
  document: SiteDocument;
  title?: string;
  highlightId?: string;
}) {
  const rows = Object.entries(document.workers).sort(
    (a, b) => b[1].lastPing - a[1].lastPing,
  );

  return (
    <View>
      <Text style={styles.title}>{title}</Text>
      {rows.length === 0 ? (
        <Text style={styles.empty}>No worker pings yet. Join the mesh and wait for replicas to merge.</Text>
      ) : (
        rows.map(([id, w]) => {
          const isSelf = id === highlightId;
          return (
            <View key={id} style={[styles.row, isSelf && styles.rowSelf]}>
              <View style={styles.rowMain}>
                <Text style={styles.id}>{id}</Text>
                <Text style={styles.meta}>
                  {w.floor} · {w.zone}
                </Text>
              </View>
              <Text style={styles.ping}>{formatPing(w.lastPing)}</Text>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    marginBottom: spacing.sm,
  },
  empty: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  rowSelf: {
    borderColor: colors.amber,
  },
  rowMain: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  id: {
    color: colors.text,
    fontFamily: 'Menlo',
    fontSize: 13,
  },
  meta: {
    color: colors.amber,
    marginTop: 4,
    fontWeight: '600',
  },
  ping: {
    color: colors.textMuted,
    fontSize: 12,
  },
});