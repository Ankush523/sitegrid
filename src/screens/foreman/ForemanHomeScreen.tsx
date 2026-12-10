import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HandoverPanel } from '../../components/HandoverPanel';
import { MeshHeader } from '../../components/MeshHeader';
import { SegmentedTabs } from '../../components/SegmentedTabs';
import { TaskBoard } from '../../components/TaskBoard';
import { ToolsPanel } from '../../components/ToolsPanel';
import { FloorPlan } from '../../components/FloorPlan';
import { HazardsPanel } from '../../components/HazardsPanel';
import { PanicBanner } from '../../components/PanicBanner';
import { WorkersPanel } from '../../components/WorkersPanel';
import { useSiteSession } from '../../sync/SiteSessionProvider';
import { spacing } from '../../theme/tokens';
import { GhostButton, Screen } from '../../ui/primitives';

type Tab = 'board' | 'crew' | 'hazards' | 'handover' | 'tools';

export function ForemanHomeScreen() {
  const {
    profile,
    document,
    meshLabel,
    ready,
    mesh,
    upsertTask,
    seedDemoTasks,
    seedDemoTools,
    registerTool,
    appendHandover,
    recordZoneEntry,
    seedDemoHazards,
    panics,
    dismissPanic,
    signOut,
  } = useSiteSession();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('board');
  const workerIds = Object.keys(document.workers);

  return (
    <Screen style={{ paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }}>
      <MeshHeader
        roleLabel="Foreman"
        name={profile.displayName}
        meshLabel={meshLabel}
        ready={ready}
      />
      <PanicBanner alerts={panics} onDismiss={dismissPanic} />
      <SegmentedTabs
        tabs={[
          { id: 'board', label: 'Tasks' },
          { id: 'crew', label: 'Crew' },
          { id: 'hazards', label: 'Hazards' },
          { id: 'handover', label: 'Handover' },
          { id: 'tools', label: 'Tools' },
        ]}
        active={tab}
        onChange={setTab}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        {tab === 'board' ? (
          <TaskBoard
            document={document}
            workerIds={workerIds}
            onUpsert={(id, status, assignee) => void upsertTask(id, status, assignee)}
            onSeedDemo={() => void seedDemoTasks()}
          />
        ) : null}
        {tab === 'crew' ? (
          <>
            <View style={styles.stats}>
              <Text style={styles.stat}>Peers {mesh.peers.length}</Text>
              <Text style={styles.stat}>Workers {workerIds.length}</Text>
            </View>
            <FloorPlan document={document} floor="B1" />
            <WorkersPanel document={document} title="All worker locations" />
          </>
        ) : null}
        {tab === 'hazards' ? (
          <HazardsPanel
            document={document}
            foremanView
            onZoneEntry={z => void recordZoneEntry(z)}
            onSeedZones={() => void seedDemoHazards()}
          />
        ) : null}
        {tab === 'handover' ? (
          <HandoverPanel
            entries={document.handover}
            onAppend={text => void appendHandover(text)}
          />
        ) : null}
        {tab === 'tools' ? (
          <ToolsPanel
            document={document}
            foremanView
            onCheckout={() => {}}
            onCheckin={() => {}}
            onSeedDemo={() => void seedDemoTools()}
            onRegister={t => void registerTool(t)}
          />
        ) : null}
        <GhostButton label="Sign out" onPress={signOut} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  stat: {
    fontFamily: 'Menlo',
    fontSize: 13,
    color: '#8b98a8',
  },
});