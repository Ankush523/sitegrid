import Svg, { Circle, Rect, Text as SvgText } from 'react-native-svg';
import { HAZARD_ZONES } from '../domain/siteLayout';
import type { SiteDocument } from '../domain/types';
import { colors } from '../theme/tokens';
import { StyleSheet, View } from 'react-native';

const W = 320;
const H = 200;

const zonePos: Record<string, { x: number; y: number }> = {
  'B1-Z-01': { x: 24, y: 40 },
  'B1-Z-02': { x: 120, y: 40 },
  'B1-Z-03': { x: 216, y: 40 },
  'L1-Z-01': { x: 120, y: 130 },
};

export function FloorPlan({
  document,
  floor = 'B1',
}: {
  document: SiteDocument;
  floor?: string;
}) {
  const zones = HAZARD_ZONES.filter(z => z.floor === floor);
  const workers = Object.entries(document.workers).filter(([, w]) => w.floor === floor);

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Floor plan ${floor}`}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Rect x={8} y={8} width={W - 16} height={H - 16} rx={8} fill={colors.surface} stroke={colors.border} />
        {zones.map((z, i) => {
          const pos = zonePos[z.id] ?? { x: 40 + i * 60, y: 60 };
          const hot = document.hazards[z.id]?.lastEntryEvent;
          return (
            <Rect
              key={z.id}
              x={pos.x}
              y={pos.y}
              width={72}
              height={56}
              rx={6}
              fill={hot ? 'rgba(245, 166, 35, 0.35)' : 'rgba(42, 52, 64, 0.9)'}
              stroke={colors.amber}
              strokeWidth={1}
            />
          );
        })}
        {zones.map((z, i) => {
          const pos = zonePos[z.id] ?? { x: 40 + i * 60, y: 60 };
          return (
            <SvgText
              key={`${z.id}-label`}
              x={pos.x + 36}
              y={pos.y + 32}
              fill={colors.text}
              fontSize={11}
              textAnchor="middle"
            >
              {z.zone}
            </SvgText>
          );
        })}
        {workers.map(([id, w], i) => {
          const base = zonePos[`${w.floor}-${w.zone}`] ?? { x: 40, y: 40 };
          const cx = base.x + 36 + (i % 3) * 8;
          const cy = base.y + 20 + Math.floor(i / 3) * 8;
          return <Circle key={id} cx={cx} cy={cy} r={5} fill={colors.success} />;
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginVertical: 12,
  },
});