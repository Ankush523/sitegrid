import { useState } from 'react';
import { Alert } from 'react-native';
import type { ForemanProfile } from '../../domain/types';
import { DEMO_FOREMAN_PIN, saveForemanProfile, saveRole } from '../../auth/storage';
import { Field, GhostButton, PrimaryButton, Screen, Subtitle, Title } from '../../ui/primitives';

export function ForemanLoginScreen({
  onDone,
  onBack,
}: {
  onDone: (profile: ForemanProfile) => void;
  onBack: () => void;
}) {
  const [displayName, setDisplayName] = useState('');
  const [pin, setPin] = useState('');

  const submit = async () => {
    if (pin.trim() !== DEMO_FOREMAN_PIN) {
      Alert.alert('Wrong site PIN', `Use demo PIN ${DEMO_FOREMAN_PIN} for this build.`);
      return;
    }
    const profile: ForemanProfile = {
      role: 'foreman',
      displayName: displayName.trim() || 'Foreman',
      sitePin: pin.trim(),
    };
    await saveRole('foreman');
    await saveForemanProfile(profile);
    onDone(profile);
  };

  return (
    <Screen>
      <Title>Foreman</Title>
      <Subtitle>
        Tablet hosts the mesh session and holds the same replicated site board as every worker phone.
      </Subtitle>
      <Field label="Foreman name" value={displayName} onChangeText={setDisplayName} placeholder="Jordan" />
      <Field
        label="Site PIN"
        value={pin}
        onChangeText={setPin}
        keyboardType="number-pad"
        secureTextEntry
        placeholder="••••••"
      />
      <PrimaryButton label="Unlock foreman console" onPress={() => void submit()} />
      <GhostButton label="Back" onPress={onBack} />
    </Screen>
  );
}