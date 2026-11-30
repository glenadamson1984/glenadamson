import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import SiteHeader from '../src/components/SiteHeader';
import SiteFooter from '../src/components/SiteFooter';
import { heightLabel, midpoint } from '../src/lib/growth.mjs';

const GrowthCharts = dynamic(() => import('../src/components/GrowthCharts'), { ssr: false, loading: () => <p className="growth-note" role="status">Loading charts…</p> });
const tabs = ['Overview', 'Timeline', 'Measurements', 'Tests', 'Predictions', 'Studies', 'Notes'];

export async function getServerSideProps(context) {
  const { requireAdmin } = await import('../src/server/private-access.mjs');
  const { privateHeaders, growthConfigured, validGrowthSession, growthCookie, growthMaxAge } = await import('../src/server/growth-auth.mjs');
  const denied = requireAdmin(context, '/growth');
  privateHeaders(context.res);
  if (denied) return denied;
  if (!validGrowthSession(context.req.cookies?.[growthCookie])) return { props: { isMaster: true, configured: growthConfigured(), record: null } };
  try {
    const { readGrowthRecord } = await import('../src/server/growth-record.mjs');
    const expires = Number(context.req.cookies[growthCookie].split('.')[0]);
    return { props: { isMaster: true, configured: true, record: readGrowthRecord(context.req), expires, sessionMinutes: growthMaxAge / 60 } };
  } catch {
    return { props: { isMaster: true, configured: true, record: null, unavailable: true } };
  }
}

function Unlock({ configured, unavailable }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/growth-session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (!response.ok) throw new Error((await response.json()).error || 'Could not unlock.');
      window.location.replace('/growth');
    } catch (e) { setError(e.message); setBusy(false); }
  }
  return <section className="growth-unlock growth-card">
    <span className="growth-eyebrow">PRIVATE HEALTH RECORD</span><h1>Growth<span>.</span></h1>
    <p>A separate password protects this record. Your admin PIN alone does not unlock it.</p>
    {!configured ? <p role="status">Private access is not configured yet. No health records have been loaded.</p> : unavailable ? <p role="alert">The private record is currently unavailable. Please try again later.</p> : <form onSubmit={submit}>
      <label htmlFor="growth-password">Growth password</label>
      <input id="growth-password" type="password" autoComplete="current-password" required minLength={12} maxLength={256} value={password} onChange={e => setPassword(e.target.value)} />
      <button className="growth-primary" disabled={busy}>{busy ? 'Unlocking…' : 'Unlock Growth →'}</button>
      {error && <p role="alert">{error}</p>}
    </form>}
    <Link href="/admin">← Admin workspace</Link>
  </section>;
}
function Note({ children }) { return <p className="growth-note">{children}</p>; }
function Badge({ children }) { return <span className="growth-badge">{children}</span>; }
function Table({ children, label }) { return <div className="growth-scroll" tabIndex={0} role="region" aria-label={label}><table className="growth-table">{children}</table></div>; }

function ParentHeightSensitivity({ record }) {
  const comparison = record.parentHeightSensitivity;
  if (!comparison) return null;
  return <section className="growth-card"><h2>Parental-height sensitivity</h2><Note>{comparison.note}</Note><Table label="Parental-height scenarios"><thead><tr><th scope="col">Mother’s height input</th><th scope="col">Boys’ family midpoint</th><th scope="col">Girls’ family midpoint</th></tr></thead><tbody>{comparison.rows.map(row => <tr key={row.motherHeight}><th scope="row">{row.label}</th><td>{heightLabel(row.boyMidpoint)}</td><td>{heightLabel(row.girlMidpoint)}</td></tr>)}</tbody></Table><Note>Only the family reference changes here. The BP calculations use the child’s height and bone age.</Note><a href={comparison.url} target="_blank" rel="noreferrer">Research on scoliosis and height loss ↗</a></section>;
}

