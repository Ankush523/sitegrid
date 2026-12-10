import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PanicAlert } from '../domain/panic';
import { colors, spacing } from '../theme/tokens';

export function PanicBanner({
  alerts,
  onDismiss,
}: {
  alerts: PanicAlert[];
  onDismiss: (id: string) => void;
}) {
  if (alerts.length === 0) return null;

  return (
    <View style={styles.stack} accessibilityLiveRegion="assertive">
      {alerts.map(alert => (
        <View key={alert.id} style={styles.banner}>
          <Text style={styles.title} accessibilityRole="alert">
            Panic from {alert.from}
          </Text>
          <Text style={styles.note}>{alert.note}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss panic alert"
            onPress={() => onDismiss(alert.id)}
            style={styles.dismiss}
          >
            <Text style={styles.dismissText}>Acknowledge</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  banner: {
    backgroundColor: 'rgba(255, 77, 77, 0.15)',
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 12,
    padding: spacing.md,
  },
  title: {
    color: colors.danger,
    fontWeight: '700',
    fontSize: 16,
  },
  note: {
    color: colors.text,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  dismiss: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  dismissText: {
    color: colors.amber,
    fontWeight: '600',
  },
});