import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HandoverPanel } from '../../components/HandoverPanel';
import { MeshHeader } from '../../components/MeshHeader';
import { SegmentedTabs } from '../../components/SegmentedTabs';
import { ToolsPanel } from '../../components/ToolsPanel';
import { WorkerTaskList } from '../../components/WorkerTaskList';
import { HazardsPanel } from '../../components/HazardsPanel';
import { NearestWorkersCard } from '../../components/NearestWorkersCard';
import { WorkersPanel } from '../../components/WorkersPanel';
import { useSiteSession } from '../../sync/SiteSessionProvider';
import { colors, spacing } from '../../theme/tokens';
import { Badge, Field, GhostButton, PrimaryButton, Screen } from '../../ui/primitives';

type Tab = 'tasks' | 'location' | 'tools' | 'handover';

export function WorkerHomeScreen() {
  const {
    profile,
    document,
    meshLabel,
    ready,
    setWorkerPing,
    upsertTask,
    checkoutTool,
    checkinTool,
    appendHandover,
    recordZoneEntry,
    signOut,
    sendPanic,
  } = useSiteSession();
  const insets = useSafeAreaInsets();
  const worker = profile.role === 'worker' ? profile : null;
  const [tab, setTab] = useState<Tab>('tasks');
  const [floor, setFloor] = useState(worker?.floor ?? 'B1');
  const [zone, setZone] = useState(worker?.zone ?? 'Z-01');
  const [panicNote, setPanicNote] = useState('');

  if (!worker) return null;

  return (
    <Screen style={{ paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }}>
      <MeshHeader
        roleLabel="Worker"
        name={profile.displayName}
        meshLabel={meshLabel}
        ready={ready}
      />
      <SegmentedTabs
        tabs={[
          { id: 'tasks', label: 'Tasks' },
          { id: 'location', label: 'Location' },
          { id: 'tools', label: 'Tools' },
          { id: 'handover', label: 'Handover' },
        ]}
        active={tab}
        onChange={setTab}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        {tab === 'tasks' ? (
          <WorkerTaskList
            document={document}
            workerId={worker.workerId}
            onStatus={(taskId, status) =>
              void upsertTask(taskId, status, worker.workerId)
            }
          />
        ) : null}
        {tab === 'location' ? (
          <>
            <Text style={styles.section}>Your location ping</Text>
            <Field label="Floor" value={floor} onChangeText={setFloor} />
            <Field label="Zone" value={zone} onChangeText={setZone} />
            <PrimaryButton
              label="Update ping now"
              onPress={() => void setWorkerPing(floor, zone)}
              disabled={!ready}
            />
            <Badge label={`You · ${worker.workerId.slice(-6)}`} tone="live" />
            <NearestWorkersCard
              document={document}
              workerId={worker.workerId}
              floor={floor}
              zone={zone}
            />
            <Text style={styles.section}>Nearby hazards</Text>
            <HazardsPanel
              document={document}
              floor={floor}
              onZoneEntry={z => void recordZoneEntry(z)}
            />
            <Text style={styles.section}>Crew map (read-only)</Text>
            <WorkersPanel document={document} highlightId={worker.workerId} />
          </>
        ) : null}
        {tab === 'tools' ? (
          <ToolsPanel
            document={document}
            workerId={worker.workerId}
            onCheckout={t => void checkoutTool(t)}
            onCheckin={t => void checkinTool(t)}
          />
        ) : null}
        {tab === 'handover' ? (
          <HandoverPanel
            entries={document.handover}
            onAppend={text => void appendHandover(text)}
          />
        ) : null}
        <Field
          label="Panic note (message only, not document)"
          value={panicNote}
          onChangeText={setPanicNote}
          placeholder="Need help at south stair"
        />
        <PrimaryButton
          label="Panic — critical mesh message to foreman"
          tone="danger"
          onPress={() => void sendPanic(panicNote)}
        />
        <GhostButton label="Sign out" onPress={signOut} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
});