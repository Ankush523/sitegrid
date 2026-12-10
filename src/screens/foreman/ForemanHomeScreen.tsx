import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WorkersPanel } from '../../components/WorkersPanel';
import { useSiteSession } from '../../sync/SiteSessionProvider';
import { colors, spacing } from '../../theme/tokens';
import { Badge, GhostButton, Screen } from '../../ui/primitives';

export function ForemanHomeScreen() {
  const { profile, document, meshLabel, ready, mesh, signOut } = useSiteSession();
  const insets = useSafeAreaInsets();
  const workerCount = Object.keys(document.workers).length;
  const taskCount = Object.keys(document.tasks).length;

  return (
    <Screen style={{ paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Foreman · {profile.displayName}</Text>
        <Badge label={meshLabel} tone={ready ? 'live' : 'warn'} />
        <View style={styles.stats}>
          <Stat label="Workers" value={String(workerCount)} />
          <Stat label="Tasks" value={String(taskCount)} />
          <Stat label="Peers" value={String(mesh.peers.length)} />
        </View>
        <Text style={styles.hint}>
          Tasks, handover, tools, and hazards land in M2–M4. This board already shows live worker map
          replication from the shared <Text style={styles.mono}>site</Text> document.
        </Text>
        <WorkersPanel document={document} title="All worker locations" />
        <GhostButton label="Sign out" onPress={signOut} />
      </ScrollView>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surfaceRaised,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  statValue: {
    color: colors.amber,
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  hint: {
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  mono: {
    fontFamily: 'Menlo',
    color: colors.text,
  },
});