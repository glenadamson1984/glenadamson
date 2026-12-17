import { useState } from 'react';
import { boneAgeScenarios, heightLabel } from '../lib/growth.mjs';

const views = { compare: 'Compare tables', average: 'BP average', advanced: 'BP advanced' };
const age = months => Math.floor(months / 12) + 'y ' + months % 12 + 'm';
const cm = n => n.toFixed(1);
const colours = ['#136b84', '#8c509a', '#b9521a', '#304dc4'];

function Key({ colour, dashed, children }) {
  return <span><i style={{ borderColor: colour, borderStyle: dashed ? 'dashed' : 'solid' }}/>{children}</span>;
}

// The final point is an adult estimate with no assumed date. The path view
// connects three milestones on a categorical axis rather than fitting velocities.
function Figure({ scenario, rows, future, view }) {
  const compare = view === 'compare';
  const series = compare
    ? ['average', 'advanced'].map((key, i) => ({
        name: views[key], colour: colours[i], dashed: i === 1, values: rows.map(row => row[key])
      }))
    : rows.map((row, i) => ({
        name: age(row.age), colour: colours[i], dashed: i % 2 === 1,
        values: [scenario.height, future, row[view]]
      }));
  const labels = compare ? rows.map(row => age(row.age)) : [scenario.baseline, scenario.review, 'Adult'];
  const anchors = compare ? [11, 37, 63, 89] : [12, 41, 84];
  const ends = [...rows.flatMap(row => [row.average, row.advanced]), scenario.consultant];
  if (!compare) ends.push(scenario.height);
  const low = Math.floor((Math.min(...ends) - 2) / 5) * 5;
  const high = Math.ceil((Math.max(...ends) + 2) / 5) * 5;
  const y = n => (high - n) / (high - low) * 100;
  const ticks = Array.from({ length: (high - low) / 5 + 1 }, (_, index) => low + index * 5);
  return <div className="growth-chart bs-figure" role="group" aria-label="Bone-age scenarios with numerical results below">
    <h3>{compare ? 'Estimated adult height by next bone age' : views[view] + ' · height at three milestones'}</h3>
    <div className="bs-key">
      {series.map(line => <Key key={line.name} colour={line.colour} dashed={line.dashed}>{line.name}</Key>)}
      <Key colour="#64596a" dashed>Consultant · {scenario.consultant} cm</Key>
    </div>
    <div className="bs-area" aria-hidden="true">
      <span className="bs-unit">cm</span>
      {ticks.map(n => <div key={n} className="bs-grid" style={{top:y(n)+'%'}}><span>{n}</span></div>)}
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1="0" x2="100" y1={y(scenario.consultant)} y2={y(scenario.consultant)} stroke="#64596a" strokeDasharray="4 5" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
        {series.map(line=><polyline key={line.name} points={line.values.map((n,i)=>anchors[i]+','+y(n)).join(' ')} fill="none" stroke={line.colour} strokeDasharray={line.dashed?'8 4':undefined} strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>)}
        {!compare && <line x1={anchors[0]} x2={anchors[1]} y1={y(scenario.height)} y2={y(future)} stroke="#334155" strokeWidth="3" vectorEffect="non-scaling-stroke"/>}
      </svg>
      {series.map((line,index)=>line.values.map((n,i)=>{
        const common = !compare && i < 2;
        if (common && index) return null;
        const position = common ? 'below' : compare ? (index ? 'above':'below') : 'end';
        return <div key={line.name+i} className={'bs-dot '+position} style={{left:anchors[i]+'%',top:y(n)+'%',color:common?'#334155':line.colour}}>
          <b>{cm(n)}</b>
        </div>;
      }))}
      {labels.map((l,i)=><div className="bs-axis" key={l} style={{left:anchors[i]+'%'}}>
        {l}{compare && <small>+{rows[i].months} mo</small>}
      </div>)}
    </div>
    <div className="bs-caption">{compare ? scenario.review + ' bone age · months of skeletal maturation in one year' : 'Illustrative milestones · timing of adult height unknown'}</div>
  </div>;
}

export default function BoneAgeScenarios({ scenario }) {
  const [gain, setGain] = useState(scenario.growth);
  const [view, setView] = useState('compare');
  const rows = boneAgeScenarios(scenario, gain);
  const future = scenario.height + gain;
  return <section id="bone-age-scenarios" className="growth-card growth-bone-scenarios">
    <div className="growth-section-title">
      <div><span className="growth-eyebrow">ONE YEAR ON · {scenario.review}</span><h2>What if the bone-age gap narrows?</h2></div>
      <span className="growth-badge">Illustrative scenarios</span>
    </div>
    <p>Starting from {scenario.height} cm and bone age {age(scenario.boneMonths)} in {scenario.baseline}, each scenario uses the same assumed height one year later. Only skeletal maturation varies across the four results.</p>
    <div className="bs-controls">
      <div className="bs-adjust">
        <label htmlFor="bone-growth">Assumed height gain <strong>{cm(gain)} cm</strong></label>
        <input id="bone-growth" type="range" min="3" max="7" step="0.1" value={gain} aria-valuetext={cm(gain)+' centimetres in one year'} onChange={e=>setGain(e.target.valueAsNumber)}/>
      </div>
      <output htmlFor="bone-growth" aria-live="polite">{scenario.review}<strong>{heightLabel(future)}</strong></output>
      <button type="button" onClick={()=>setGain(scenario.growth)}>Reset to {scenario.growth} cm</button>
    </div>
    <div className="bs-switch" role="group" aria-label="Scenario chart view">
      {Object.entries(views).map(([key,label])=><button key={key} type="button" aria-pressed={view===key} onClick={()=>setView(key)}>{label}</button>)}
    </div>
    <Figure scenario={scenario} rows={rows} future={future} view={view}/>
    <p>To reach the consultant’s {scenario.consultant} cm estimate from {cm(future)} cm would take another <strong>{cm(scenario.consultant-future)} cm</strong>. The family midpoint is {scenario.midpoint} cm.</p>
    <div className="growth-scroll" role="region" aria-label="Scenario values in centimetres and feet" tabIndex={0}>
      <table className="growth-table"><thead><tr>{['Advance','Bone age','Gap','BP average','BP advanced'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(row=><tr key={row.months}><th scope="row">{row.months} months</th><td>{age(row.age)}</td><td>{age(row.lead)}</td>
          {[row.average,row.advanced].map((n,i)=><td key={i} className="growth-result">{cm(n)} cm<small>{heightLabel(n).split(' · ')[1]}</small></td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p className="growth-note">{scenario.context} <a href={scenario.studyUrl} target="_blank" rel="noreferrer">Read the boys’ study ↗</a></p>
    <details className="growth-detail"><summary>How to read the scenarios</summary>
      <p>BP stands for Bayley–Pinneau. The two tables use different percentages of adult height at each skeletal age. The advanced table was designed for bone age at least one year ahead. The average table provides a comparison. We interpolate between quarterly entries in boys’ Tables IIB and IID, then divide the assumed height by the fraction attained.</p>
      <p>Each dot is a calculation. Neither the distance between the lines nor a change in the estimate measures the effect of an injection. Pubertal stage, treatment and parental height are outside these calculations. The growth slider changes this chart only.</p>
      <a href={scenario.sourceUrl} target="_blank" rel="noreferrer">Bayley–Pinneau tables ↗</a>
    </details>
  </section>;
}
