import { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, BarChart, Bar, Cell } from 'recharts';
import { heightLabel, imperial, methodSeries, ageAt, historySeries } from '../lib/growth.mjs';

function HeightTick({ x, y, payload }) {
  return <text x={x - 10} y={y} textAnchor="end" fill="#475569" fontSize={10}><tspan x={x - 10} dy={-3}>{Number(Number(payload.value).toFixed(1))} cm</tspan><tspan x={x - 10} dy={13}>{imperial(payload.value)}</tspan></text>;
}
function ChartTooltip({ active, payload, label, labelPrefix = 'Age' }) {
  if (!active || !payload?.length) return null;
  return <div className="growth-tooltip"><strong>{typeof label === 'number' ? `${labelPrefix} ${Number(label.toFixed(2))}` : label}</strong>{payload.filter(p => Number.isFinite(p.value)).map(p => <p key={p.dataKey}><span style={{ color: p.color }}>●</span> {p.name}: {heightLabel(p.value)}</p>)}</div>;
}
function HorizontalHeightTick({ x, y, payload }) {
  return <text x={x} y={y + 10} textAnchor="middle" fill="#64748b" fontSize={9}><tspan x={x}>{payload.value} cm</tspan><tspan x={x} dy={13}>{imperial(payload.value)}</tspan></text>;
}
function AdultEndpoints({ chosen }) {
  return <div className="growth-chart" role="group" aria-label="Adult-height comparison chart"><h3>Adult-height endpoints</h3><p>Comparisons only; these are not independent forecasts or confidence limits.</p>{!chosen.length ? <p>Select at least one comparison above.</p> : <ResponsiveContainer width="100%" height={Math.max(240, chosen.length * 55 + 70)}><BarChart data={chosen} layout="vertical" margin={{ top: 10, right: 30, bottom: 20, left: 0 }}><CartesianGrid stroke="#e2e8f0" horizontal={false}/><XAxis type="number" domain={[0, 200]} ticks={[0,100,200]} height={40} tick={<HorizontalHeightTick/>}/><YAxis type="category" dataKey="label" width={135} tick={{ fill: '#475569', fontSize: 10 }}/><Tooltip formatter={value => heightLabel(value)} contentStyle={{ color: '#0f172a' }}/><Bar dataKey="value" name="Adult-height comparison" isAnimationActive={false} radius={[0,4,4,0]}>{chosen.map(method => <Cell key={method.id} fill={method.color}/>)}</Bar></BarChart></ResponsiveContainer>}</div>;
}
function BoneAgeSensitivity({ record }) {
  const heights = record.sensitivity.flatMap(row => [row.average, row.advanced]);
  const lower = Math.floor((Math.min(...heights) - 1) / 5) * 5;
  const upper = Math.ceil((Math.max(...heights) + 1) / 5) * 5;
  const ticks = Array.from({ length: (upper - lower) / 5 + 1 }, (_, index) => lower + index * 5);
  return <div className="growth-chart" role="group" aria-label="Bone-age sensitivity chart"><h3>How assumed bone age changes the estimate</h3><p>{record.sensitivityNote}</p><div className="growth-chart-key"><span style={{ color: "#d97706" }}>● BP average</span><span style={{ color: "#059669" }}>● BP advanced</span></div><ResponsiveContainer width="100%" height={330}><LineChart data={record.sensitivity} margin={{ top: 20, right: 25, bottom: 30, left: 15 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3"/><XAxis type="number" dataKey="boneAge" domain={['dataMin - 0.25', 'dataMax + 0.25']} tickFormatter={value => Number(value.toFixed(2))} label={{ value: 'Assumed bone age (years)', position: 'bottom', offset: 5 }} tick={{ fontSize: 10, fill: '#64748b' }}/><YAxis domain={[lower,upper]} ticks={ticks} width={85} tick={<HeightTick/>}/><Tooltip content={<ChartTooltip labelPrefix="Assumed bone age"/>}/><Line dataKey="average" name="BP average" stroke="#d97706" strokeWidth={2} dot={{ r: 5 }} isAnimationActive={false}/><Line dataKey="advanced" name="BP advanced" stroke="#059669" strokeWidth={2} dot={{ r: 5 }} isAnimationActive={false}/></LineChart></ResponsiveContainer><p>This varies one assumed input while holding current height fixed. It is not a future growth curve.</p></div>;
}
export default function GrowthCharts({ record, mode }) {
  const [selected, setSelected] = useState(() => record.projection?.kind === 'comparisons' ? ['working', 'parental', 'bp-average', 'bp-advanced'] : ['working', 'consultant', 'bp-average', 'bp-advanced']);
  const currentAge = ageAt(record.person.birth, record.person.heightDate);
  if (mode === 'history') {
    const data = historySeries(record);
    const single = data.length === 1;
    return <div className="growth-chart" role="group" aria-label="Measured height chart"><ResponsiveContainer width="100%" height={300}><LineChart data={data} margin={{ top: 20, right: 25, bottom: 25, left: 24 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3"/><XAxis dataKey="age" type="number" domain={single ? [Math.max(0, Math.floor(currentAge) - 1), Math.ceil(currentAge) + 1] : ['dataMin - 0.2', 'dataMax + 0.2']} label={{ value: 'Chronological age (years)', position: 'bottom', offset: 4 }} stroke="#64748b"/><YAxis domain={['dataMin - 3', 'dataMax + 3']} width={85} tick={<HeightTick/>}/><Tooltip content={<ChartTooltip/>}/><Line type="linear" dataKey="estimated" name="Reconstruction / letter extrapolation" stroke="#94a3b8" strokeDasharray="6 5" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false}/><Line type="linear" dataKey="measured" name="Reported measurement" stroke="#111827" connectNulls dot={{ r: 7 }} isAnimationActive={false}/></LineChart></ResponsiveContainer><p>{record.historyNote || '● Black: reported measurements. Dashed grey: reconstructed or extrapolated points, not a verified growth curve.'}</p></div>;
  }
  const hasPaths = record.projection.kind !== 'comparisons';
  const options = record.methods.filter(m => hasPaths ? m.path : Number.isFinite(m.value) && m.color);
  const chosen = options.filter(m => selected.includes(m.id));
  const data = hasPaths ? methodSeries(record, selected) : [];
  if (!hasPaths) return <>
    <fieldset className="growth-legend"><legend>Choose comparisons to show</legend>{options.map(method => <label key={method.id}><input type="checkbox" checked={selected.includes(method.id)} onChange={() => setSelected(old => old.includes(method.id) ? old.filter(id => id !== method.id) : [...old, method.id])}/><span style={{ background: method.color }}/>{method.label}</label>)}</fieldset>
    <p className="growth-note">{record.projection.note}</p><AdultEndpoints chosen={chosen}/><BoneAgeSensitivity record={record}/>
  </>;
  return <>
    <fieldset className="growth-legend"><legend>Choose comparisons to show</legend>{options.map(method => <label key={method.id}><input type="checkbox" checked={selected.includes(method.id)} onChange={() => setSelected(old => old.includes(method.id) ? old.filter(id => id !== method.id) : [...old, method.id])}/><span style={{ background: method.color }}/>{method.label}</label>)}</fieldset>
    <p className="growth-callout">{record.projection.note}</p>
    <div className="growth-chart"><h3>Illustrative paths to age 18</h3>{!chosen.length ? <p>Select at least one comparison above.</p> : <ResponsiveContainer width="100%" height={400}><LineChart data={data} margin={{ top: 20, right: 25, bottom: 25, left: 24 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3"/><XAxis type="number" dataKey="age" domain={[10, 18]} ticks={[10,11,12,13,14,15,16,17,18]} label={{ value: 'Chronological age (years)', position: 'bottom', offset: 4 }} stroke="#64748b"/><YAxis domain={[150, 195]} ticks={[150,155,160,165,170,175,180,185,190,195]} width={85} tick={<HeightTick/>}/><Tooltip content={<ChartTooltip/>}/><ReferenceLine x={currentAge} stroke="#94a3b8" strokeDasharray="3 3"/>{chosen.map(method => <Line key={method.id} dataKey={method.id} name={method.label} type="linear" stroke={method.color} strokeWidth={method.id === 'working' ? 3 : 2} strokeDasharray={method.id === 'working' ? undefined : '5 4'} dot={false} isAnimationActive={false}/>)}</LineChart></ResponsiveContainer>}<p>All future lines use assumed timing. The black working line is a discussion estimate, not the consultant’s prediction.</p></div>
    <div className="growth-chart"><h3>Adult-height endpoints</h3><p>Endpoint comparisons only. These values are not independent forecasts or upper/lower confidence limits.</p>{chosen.length > 0 && <ResponsiveContainer width="100%" height={Math.max(220, chosen.length * 43 + 60)}><BarChart data={chosen} layout="vertical" margin={{ top: 10, right: 25, bottom: 15, left: 0 }}><CartesianGrid stroke="#e2e8f0" horizontal={false}/><XAxis type="number" domain={[0, 200]} tick={{ fill: '#64748b', fontSize: 10 }} label={{ value: 'Adult height (cm)', position: 'bottom', offset: 0 }}/><YAxis type="category" dataKey="label" width={165} tick={{ fill: '#475569', fontSize: 10 }}/><Tooltip formatter={value => heightLabel(value)} contentStyle={{ color: '#0f172a' }}/><Bar dataKey="value" name="Adult-height comparison" isAnimationActive={false} radius={[0,4,4,0]}>{chosen.map(method => <Cell key={method.id} fill={method.color}/>)}</Bar></BarChart></ResponsiveContainer>}</div>
    <details className="growth-detail"><summary>Show the assumed annual heights as a table</summary><div className="growth-scroll" tabIndex={0} role="region" aria-label="Illustrative annual heights"><table className="growth-table growth-year-table"><caption>Constructed paths, not annual outputs of the prediction methods</caption><thead><tr><th scope="col">Age</th>{chosen.map(m => <th scope="col" key={m.id}>{m.label}</th>)}</tr></thead><tbody>{data.map(row => <tr key={row.age}><th scope="row">{Number(row.age.toFixed(2))}</th>{chosen.map(m => <td key={m.id}>{heightLabel(row[m.id])}</td>)}</tr>)}</tbody></table></div></details>
  </>;
}
