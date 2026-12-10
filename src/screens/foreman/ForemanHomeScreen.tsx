import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MeshHeader } from '../../components/MeshHeader';
import { SegmentedTabs } from '../../components/SegmentedTabs';
import { TaskBoard } from '../../components/TaskBoard';
import { WorkersPanel } from '../../components/WorkersPanel';
import { useSiteSession } from '../../sync/SiteSessionProvider';
import { spacing } from '../../theme/tokens';
import { GhostButton, Screen } from '../../ui/primitives';

type Tab = 'board' | 'crew';

export function ForemanHomeScreen() {
  const { profile, document, meshLabel, ready, mesh, upsertTask, seedDemoTasks, signOut } =
    useSiteSession();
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
      <SegmentedTabs
        tabs={[
          { id: 'board', label: 'Tasks' },
          { id: 'crew', label: 'Crew' },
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
        ) : (
          <>
            <View style={styles.stats}>
              <Text style={styles.stat}>Peers {mesh.peers.length}</Text>
              <Text style={styles.stat}>Workers {workerIds.length}</Text>
            </View>
            <WorkersPanel document={document} title="All worker locations" />
          </>
        )}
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