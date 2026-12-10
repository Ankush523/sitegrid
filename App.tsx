import { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SiteApp } from './src/app/SiteApp';
import {
  clearAuth,
  loadForemanProfile,
  loadStoredRole,
  loadWorkerProfile,
} from './src/auth/storage';
import type { UserProfile } from './src/domain/types';
import { ForemanLoginScreen } from './src/screens/auth/ForemanLoginScreen';
import { RoleGateScreen } from './src/screens/auth/RoleGateScreen';
import { WorkerLoginScreen } from './src/screens/auth/WorkerLoginScreen';
import { colors } from './src/theme/tokens';

type BootPhase =
  | { kind: 'loading' }
  | { kind: 'role-gate' }
  | { kind: 'worker-login' }
  | { kind: 'foreman-login' }
  | { kind: 'session'; profile: UserProfile };

export default function App() {
  const [phase, setPhase] = useState<BootPhase>({ kind: 'loading' });

  useEffect(() => {
    void (async () => {
      const role = await loadStoredRole();
      if (role === 'worker') {
        const profile = await loadWorkerProfile();
        if (profile) {
          setPhase({ kind: 'session', profile });
          return;
        }
      }
      if (role === 'foreman') {
        const profile = await loadForemanProfile();
        if (profile) {
          setPhase({ kind: 'session', profile });
          return;
        }
      }
      setPhase({ kind: 'role-gate' });
    })();
  }, []);

  const signOut = () => {
    void clearAuth().then(() => setPhase({ kind: 'role-gate' }));
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      {phase.kind === 'loading' ? (
        <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.amber} />
        </View>
      ) : null}
      {phase.kind === 'role-gate' ? (
        <RoleGateScreen
          onWorker={() => setPhase({ kind: 'worker-login' })}
          onForeman={() => setPhase({ kind: 'foreman-login' })}
        />
      ) : null}
      {phase.kind === 'worker-login' ? (
        <WorkerLoginScreen
          onDone={profile => setPhase({ kind: 'session', profile })}
          onBack={() => setPhase({ kind: 'role-gate' })}
        />
      ) : null}
      {phase.kind === 'foreman-login' ? (
        <ForemanLoginScreen
          onDone={profile => setPhase({ kind: 'session', profile })}
          onBack={() => setPhase({ kind: 'role-gate' })}
        />
      ) : null}
      {phase.kind === 'session' ? <SiteApp profile={phase.profile} onSignOut={signOut} /> : null}
    </SafeAreaProvider>
  );
}