function Overview({ record }) {
  return <>
    <section className="growth-card"><div className="growth-section-title"><div><span className="growth-eyebrow">THE CURRENT PICTURE</span><h2>What we know today</h2></div><Badge>Updated {record.updated}</Badge></div>
      <ul className="growth-summary">{record.summary.map(text => <li key={text}>{text}</li>)}</ul><Note>{record.provenance}</Note>
    </section>
    <div className="growth-two">
      <section className="growth-card"><span className="growth-eyebrow">TREATMENT</span><h2>Dates, with context</h2><dl className="growth-facts"><dt>Medicine</dt><dd>{record.treatment.medicine}</dd><dt>First injection</dt><dd>{record.treatment.first}</dd><dt>Last administered</dt><dd>{record.treatment.last}</dd><dt>Next appointment</dt><dd>{record.treatment.next}</dd><dt>Total doses</dt><dd>{record.treatment.count}</dd></dl><Note>{record.treatment.note}</Note></section>
      <section className="growth-card"><span className="growth-eyebrow">BEFORE THE NEXT DECISION</span><h2>Questions to resolve</h2><ol className="growth-summary">{record.questions.map(text => <li key={text}>{text}</li>)}</ol></section>
    </div>
    <section className="growth-card"><h2>Puberty timing scenarios</h2><Note>These are discussion scenarios, not instructions to stop or continue treatment.</Note><div className="growth-two">{record.treatment.scenarios.map(s => <article className="growth-inset" key={s.label}><Badge>{s.label}</Badge><h3>Last dose: {s.last}</h3><p>{s.coverage}</p><Note>{s.restart}</Note></article>)}</div></section>
  </>;
}
function Timeline({ record }) {
  return <section className="growth-card"><h2>The story so far</h2><Note>Approximate dates are preserved as approximate. A scheduled dose is not an administered dose.</Note><ol className="growth-timeline">{record.timeline.map(item => <li key={item.title}><div className="growth-date">{item.date}</div><div><Badge>{item.status}</Badge><h3>{item.title}</h3><p>{item.text}</p></div></li>)}</ol></section>;
}
function Measurements({ record }) {
  return <><section className="growth-card"><h2>Measurements & bone age</h2><Note>There is only one exact dated home height in this record. Reconstructed heights do not establish a measured growth rate.</Note><GrowthCharts record={record} mode="history"/><Table label="Measurement history"><thead><tr>{['Date / age', 'Height', 'Bone age', 'Evidence', 'Context'].map(x => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{record.measurements.map(row => <tr key={row.date}><th scope="row">{row.date}<small>{row.age}</small></th><td>{heightLabel(row.height)}</td><td>{row.bone}</td><td><Badge>{row.kind}</Badge></td><td>{row.note}</td></tr>)}</tbody></Table></section>
    <section className="growth-card"><h2>Family context</h2><Note>The parents’ measured heights determine the family midpoint. Extended-family heights provide context, not a replacement prediction formula.</Note><Table label="Family heights"><thead><tr><th scope="col">Family member</th><th scope="col">Height / context</th><th scope="col">Source and limits</th></tr></thead><tbody>{record.family.map(row => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody></Table><p className="growth-formula">({record.person.father.height} + {record.person.mother.height} + 13) ÷ 2 = {midpoint(record.person.father.height, record.person.mother.height)} cm · family range {heightLabel(midpoint(record.person.father.height, record.person.mother.height) - 8.5)} to {heightLabel(midpoint(record.person.father.height, record.person.mother.height) + 8.5)}</p></section><ParentHeightSensitivity record={record}/></>;
}
function Tests({ record }) {
  return <section className="growth-card"><span className="growth-eyebrow">ORIGINAL ASSESSMENT</span><h2>Tests & examinations</h2><Note>Units, dates and assay-specific reference intervals matter. Unconfirmed details stay unconfirmed; the dashboard does not diagnose CPP or adrenal conditions.</Note><Table label="Laboratory and examination results"><thead><tr>{['Test', 'Date / timing', 'Result', 'Unit', 'Context'].map(x => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{record.tests.map((row, i) => <tr key={`${row.test}-${i}`}><th scope="row">{row.test}</th><td>{row.date}<small>{row.time}</small></td><td className="growth-result">{row.result}</td><td>{row.unit}</td><td>{row.note}</td></tr>)}</tbody></Table></section>;
}
function Predictions({ record }) {
  return <><section className="growth-card"><span className="growth-eyebrow">COMPARISONS, NOT CERTAINTIES</span><h2>Adult-height estimates</h2><p>Different methods answer different questions. The spread between them is not a confidence interval; several rows reuse the same calculation.</p><GrowthCharts record={record} mode="predictions"/></section>
    <section className="growth-card"><h2>How each number was obtained</h2><Table label="Prediction methods and assumptions"><thead><tr>{['Method', 'Result', 'Calculation', 'Interpretation'].map(x => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{record.methods.map(method => <tr key={method.id}><th scope="row">{method.label}<small>{method.kind}</small></th><td className="growth-result">{heightLabel(method.value)}</td><td><code>{method.formula}</code></td><td>{method.description}</td></tr>)}</tbody></Table></section></>;
}
function Studies({ record }) {
  return <><section className="growth-card"><h2>The boys’ studies we discussed</h2><Note>Observational cohort comparisons, with different starting ages, diagnoses and treatment durations. Exceeding a prediction does not measure the treatment’s causal benefit.</Note><Table label="Research cohort comparisons"><thead><tr>{['Study', 'Boys', 'Parental midpoint', 'Adult height', 'Mean difference', 'Applied to family midpoint'].map(x => <th scope="col" key={x}>{x}</th>)}</tr></thead><tbody>{record.studies.map(s => <tr key={s.name}><th scope="row"><a href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a></th><td>{s.n}</td><td>{heightLabel(s.target)}</td><td>{heightLabel(s.adult)}</td><td>{s.offset_cm > 0 ? '+' : ''}{s.offset_cm.toFixed(2)} cm</td><td>{heightLabel(s.joshua_comparison_cm)}</td></tr>)}</tbody></Table><div className="growth-two">{record.studies.map(s => <article className="growth-inset" key={s.name}><h3>{s.name}</h3><p>{s.caveat}</p></article>)}</div><ul className="growth-summary">{record.studyNotes.map(text => <li key={text}>{text}</li>)}</ul></section></>;
}
function Notes({ record }) {
  return <><section className="growth-card"><h2>Discussion & open questions</h2><Note>These notes preserve context. They do not replace the endocrinologist’s assessment or constitute a treatment plan.</Note>{record.discussion.map(item => <details className="growth-detail" key={item.title}><summary>{item.title}</summary><p>{item.text}</p>{item.url && <a href={item.url} target="_blank" rel="noreferrer">Read source ↗</a>}</details>)}</section>
    <section className="growth-card"><h2>Corrections kept on record</h2><ul className="growth-summary">{record.corrections.map(text => <li key={text}>{text}</li>)}</ul></section>
    <section className="growth-card"><h2>Sources</h2><ul className="growth-sources">{record.sources.map(source => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul></section></>;
}

function SiblingEstimates({ record }) {
  const sibling = record.sibling;
  if (!sibling) return <section className="growth-card"><p>No additional family measurements have been recorded.</p></section>;
  const result = method => method.range ? `${heightLabel(method.range[0])} to ${heightLabel(method.range[1])}` : heightLabel(method.value);
  return <>
    <section className="growth-card"><span className="growth-eyebrow">FAMILY GROWTH CONTEXT</span><h2>{sibling.name} · measurements & estimates</h2><Note>{sibling.note}</Note>
      <div className="growth-two"><article className="growth-inset"><h3>Current measurement</h3><dl className="growth-facts"><dt>Born</dt><dd>{sibling.birthLabel}</dd><dt>Measured</dt><dd>{sibling.heightDateLabel}</dd><dt>Age at measurement</dt><dd>{sibling.ageLabel}</dd><dt>Height</dt><dd>{heightLabel(sibling.latestHeight)}</dd></dl></article>
      <article className="growth-inset"><h3>Bone age & development</h3><p>{sibling.boneAgeHistory}</p><p>{sibling.pubertyStatus}</p><Badge>Current bone age unknown</Badge></article></div>
      <p className="growth-callout">{sibling.assumption}</p>
    </section>
    <section className="growth-card growth-sibling-estimates"><h2>Adult-height comparisons</h2><Table label="Family member height estimates"><thead><tr>{['Method', 'Result', 'Calculation', 'Interpretation'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{sibling.methods.map(method => <tr key={method.id}><th scope="row">{method.label}<small>{method.kind}</small></th><td className="growth-result">{result(method)}</td><td><code>{method.formula}</code></td><td>{method.description}</td></tr>)}</tbody></Table></section>
    <section className="growth-card"><h2>If current bone age is different</h2><Note>{sibling.sensitivityNote}</Note><Table label="Family member bone-age sensitivity"><thead><tr><th scope="col">Assumed bone age</th><th scope="col">BP average</th><th scope="col">BP advanced</th></tr></thead><tbody>{sibling.sensitivity.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{heightLabel(row.average)}</td><td>{heightLabel(row.advanced)}</td></tr>)}</tbody></Table><Note>{sibling.conclusion}</Note><ul className="growth-sources">{sibling.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul></section>
    <ParentHeightSensitivity record={record}/>
  </>;
}

export default function Growth({ record, configured, unavailable, expires }) {
  const [tab, setTab] = useState('Overview');
  const [notice, setNotice] = useState('');
  // Expire the visible record as well as its server-side cookie. Do not retain
  // medical records in localStorage, sessionStorage or browser history state.
  const [loadedRecord, setLoadedRecord] = useState(record);
  const [locked, setLocked] = useState(false);
  async function lock() {
    setLoadedRecord(null); setLocked(true);
    try {
      const response = await fetch('/api/growth-session', { method: 'DELETE' });
      if (response.ok || response.status === 401) window.location.replace('/growth');
      else setNotice('The record is hidden. Close this tab; the server session could not be cleared.');
    } catch { setNotice('The record is hidden. Close this tab; the server session could not be cleared.'); }
  }
  const content = loadedRecord && !locked ? loadedRecord : null;
  const panels = { Overview, Timeline, Measurements, Tests, Predictions, Studies, Notes, Sibling: SiblingEstimates };
  const Panel = panels[tab];
  const viewTabs = tabs.map(name => ({ id: name, label: name }));
  if (content?.sibling) viewTabs.push({ id: 'Sibling', label: content.sibling.name });
  const isSibling = tab === 'Sibling' && content?.sibling;
  const displayName = isSibling ? content.sibling.name : content?.person.name;
  const displaySummary = isSibling ? content.sibling.summary : content?.summary;
  return <div className="personal-site growth-site">
    <Head><title>Growth | Private workspace</title><meta name="robots" content="noindex,nofollow,noarchive" key="robots"/><meta name="referrer" content="no-referrer"/></Head>
    <SiteHeader active="growth"/>
    <main className="growth-main">
      {!content ? <Unlock configured={configured} unavailable={unavailable}/> : <>
        <SessionExpiry expires={expires} onExpire={() => { setLoadedRecord(null); setLocked(true); window.location.replace('/growth'); }}/>
        <header className="growth-heading"><div><span className="growth-eyebrow">PRIVATE WORKSPACE / FAMILY HEALTH</span><h1>{displayName}<span> · Growth</span></h1><p>Measurements, history and estimates in one place.</p></div><div className="growth-actions"><a href="/api/growth-record" download>Download record</a><button onClick={async () => { try { await navigator.clipboard.writeText(displaySummary.join('\n\n')); setNotice('Summary copied.'); } catch { setNotice('Copy unavailable. Use Download record.'); } }}>Copy summary</button><button onClick={lock}>Lock Growth</button></div></header>
        {notice && <p role="status" className="growth-note">{notice}</p>}
        {!isSibling && <div className="growth-metrics"><article><span>Latest height</span><strong>{content.person.latestHeight}<small> cm</small></strong><p>{heightLabel(content.person.latestHeight).split(' · ')[1]} · {content.person.heightDate}</p><Badge>Home measurement</Badge></article><article><span>Bone age</span><strong className="growth-bone-value">{content.person.boneAge}</strong><p>{content.person.boneAgeDate}</p><Badge>Reported scan</Badge></article><article><span>Consultant’s estimate</span><strong>{content.methods.find(m => m.id === 'consultant')?.value}<small> cm</small></strong><p>{heightLabel(content.methods.find(m => m.id === 'consultant')?.value).split(' · ')[1]}</p><Badge>Letter · method unspecified</Badge></article><article><span>Family midpoint</span><strong>{midpoint(content.person.father.height, content.person.mother.height)}<small> cm</small></strong><p>{heightLabel(midpoint(content.person.father.height, content.person.mother.height)).split(' · ')[1]}</p><Badge>Family context</Badge></article></div>}
        <nav className="growth-tabs" aria-label="Growth sections">{viewTabs.map(item => <button key={item.id} aria-current={item.id === tab ? 'page' : undefined} onClick={() => setTab(item.id)}>{item.label}</button>)}</nav>
        <div aria-live="polite"><Panel record={content}/></div>
        <p className="growth-footnote">Private family record · Last consolidated {content.updated} · Measurements, recollections and assumptions are labelled. No treatment decision is made by this dashboard.</p>
      </>}
    </main><SiteFooter/>
  </div>;
}

// Kept separate so its interval is mounted only while an unlocked record exists.
function SessionExpiry({ expires, onExpire }) {
  const callback = useRef(onExpire);
  useEffect(() => { callback.current = onExpire; }, [onExpire]);
  useEffect(() => {
    const check = () => { if (Date.now() >= expires) callback.current(); };
    const timer = setTimeout(check, Math.max(0, expires - Date.now()));
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    return () => { clearTimeout(timer); window.removeEventListener('pageshow', check); document.removeEventListener('visibilitychange', check); };
  }, [expires]);
  return null;
}
