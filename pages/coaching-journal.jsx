import Head from 'next/head';
import Link from 'next/link';
import SiteHeader from '../src/components/SiteHeader';
import SiteFooter from '../src/components/SiteFooter';
export async function getServerSideProps(context){
 const {requireAdmin}=await import('../src/server/private-access.mjs');
 const denied=requireAdmin(context,'/coaching-journal');if(denied)return denied;
 try{
  const {coachingCatalog}=await import('../src/server/coaching-archive.mjs');
  const catalog=await coachingCatalog();
  return {props:{catalog,today:new Date().toISOString().slice(0,10)}};
 }catch{return {props:{catalog:null,today:new Date().toISOString().slice(0,10)}};}
}
const date=value=>new Date(`${value}T12:00:00Z`).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/London'});
export default function CoachingJournal({catalog,today}){
 const certificates=catalog?.certificates||[];
 return <div className="personal-site coaching-journal"><Head><title>My coaching journey | Glen Adamson</title><meta name="robots" content="noindex,nofollow"/></Head><SiteHeader active="coaching"/><main className="coaching-wrap"><section className="portfolio-heading"><span className="personal-kicker">PRIVATE COACHING JOURNAL</span><h1>Small steps.<br/>A stronger coach<span>.</span></h1><p>My qualifications, achievements and the moments that shape my coaching.</p><div className="project-links"><a href="https://football.glenadamson.co.uk/">Football statistics ↗</a><Link href="/admin">Admin workspace</Link><a href="https://footballcoach-cyan.vercel.app/" target="_blank" rel="noreferrer">The Football Coach ↗</a></div></section>
 <section className="coaching-role"><span className="personal-kicker">ON THE TOUCHLINE</span><h2>Tandragee Rovers · 2016 age group</h2><p>Coaching Under 11 football. Building confidence, developing skills and learning together, week by week.</p></section>
 {!catalog?<section className="football-card"><h2>Certificate archive</h2><p role="status">The private archive is temporarily unavailable. Please refresh or try again shortly.</p></section>:<>
 <section className="coaching-summary" aria-label="Coaching achievements"><div><strong>{certificates.length}</strong><span>Certificates archived</span></div><div><strong>{certificates.filter(c=>c.category==='Coaching award').length}</strong><span>Coaching award</span></div><div><strong>{certificates.filter(c=>c.category==='Safeguarding').length}</strong><span>Safeguarding courses</span></div></section>
 <section className="coaching-history"><span className="personal-kicker">THE JOURNEY SO FAR</span><h2>Coaching timeline</h2><p>Completion dates come from the original certificates.</p><ol className="coaching-timeline">{[...certificates].sort((a,b)=>b.date.localeCompare(a.date)).map(c=><li key={c.id}><time dateTime={c.date}>{date(c.date)}</time><article className="football-card"><span className="personal-kicker">{c.category}</span><h3>{c.title}</h3><p>{c.description}</p><dl><div><dt>Awarding body</dt><dd>Irish Football Association</dd></div><div><dt>Completed</dt><dd>{date(c.date)}</dd></div><div><dt>Expiry</dt><dd>{c.expires?`${date(c.expires)}${c.expires<today?' · Expired':''}`:'No expiry stated'}</dd></div></dl><p className="coaching-expiry-note">{c.expiryNote}</p><div className="project-links"><a href={`/api/coaching-certificate?id=${c.id}`} target="_blank" rel="noreferrer">View certificate ↗</a><a href={`/api/coaching-certificate?id=${c.id}&download=1`}>Download original PDF</a></div><small>Original PDF · {Math.round(c.bytes/1024)} KB · Private archive</small></article></li>)}</ol></section>
 <section className="football-card coaching-archive-note"><h2>My certificate archive</h2><p>The original PDFs are stored privately, separately from the public website code. Only your admin login can open or download them. The shared Football PIN does not grant access.</p><p>Keep a downloaded copy as an additional backup. New courses and milestones can be added to this timeline as you complete them.</p></section></>}
 </main><SiteFooter/></div>;
}
