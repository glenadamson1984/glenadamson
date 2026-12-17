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

// Interpolate the fraction of adult height attained, before dividing height by it.
// Both the historical reference rows and the measurement come from the snapshot.
export function boneAgeScenarios({ height, boneMonths, chronologicalMonths, advance, table }, gain) {
  const projected = height + gain;
  return advance.map(months => {
    const age = boneMonths + months;
    const offset = (age - table.startMonths) / table.stepMonths;
    function estimate(values) {
      if (offset < 0 || offset > values.length - 1) throw new RangeError('Bone age outside supplied reference rows');
      const lower = Math.floor(offset);
      const percentage = values[lower] + (offset - lower) * (values[Math.ceil(offset)] - values[lower]);
      return projected * 100 / percentage;
    }
    return {
      months, age, lead: age - (chronologicalMonths + 12),
      average: estimate(table.average), advanced: estimate(table.advanced)
    };
  });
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
export function midpoint(father, mother, sex = 'male') {
  return (father + mother + (sex === 'female' ? -13 : 13)) / 2;
}
export function historySeries(record) {
  const rows = record.measurements.flatMap(measurement => {
    const age = measurement.isoDate ? ageAt(record.person.birth, measurement.isoDate) : measurement.plotAge;
    if (!Number.isFinite(age) || !Number.isFinite(measurement.height)) return [];
    const measured = ['Home measurement', 'Clinic measurement'].includes(measurement.kind);
    if (!measured && !['Reconstructed estimate', 'Letter / extrapolated height'].includes(measurement.kind)) return [];
    return [{ age, [measured ? 'measured' : 'estimated']: measurement.height }];
  });
  const age = ageAt(record.person.birth, record.person.heightDate);
  if (Number.isFinite(age) && Number.isFinite(record.person.latestHeight) && !rows.some(row => row.age === age && Number.isFinite(row.measured))) {
    rows.push({ age, measured: record.person.latestHeight });
  }
  return rows.sort((a, b) => a.age - b.age);
}
export function methodSeries(record, selected) {
  // These are the explicitly assumed paths saved with the record. Never
  // derive annual growth or stopping age from an adult-height endpoint.
  return record.projection.ages.map((age, index) => Object.fromEntries([
    ['age', age], ...record.methods.filter(method => selected.includes(method.id) && method.path).map(method => [method.id, method.path[index]])
  ]));
}
