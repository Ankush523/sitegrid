/** Marked hazard zones on the basement slab demo plan. */
export type HazardZone = {
  id: string;
  floor: string;
  zone: string;
  label: string;
};

export const HAZARD_ZONES: HazardZone[] = [
  { id: 'B1-Z-01', floor: 'B1', zone: 'Z-01', label: 'Open excavation' },
  { id: 'B1-Z-02', floor: 'B1', zone: 'Z-02', label: 'Overhead crane swing' },
  { id: 'B1-Z-03', floor: 'B1', zone: 'Z-03', label: 'Chemical storage' },
  { id: 'L1-Z-01', floor: 'L1', zone: 'Z-01', label: 'Leading edge' },
];

export function hazardZoneId(floor: string, zone: string): string {
  return `${floor.trim()}-${zone.trim()}`;
}