import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme/tokens';
import { PrimaryButton, Screen, Subtitle, Title } from '../../ui/primitives';

export function RoleGateScreen({
  onWorker,
  onForeman,
}: {
  onWorker: () => void;
  onForeman: () => void;
}) {
  return (
    <Screen>
      <View style={styles.hero}>
        <Title>SiteGrid</Title>
        <Subtitle>
          One replicated site document across every phone and the foreman tablet. Bluetooth mesh —
          no server, no refresh button.
        </Subtitle>
      </View>
      <PrimaryButton label="Worker sign-in" onPress={onWorker} />
      <PrimaryButton label="Foreman sign-in" onPress={onForeman} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderBottomWidth: 1,
    borderBottomColor: colors.gridLine,
    paddingBottom: spacing.lg,
    marginBottom: spacing.md,
  },
});