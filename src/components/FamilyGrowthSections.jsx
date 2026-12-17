import dynamic from 'next/dynamic';
import { heightLabel, midpoint } from '../lib/growth.mjs';

const GrowthCharts = dynamic(() => import('./GrowthCharts'), { ssr: false, loading: () => <p className="growth-note" role="status">Loading charts…</p> });
const Note = ({ children }) => <p className="growth-note">{children}</p>;
const Table = ({ label, children }) => <div className="growth-scroll" tabIndex={0} role="region" aria-label={label}><table className="growth-table">{children}</table></div>;
const Sources = ({ sources }) => <ul className="growth-sources">{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul>;

export function FamilyGrowthMetrics({ record }) {
  const working = record.methods.find(method => method.id === 'working');
  const family = midpoint(record.person.father.height, record.person.mother.height, record.person.sex);
  return <div className="growth-metrics">
    <article><span>Latest height</span><strong>{record.person.latestHeight}<small> cm</small></strong><p>{heightLabel(record.person.latestHeight).split(' · ')[1]} · {record.person.heightDate}</p><span className="growth-badge">Home measurement</span></article>
    <article><span>Bone age</span><strong className="growth-bone-value">Current reading unknown</strong><p>Historical assessment recorded below</p><span className="growth-badge">Updated assessment unavailable</span></article>
    <article><span>Working estimate</span><strong>{working?.value ?? '—'}<small> cm</small></strong><p>{heightLabel(working?.value).split(' · ')[1]}</p><span className="growth-badge">Provisional · low confidence</span></article>
    <article><span>Family midpoint</span><strong>{family}<small> cm</small></strong><p>{heightLabel(family).split(' · ')[1]}</p><span className="growth-badge">Family context</span></article>
  </div>;
}

function Overview({ record }) {
  return <>
    <section className="growth-card"><span className="growth-eyebrow">THE CURRENT PICTURE</span><h2>What we know today</h2><ul className="growth-summary">{record.summary.map(text => <li key={text}>{text}</li>)}</ul><Note>{record.provenance}</Note></section>
    <div className="growth-two">
      <section className="growth-card"><h2>{record.monitoring.title}</h2><p>{record.monitoring.text}</p><Note>{record.monitoring.note}</Note><span className="growth-badge">No puberty-suppressing treatment reported</span></section>
      <section className="growth-card"><h2>Questions to resolve</h2><ul className="growth-summary">{record.questions.map(text => <li key={text}>{text}</li>)}</ul></section>
    </div>
    <section className="growth-card"><h2>Measured growth so far</h2><GrowthCharts record={record} mode="history"/></section>
  </>;
}

function Timeline({ record }) {
  return <section className="growth-card"><h2>The story so far</h2><Note>{record.timelineNote}</Note><ol className="growth-timeline">{record.timeline.map(item => <li key={item.title}><div className="growth-date">{item.date}</div><div><span className="growth-badge">{item.status}</span><h3>{item.title}</h3><p>{item.text}</p>{item.url && <a href={item.url} target="_blank" rel="noreferrer">Consultant profile ↗</a>}</div></li>)}</ol></section>;
}

function Measurements({ record }) {
  const family = midpoint(record.person.father.height, record.person.mother.height, record.person.sex);
  const comparison = record.parentHeightSensitivity;
  return <>
    <section className="growth-card"><h2>Measurements & bone age</h2><Note>{record.measurementNote}</Note><GrowthCharts record={record} mode="history"/>
      <Table label="Measurement history"><thead><tr>{['Date / age', 'Height', 'Bone age', 'Evidence', 'Context'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{record.measurements.map(row => <tr key={row.date}><th scope="row">{row.date}<small>{row.age}</small></th><td>{heightLabel(row.height)}</td><td>{row.bone}</td><td>{row.kind}</td><td>{row.note}</td></tr>)}</tbody></Table>
    </section>
    <section className="growth-card"><h2>Family context</h2><p className="growth-formula">({record.person.father.height} + {record.person.mother.height} − 13) ÷ 2 = {heightLabel(family)}</p><Note>Family range: {heightLabel(family - 8.5)} to {heightLabel(family + 8.5)}. This is broad family context, not a personal confidence interval.</Note><Table label="Family heights"><thead><tr><th scope="col">Family member</th><th scope="col">Height / context</th><th scope="col">Source and limits</th></tr></thead><tbody>{record.family.map(row => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody></Table></section>
    {comparison && <section className="growth-card"><h2>Parental-height sensitivity</h2><Note>{comparison.note}</Note><Table label="Parental-height scenarios"><thead><tr><th scope="col">Mother’s height input</th><th scope="col">Family midpoint</th></tr></thead><tbody>{comparison.rows.map(row => <tr key={row.motherHeight}><th scope="row">{row.label}</th><td>{heightLabel(row.girlMidpoint)}</td></tr>)}</tbody></Table><Note>These scenarios change the family reference only. The BP calculations do not use parental heights.</Note><a href={comparison.url} target="_blank" rel="noreferrer">Research on scoliosis and height loss ↗</a></section>}
  </>;
}

function Tests({ record }) {
  const results = record.tests || [];
  return <section className="growth-card"><span className="growth-eyebrow">ASSESSMENT RECORD</span><h2>Tests & examinations</h2><p>{record.testNote}</p>
    {results.length ? <Table label="Laboratory and examination results"><thead><tr>{['Test', 'Date / timing', 'Result', 'Unit', 'Context'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{results.map((row, index) => <tr key={`${row.test}-${index}`}><th scope="row">{row.test}</th><td>{row.date}<small>{row.time}</small></td><td className="growth-result">{row.result}</td><td>{row.unit}</td><td>{row.note}</td></tr>)}</tbody></Table> : <span className="growth-badge">No exact laboratory results recorded</span>}
    <Note>Retain original dates, units and age-appropriate laboratory reference intervals. A reported result or discussion note does not establish a diagnosis.</Note></section>;
}

function Predictions({ record }) {
  const result = method => method.range ? `${heightLabel(method.range[0])} to ${heightLabel(method.range[1])}` : heightLabel(method.value);
  return <>
    <section className="growth-card"><span className="growth-eyebrow">COMPARISONS, NOT CERTAINTIES</span><h2>Adult-height estimates</h2><p className="growth-callout">{record.assumption}</p><GrowthCharts record={record} mode="predictions"/></section>
    <section className="growth-card growth-sibling-estimates"><h2>How each number was obtained</h2><Table label="Prediction methods and assumptions"><thead><tr>{['Method', 'Result', 'Calculation', 'Interpretation'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{record.methods.map(method => <tr key={method.id}><th scope="row">{method.label}<small>{method.kind}</small></th><td className="growth-result">{result(method)}</td><td><code>{method.formula}</code></td><td>{method.description}</td></tr>)}</tbody></Table></section>
    <section className="growth-card"><h2>If current bone age is different</h2><Note>{record.sensitivityNote}</Note><Table label="Bone-age sensitivity examples"><thead><tr><th scope="col">Assumed bone age</th><th scope="col">BP average</th><th scope="col">BP advanced</th></tr></thead><tbody>{record.sensitivity.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{heightLabel(row.average)}</td><td>{heightLabel(row.advanced)}</td></tr>)}</tbody></Table><Note>{record.conclusion}</Note></section>
  </>;
}

function Studies({ record }) {
  return <section className="growth-card"><h2>{record.studyTitle}</h2><Note>{record.studyIntro}</Note><div className="growth-two">{record.studyContext.map(item => <article className="growth-inset" key={item.title}><h3>{item.title}</h3><p>{item.text}</p>{item.url && <a href={item.url} target="_blank" rel="noreferrer">Read source ↗</a>}</article>)}</div><Sources sources={record.sources}/></section>;
}

function Notes({ record }) {
  return <>
    <section className="growth-card"><h2>Discussion & open questions</h2>{record.discussion.map(item => <details className="growth-detail" key={item.title}><summary>{item.title}</summary><p>{item.text}</p>{item.url && <a href={item.url} target="_blank" rel="noreferrer">Read source ↗</a>}</details>)}</section>
    <section className="growth-card"><h2>Limits kept on record</h2><ul className="growth-summary">{record.corrections.map(text => <li key={text}>{text}</li>)}</ul></section>
    <section className="growth-card"><h2>Sources</h2><Sources sources={record.sources}/></section>
  </>;
}

const sections = { Overview, Timeline, Measurements, Tests, Predictions, Studies, Notes };
export default function FamilyGrowthSections({ record, tab }) {
  const Section = sections[tab] || Overview;
  return <Section record={record}/>;
}
