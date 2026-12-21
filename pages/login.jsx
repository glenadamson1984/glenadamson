import Head from 'next/head';
import {useState} from 'react';
import SiteHeader from '../src/components/SiteHeader';
import SiteFooter from '../src/components/SiteFooter';

export function getServerSideProps({req, res, query}) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const growth = req.headers.host?.split(':')[0].toLowerCase() === 'growth.glenadamson.co.uk';
  const destinations = ['/admin','/football','/running-dashboard','/growth','/coaching-journal'];
  const next = growth ? '/' : destinations.includes(query.next) ? query.next : '/admin';
  return {props:{growth, next}};
}

export default function Login({growth, next}) {
  const [pin,setPin]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('');
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r=await fetch('/api/master-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin})});
      if(r.ok) { window.location.assign(next); return; }
      setError((await r.json()).error);
    } catch { setError('Could not connect. Please try again.'); }
    setBusy(false);
  }
  return <div className="personal-site">
    <Head>
      <title>{growth ? 'Growth | Private sign-in' : 'Master login | Glen Adamson'}</title>
      <meta name="robots" content="noindex,nofollow,noarchive" key="robots"/>
      <meta name="referrer" content="no-referrer"/>
    </Head>
    {!growth && <SiteHeader/>}
    <main>
      <section className="portfolio-heading">
        <span className="personal-kicker">{growth ? 'PRIVATE WORKSPACE · 1 OF 2' : 'PRIVATE AREA'}</span>
        <h1>{growth ? 'Growth' : 'Just for me'}<span>.</span></h1>
        <p>{growth ? 'Enter your master PIN, then your Growth password.' : 'Unlock the personal sections of this site.'}</p>
      </section>
      <section className="football-card football-login">
        <form onSubmit={login}>
          <label htmlFor="master-pin">Master PIN</label>
          <input id="master-pin" value={pin} onChange={e=>setPin(e.target.value)} type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="current-password" required/>
          <button className="primary" disabled={busy}>{busy?'Checking…':growth?'Continue →':'Unlock private area →'}</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {!growth && <p style={{marginTop:20}}><a href="/">← Back to the public site</a></p>}
      </section>
    </main>
    {!growth && <SiteFooter/>}
  </div>;
}
