import { StyleSheet, Text, View } from 'react-native';
import type { HandoverEntry } from '../domain/types';
import { colors, spacing } from '../theme/tokens';
import { Field, PrimaryButton } from '../ui/primitives';
import { useState } from 'react';

function formatTime(at: number) {
  const d = new Date(at);
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function HandoverPanel({
  entries,
  onAppend,
}: {
  entries: HandoverEntry[];
  onAppend: (text: string) => void;
}) {
  const [line, setLine] = useState('');

  return (
    <View>
      <Text style={styles.hint}>Shift notes append to the shared list — every line survives merge.</Text>
      {entries.length === 0 ? (
        <Text style={styles.empty}>No handover lines yet.</Text>
      ) : (
        entries.map((e, i) => (
          <View key={`${e.at}-${i}`} style={styles.row}>
            <Text style={styles.meta}>
              {formatTime(e.at)} · {e.author}
            </Text>
            <Text style={styles.text}>{e.text}</Text>
          </View>
        ))
      )}
      <Field
        label="Add handover line"
        value={line}
        onChangeText={setLine}
        placeholder="Outgoing crew: south stair blocked until 14:00"
        multiline
      />
      <PrimaryButton
        label="Append to handover"
        onPress={() => {
          onAppend(line);
          setLine('');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.textMuted,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  empty: {
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  row: {
    borderLeftWidth: 3,
    borderLeftColor: colors.amber,
    paddingLeft: spacing.md,
    marginBottom: spacing.md,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  text: {
    color: colors.text,
    lineHeight: 20,
  },
});