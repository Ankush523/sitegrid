import { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { UserProfile } from '../../domain/types';
import type { SiteMesh } from '../../sync/SiteSessionProvider';
import { colors, spacing } from '../../theme/tokens';
import { Badge, GhostButton, Loader, PrimaryButton, Screen, Subtitle, Title } from '../../ui/primitives';

export function SiteJoinScreen({
  profile,
  mesh,
  onSignOut,
}: {
  profile: UserProfile;
  mesh: SiteMesh;
  onSignOut: () => void;
}) {
  const isForeman = profile.role === 'foreman';
  const busy = mesh.status === 'starting' || mesh.status === 'joining';

  useEffect(() => {
    if (mesh.status === 'error' && mesh.error) {
      // surface via UI below
    }
  }, [mesh.status, mesh.error]);

  const startForeman = () => {
    void mesh.host(`${profile.displayName} · Site`);
  };

  const startDiscover = () => {
    void mesh.discover();
  };

  const joinHost = (hostId: string) => {
    void mesh.join(hostId, profile.displayName);
  };

  return (
    <Screen>
      <Title>{isForeman ? 'Open site session' : 'Join site mesh'}</Title>
      <Subtitle>
        {isForeman
          ? 'Start Bluetooth advertising. Workers discover this tablet and merge into the same MLS group document.'
          : 'Discover the foreman tablet nearby, join the group, and pull the replicated site document.'}
      </Subtitle>
      <Badge
        label={
          mesh.status === 'idle'
            ? 'Ready'
            : mesh.status === 'hosting'
              ? 'Hosting'
              : mesh.status === 'discovering'
                ? 'Scanning'
                : mesh.status
        }
        tone={mesh.status === 'error' ? 'warn' : busy ? 'live' : 'muted'}
      />
      {mesh.error ? <Text style={styles.error}>{mesh.error}</Text> : null}
      {busy ? <Loader /> : null}

      {isForeman ? (
        <PrimaryButton
          label={mesh.status === 'hosting' ? 'Session live…' : 'Start site session'}
          onPress={startForeman}
          disabled={busy || mesh.status === 'hosting'}
        />
      ) : (
        <>
          <PrimaryButton
            label={mesh.status === 'discovering' ? 'Scanning…' : 'Find foreman tablet'}
            onPress={startDiscover}
            disabled={busy}
          />
          <Text style={styles.section}>Nearby sessions</Text>
          <FlatList
            data={mesh.hosts}
            keyExtractor={item => item.id}
            style={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>No hosts yet — move closer to the slab.</Text>}
            renderItem={({ item }) => (
              <View style={styles.hostRow}>
                <View>
                  <Text style={styles.hostName}>{item.name}</Text>
                  <Text style={styles.hostId}>{item.id.slice(0, 16)}…</Text>
                </View>
                <PrimaryButton label="Join" onPress={() => joinHost(item.id)} disabled={busy} />
              </View>
            )}
          />
        </>
      )}

      <GhostButton label="Sign out" onPress={onSignOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
    marginTop: spacing.md,
  },
  section: {
    color: colors.textMuted,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  list: {
    flex: 1,
    marginBottom: spacing.md,
  },
  empty: {
    color: colors.textMuted,
    paddingVertical: spacing.md,
  },
  hostRow: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  hostName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  hostId: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'Menlo',
  },
});