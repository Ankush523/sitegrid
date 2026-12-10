import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { nearestWorkers } from '../../domain/selectors';
import { WorkersPanel } from '../../components/WorkersPanel';
import { useSiteSession } from '../../sync/SiteSessionProvider';
import { colors, spacing } from '../../theme/tokens';
import { Badge, Field, GhostButton, PrimaryButton, Screen } from '../../ui/primitives';
import { useState } from 'react';

export function WorkerHomeScreen() {
  const { profile, document, meshLabel, ready, setWorkerPing, signOut, sendPanic } = useSiteSession();
  const insets = useSafeAreaInsets();
  const worker = profile.role === 'worker' ? profile : null;
  const [floor, setFloor] = useState(worker?.floor ?? 'B1');
  const [zone, setZone] = useState(worker?.zone ?? 'Z-01');

  const nearby =
    worker &&
    nearestWorkers(document, worker.workerId, worker.floor, worker.zone, 5);

  return (
    <Screen style={{ paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Worker · {profile.displayName}</Text>
        <Badge label={meshLabel} tone={ready ? 'live' : 'warn'} />
        <Text style={styles.section}>Your location ping</Text>
        <Field label="Floor" value={floor} onChangeText={setFloor} />
        <Field label="Zone" value={zone} onChangeText={setZone} />
        <PrimaryButton
          label="Update ping now"
          onPress={() => void setWorkerPing(floor, zone)}
          disabled={!ready}
        />

        {nearby && nearby.length > 0 ? (
          <>
            <Text style={styles.section}>Nearest on {worker.floor}</Text>
            {nearby.map(n => (
              <Text key={n.id} style={styles.nearby}>
                {n.record.zone} · {n.id.slice(-6)} ({n.distance === 0 ? 'same zone' : `Δ${n.distance}`})
              </Text>
            ))}
          </>
        ) : null}

        <Text style={styles.section}>Crew locations (read-only)</Text>
        <WorkersPanel document={document} highlightId={worker?.workerId} />

        <PrimaryButton
          label="Panic — alert foreman"
          tone="danger"
          onPress={() => void sendPanic('Need immediate help')}
        />
        <GhostButton label="Sign out" onPress={signOut} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  section: {
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  nearby: {
    color: colors.text,
    marginBottom: 6,
    fontFamily: 'Menlo',
    fontSize: 13,
  },
});