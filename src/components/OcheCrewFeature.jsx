import Link from 'next/link';

export default function OcheCrewFeature({ full = false }) {
  return (
<article className="oc-feature" id="ochecrew">
  <div className="oc-lead">
    <div className="oc-copy">
      <small>My online darts project · Free pre-season · 18+</small>
      <h2>Oche<span>Crew</span></h2>
      <p>When I played online darts, finding a time to play took more messages than I’d expected. I built OcheCrew to show players across Ireland when they’re both free.</p>
      {full && <p>I wanted someone in Portadown to be able to join even if they were the first player in Armagh. In the Introduction League, you can play a welcome leg with an admin and, once approved, get paired with someone from any of the 32 counties.</p>}
      {full && <p>I kept the chat, booking and score together for each fixture. If you suggest a new time, the original booking stands until your opponent agrees. Once you both confirm the result, it goes into your weekly record.</p>}
      <p>I’m inviting players to join the free pilot. The first 30 eligible players get <a href="https://ochecrew.ie/membership.html">six months of Pro ↗</a>. Waiting for your first opponent won’t use up that time.</p>
      <div className="oc-actions">
        <a href="https://ochecrew.ie/">Visit OcheCrew ↗</a>
        {full ? <a href="https://ochecrew.ie/darts-practice.html">Try the county challenge ↗</a> : <Link href="/portfolio#ochecrew">View screenshots →</Link>}
      </div>
    </div>
    <a className="oc-shot" href="/ochecrew-league.jpg" aria-label="View full screenshot of the OcheCrew homepage"><img src="/ochecrew-league.jpg" width="1200" height="700" loading="lazy" alt="OcheCrew homepage with sample league fixtures and registration for all 32 counties"/></a>
  </div>
  {full && <div className="oc-gallery">
    <h3>Inside OcheCrew</h3>
    <div className="oc-grid">
      <a className="oc-shot" href="/ochecrew-armagh.jpg" aria-label="View full screenshot of Choose a county"><img src="/ochecrew-armagh.jpg" width="1090" height="850" loading="lazy" alt="The Armagh county page with a two-dart finish illustrated on a dartboard"/><span>Choose a county ↗</span><p>Each county has its own sign-up link and a checkout challenge. Armagh starts on 42.</p></a>
      <a className="oc-shot" href="/ochecrew-scorer.jpg" aria-label="View full screenshot of Score a leg"><img src="/ochecrew-scorer.jpg" width="800" height="770" loading="lazy" alt="A practice leg of 501 with example scores and a suggested checkout for 161"/><span>Score a leg ↗</span><p>Play solo or share a phone. The scorer tracks busts and suggests a finish.</p></a>
      <a className="oc-shot" href="/ochecrew-practice.jpg" aria-label="View full screenshot of Practise all 32 finishes"><img src="/ochecrew-practice.jpg" width="800" height="770" loading="lazy" alt="Practice scorecard showing the first Irish counties and their two-dart finishes"/><span>Practise all 32 finishes ↗</span><p>Tick off each county in your browser or print the scorecard for your board.</p></a>
    </div>
  </div>}
</article>
  );
}
