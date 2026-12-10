import { StyleSheet, Text, View } from 'react-native';
import { HAZARD_ZONES } from '../domain/siteLayout';
import { hazardsForFloor } from '../domain/selectors';
import type { SiteDocument } from '../domain/types';
import { colors, spacing } from '../theme/tokens';
import { GhostButton, PrimaryButton } from '../ui/primitives';

function formatAt(at: number) {
  if (!at) return 'No entries';
  return new Date(at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export function HazardsPanel({
  document,
  floor,
  foremanView,
  onZoneEntry,
  onSeedZones,
}: {
  document: SiteDocument;
  floor?: string;
  foremanView?: boolean;
  onZoneEntry: (zoneId: string) => void;
  onSeedZones?: () => void;
}) {
  const known = foremanView
    ? Object.entries(document.hazards)
    : hazardsForFloor(document, floor ?? 'B1');

  const zones = foremanView
    ? HAZARD_ZONES
    : HAZARD_ZONES.filter(z => z.floor === (floor ?? 'B1'));

  return (
    <View>
      <Text style={styles.hint}>
        Entering a marked zone writes{' '}
        <Text style={styles.mono}>hazards/[zone].lastEntryEvent</Text> to the replicated document.
      </Text>
      {zones.length === 0 && onSeedZones ? (
        <PrimaryButton label="Register demo hazard zones" onPress={onSeedZones} />
      ) : null}
      {zones.map(def => {
        const record = document.hazards[def.id];
        const event = record?.lastEntryEvent;
        return (
          <View key={def.id} style={styles.card} accessibilityLabel={`Hazard ${def.label}`}>
            <Text style={styles.label}>{def.label}</Text>
            <Text style={styles.meta}>
              {def.id} · {def.floor} / {def.zone}
            </Text>
            <Text style={styles.event}>
              Last entry: {event ? `${event.worker.slice(-6)} @ ${formatAt(event.at)}` : '—'}
            </Text>
            {!foremanView ? (
              <GhostButton label="Log entry in this zone" onPress={() => onZoneEntry(def.id)} />
            ) : null}
          </View>
        );
      })}
      {foremanView && known.length > zones.length ? (
        <Text style={styles.extra}>+ {known.length - zones.length} additional zone keys on doc</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  mono: {
    fontFamily: 'Menlo',
    color: colors.text,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  label: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  meta: {
    color: colors.amber,
    marginTop: 4,
    fontSize: 13,
  },
  event: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontSize: 12,
  },
  extra: {
    color: colors.textMuted,
    fontSize: 12,
  },
});