export function imperial(cm) {
  if (!Number.isFinite(cm)) return 'Not available';
  const quarters = Math.round(cm / 2.54 * 4);
  const feet = Math.floor(quarters / 48);
  const remainder = quarters % 48;
  return `${feet} ft ${Math.floor(remainder / 4)}${['', '¼', '½', '¾'][remainder % 4]} in`;
}
export function heightLabel(cm) {
  return Number.isFinite(cm) ? `${Number(cm.toFixed(1))} cm · ${imperial(cm)}` : 'Not available';
}
export function ageAt(birth, date) {
  const start = new Date(`${birth}T12:00:00Z`);
  const end = new Date(`${date}T12:00:00Z`);
  if (!Number.isFinite(+start) || !Number.isFinite(+end) || end < start) return null;
  const birthday = new Date(Date.UTC(end.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate(), 12));
  const years = end.getUTCFullYear() - start.getUTCFullYear() - (end < birthday ? 1 : 0);
  const last = new Date(Date.UTC(start.getUTCFullYear() + years, start.getUTCMonth(), start.getUTCDate(), 12));
  const next = new Date(Date.UTC(start.getUTCFullYear() + years + 1, start.getUTCMonth(), start.getUTCDate(), 12));
  return years + (end - last) / (next - last);
}
export function midpoint(father, mother) {
  return (father + mother + 13) / 2;
}
export function methodSeries(record, selected) {
  // These are the explicitly assumed paths saved with the record. Never
  // derive annual growth or stopping age from an adult-height endpoint.
  return record.projection.ages.map((age, index) => Object.fromEntries([
    ['age', age], ...record.methods.filter(method => selected.includes(method.id) && method.path).map(method => [method.id, method.path[index]])
  ]));
}
