import Link from 'next/link';

export default function LoughsideFeature() {
  return (<Link className="ls-ad" href="/last-stop-loughside">
  <img src="/loughside/shore.webp" width="960" height="540" loading="lazy" alt="A wooden ferry moored outside a cottage on the lough"/>
  <div><span className="ls-label">My game · Coming 2027</span>
    <h2>Last Stop, Loughside</h2><p>I’m making a game about coming home to Northern Ireland in 1992. There’s an old ferry, a cottage bakery and a promise to keep.</p>
    <strong>Watch the opening and see screenshots →</strong>
  </div>
</Link>);
}
