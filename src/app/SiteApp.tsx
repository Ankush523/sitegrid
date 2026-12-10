import { useState } from 'react';
import type { UserProfile } from '../domain/types';
import { SITEGRID_APP_ID, SITE_DOCUMENT_ID } from '../mesh';
import { useNearbyRoom } from '../mesh/useNearbyRoom';
import { SiteJoinScreen } from '../screens/join/SiteJoinScreen';
import { ForemanHomeScreen } from '../screens/foreman/ForemanHomeScreen';
import { WorkerHomeScreen } from '../screens/worker/WorkerHomeScreen';
import { SiteSessionProvider } from '../sync/SiteSessionProvider';

export function SiteApp({
  profile,
  onSignOut,
}: {
  profile: UserProfile;
  onSignOut: () => void;
}) {
  const [dataTick, setDataTick] = useState(0);

  const mesh = useNearbyRoom({
    appId: SITEGRID_APP_ID,
    group: true,
    onProtocolEvent: event => {
      if (event.type === 'data_changed' && event.doc_id === SITE_DOCUMENT_ID) {
        setDataTick(t => t + 1);
      }
    },
  });

  const joined = mesh.status === 'connected' || mesh.status === 'hosting';

  if (!joined) {
    return <SiteJoinScreen profile={profile} mesh={mesh} onSignOut={onSignOut} />;
  }

  return (
    <SiteSessionProvider
      profile={profile}
      mesh={mesh}
      dataTick={dataTick}
      onSignOut={onSignOut}
    >
      {profile.role === 'foreman' ? <ForemanHomeScreen /> : <WorkerHomeScreen />}
    </SiteSessionProvider>
  );
}