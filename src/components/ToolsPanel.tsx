import { StyleSheet, Text, View } from 'react-native';
import type { SiteDocument, ToolRecord } from '../domain/types';
import { colors, spacing } from '../theme/tokens';
import { Field, GhostButton, PrimaryButton } from '../ui/primitives';
import { useState } from 'react';

export function ToolsPanel({
  document,
  workerId,
  foremanView,
  onCheckout,
  onCheckin,
  onSeedDemo,
  onRegister,
}: {
  document: SiteDocument;
  workerId?: string;
  foremanView?: boolean;
  onCheckout: (tag: string) => void;
  onCheckin: (tag: string) => void;
  onSeedDemo?: () => void;
  onRegister?: (tag: string) => void;
}) {
  const [tag, setTag] = useState('');
  const rows = Object.entries(document.tools);
  const visible =
    foremanView || !workerId
      ? rows
      : rows.filter(([, t]) => t.holder === workerId || t.holder === null);

  return (
    <View>
      {rows.length === 0 && onSeedDemo ? (
        <PrimaryButton label="Register demo tool tags" onPress={onSeedDemo} />
      ) : null}
      {visible.length === 0 ? (
        <Text style={styles.empty}>No tools on file.</Text>
      ) : (
        visible.map(([toolTag, tool]) => (
          <View key={toolTag} style={styles.card}>
            <Text style={styles.tag}>{toolTag}</Text>
            <Text style={styles.meta}>
              {tool.holder ? `Out · ${tool.holder.slice(-6)}` : 'On site · available'}
            </Text>
            {!foremanView && workerId ? (
              tool.holder === workerId ? (
                <GhostButton label="Check in" onPress={() => onCheckin(toolTag)} />
              ) : tool.holder === null ? (
                <PrimaryButton label="Check out" onPress={() => onCheckout(toolTag)} />
              ) : null
            ) : (
              <Text style={styles.foreman}>Foreman view — all check-outs</Text>
            )}
          </View>
        ))
      )}
      {foremanView ? (
        <>
          <Field label="Manual tag" value={tag} onChangeText={setTag} autoCapitalize="characters" />
          <PrimaryButton
            label="Register tag"
            onPress={() => {
              const t = tag.trim();
              if (!t) return;
              onRegister?.(t);
              setTag('');
            }}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: colors.textMuted,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  tag: {
    color: colors.text,
    fontFamily: 'Menlo',
    fontSize: 15,
    fontWeight: '600',
  },
  meta: {
    color: colors.amber,
    marginVertical: spacing.sm,
  },
  foreman: {
    color: colors.textMuted,
    fontSize: 12,
  },
});