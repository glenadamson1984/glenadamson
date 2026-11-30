import { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, BarChart, Bar, Cell } from 'recharts';
import { heightLabel, imperial, methodSeries, ageAt } from '../lib/growth.mjs';

function HeightTick({ x, y, payload }) {
  return <text x={x - 10} y={y} textAnchor="end" fill="#475569" fontSize={10}><tspan x={x - 10} dy={-3}>{payload.value} cm</tspan><tspan x={x - 10} dy={13}>{imperial(payload.value)}</tspan></text>;
}
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="growth-tooltip"><strong>{typeof label === 'number' ? `Age ${Number(label.toFixed(2))}` : label}</strong>{payload.filter(p => Number.isFinite(p.value)).map(p => <p key={p.dataKey}><span style={{ color: p.color }}>●</span> {p.name}: {heightLabel(p.value)}</p>)}</div>;
}
export default function GrowthCharts({ record, mode }) {
  const [selected, setSelected] = useState(['working', 'consultant', 'bp-average', 'bp-advanced']);
  const currentAge = ageAt(record.person.birth, record.person.heightDate);
  if (mode === 'history') {
    const estimated = record.measurements.filter(m => m.kind === 'Reconstructed estimate' || m.kind === 'Letter / extrapolated height');
    const data = estimated.map(m => ({ age: m.plotAge, estimated: m.height })).filter(m => Number.isFinite(m.age));
    data.push({ age: currentAge, measured: record.person.latestHeight });
    return <div className="growth-chart"><ResponsiveContainer width="100%" height={300}><LineChart data={data} margin={{ top: 20, right: 25, bottom: 25, left: 24 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3"/><XAxis dataKey="age" type="number" domain={['dataMin - 0.2', 'dataMax + 0.2']} label={{ value: 'Chronological age (years)', position: 'bottom', offset: 4 }} stroke="#64748b"/><YAxis domain={['dataMin - 3', 'dataMax + 3']} width={85} tick={<HeightTick/>}/><Tooltip content={<ChartTooltip/>}/><Line type="linear" dataKey="estimated" name="Reconstruction / letter extrapolation" stroke="#94a3b8" strokeDasharray="6 5" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false}/><Line dataKey="measured" name="Reported home measurement" stroke="#111827" dot={{ r: 7 }} isAnimationActive={false}/></LineChart></ResponsiveContainer><p>● Black: reported home measurement. Dashed grey: reconstructed or extrapolated points, not a verified growth curve.</p></div>;
  }
  const options = record.methods.filter(m => m.path);
  const chosen = options.filter(m => selected.includes(m.id));
  const data = methodSeries(record, selected);
  return <>
    <fieldset className="growth-legend"><legend>Choose comparisons to show</legend>{options.map(method => <label key={method.id}><input type="checkbox" checked={selected.includes(method.id)} onChange={() => setSelected(old => old.includes(method.id) ? old.filter(id => id !== method.id) : [...old, method.id])}/><span style={{ background: method.color }}/>{method.label}</label>)}</fieldset>
    <p className="growth-callout">{record.projection.note}</p>
    <div className="growth-chart"><h3>Illustrative paths to age 18</h3>{!chosen.length ? <p>Select at least one comparison above.</p> : <ResponsiveContainer width="100%" height={400}><LineChart data={data} margin={{ top: 20, right: 25, bottom: 25, left: 24 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3"/><XAxis type="number" dataKey="age" domain={[10, 18]} ticks={[10,11,12,13,14,15,16,17,18]} label={{ value: 'Chronological age (years)', position: 'bottom', offset: 4 }} stroke="#64748b"/><YAxis domain={[150, 195]} ticks={[150,155,160,165,170,175,180,185,190,195]} width={85} tick={<HeightTick/>}/><Tooltip content={<ChartTooltip/>}/><ReferenceLine x={currentAge} stroke="#94a3b8" strokeDasharray="3 3"/>{chosen.map(method => <Line key={method.id} dataKey={method.id} name={method.label} type="linear" stroke={method.color} strokeWidth={method.id === 'working' ? 3 : 2} strokeDasharray={method.id === 'working' ? undefined : '5 4'} dot={false} isAnimationActive={false}/>)}</LineChart></ResponsiveContainer>}<p>All future lines use assumed timing. The black working line is a discussion estimate, not the consultant’s prediction.</p></div>
    <div className="growth-chart"><h3>Adult-height endpoints</h3><p>Endpoint comparisons only. These values are not independent forecasts or upper/lower confidence limits.</p>{chosen.length > 0 && <ResponsiveContainer width="100%" height={Math.max(220, chosen.length * 43 + 60)}><BarChart data={chosen} layout="vertical" margin={{ top: 10, right: 25, bottom: 15, left: 0 }}><CartesianGrid stroke="#e2e8f0" horizontal={false}/><XAxis type="number" domain={[0, 200]} tick={{ fill: '#64748b', fontSize: 10 }} label={{ value: 'Adult height (cm)', position: 'bottom', offset: 0 }}/><YAxis type="category" dataKey="label" width={165} tick={{ fill: '#475569', fontSize: 10 }}/><Tooltip formatter={value => heightLabel(value)} contentStyle={{ color: '#0f172a' }}/><Bar dataKey="value" name="Adult-height comparison" isAnimationActive={false} radius={[0,4,4,0]}>{chosen.map(method => <Cell key={method.id} fill={method.color}/>)}</Bar></BarChart></ResponsiveContainer>}</div>
    <details className="growth-detail"><summary>Show the assumed annual heights as a table</summary><div className="growth-scroll" tabIndex={0} role="region" aria-label="Illustrative annual heights"><table className="growth-table growth-year-table"><caption>Constructed paths, not annual outputs of the prediction methods</caption><thead><tr><th scope="col">Age</th>{chosen.map(m => <th scope="col" key={m.id}>{m.label}</th>)}</tr></thead><tbody>{data.map(row => <tr key={row.age}><th scope="row">{Number(row.age.toFixed(2))}</th>{chosen.map(m => <td key={m.id}>{heightLabel(row[m.id])}</td>)}</tr>)}</tbody></table></div></details>
  </>;
}
