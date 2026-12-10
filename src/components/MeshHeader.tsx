import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '../ui/primitives';
import { colors, spacing } from '../theme/tokens';

export function MeshHeader({
  roleLabel,
  name,
  meshLabel,
  ready,
}: {
  roleLabel: string;
  name: string;
  meshLabel: string;
  ready: boolean;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.heading} accessibilityRole="header">
        {roleLabel} · {name}
      </Text>
      <Badge label={meshLabel} tone={ready ? 'live' : 'warn'} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.md,
  },
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
});