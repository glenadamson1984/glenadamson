import Head from 'next/head';
import {useState} from 'react';
import SiteHeader from '../src/components/SiteHeader';
import SiteFooter from '../src/components/SiteFooter';

export default function FootballLogin(){
 const [pin,setPin]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function login(event){
  event.preventDefault();setBusy(true);setError('');
  try{
   const response=await fetch('/api/football-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin})});
   if(response.ok){window.location.assign('/football');return;}
   setError((await response.json()).error||'Could not unlock football.');
  }catch{setError('Could not connect. Please try again.');}
  setBusy(false);
 }
 return <div className="personal-site"><Head><title>Football login | Glen Adamson</title><meta name="robots" content="noindex,nofollow"/></Head><SiteHeader active="football"/><main><section className="portfolio-heading"><span className="personal-kicker">2016 UNDER 11 · SSG</span><h1>Football<span>.</span></h1><p>League tables, fixtures and progress across the four ability groups.</p></section><section className="football-card football-login"><form onSubmit={login}><label htmlFor="football-pin">Football PIN</label><input id="football-pin" value={pin} onChange={event=>setPin(event.target.value)} type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="current-password" required/><button className="primary" disabled={busy}>{busy?'Checking…':'Unlock football →'}</button></form>{error&&<p role="alert">{error}</p>}<p style={{marginTop:20}}>This PIN unlocks football only.</p></section><SiteFooter/></main></div>;
}
