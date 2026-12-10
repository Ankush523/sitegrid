import { useState } from 'react';
import type { WorkerProfile } from '../../domain/types';
import { makeWorkerId, saveRole, saveWorkerProfile } from '../../auth/storage';
import { PrimaryButton, Field, GhostButton, Screen, Subtitle, Title } from '../../ui/primitives';

export function WorkerLoginScreen({
  onDone,
  onBack,
}: {
  onDone: (profile: WorkerProfile) => void;
  onBack: () => void;
}) {
  const [displayName, setDisplayName] = useState('');
  const [workerId, setWorkerId] = useState(makeWorkerId());
  const [floor, setFloor] = useState('B1');
  const [zone, setZone] = useState('Z-01');

  const submit = async () => {
    const name = displayName.trim() || 'Crew member';
    const profile: WorkerProfile = {
      role: 'worker',
      displayName: name,
      workerId: workerId.trim() || makeWorkerId(),
      floor: floor.trim() || 'B1',
      zone: zone.trim() || 'Z-01',
    };
    await saveRole('worker');
    await saveWorkerProfile(profile);
    onDone(profile);
  };

  return (
    <Screen>
      <Title>Worker</Title>
      <Subtitle>Your phone becomes a replica of the site document. Pick a floor and zone for location pings.</Subtitle>
      <Field label="Display name" value={displayName} onChangeText={setDisplayName} placeholder="Alex" />
      <Field label="Worker id" value={workerId} onChangeText={setWorkerId} autoCapitalize="none" />
      <Field label="Floor" value={floor} onChangeText={setFloor} placeholder="B1" />
      <Field label="Zone" value={zone} onChangeText={setZone} placeholder="Z-01" />
      <PrimaryButton label="Continue to site mesh" onPress={() => void submit()} />
      <GhostButton label="Back" onPress={onBack} />
    </Screen>
  );
}