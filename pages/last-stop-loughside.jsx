import { useRef } from 'react';
import SiteHeader from '../src/components/SiteHeader';
import SiteFooter from '../src/components/SiteFooter';

export default function Loughside() {
  const viewer = useRef(null);
  function openImage(event) {
    const thumbnail = event.currentTarget.querySelector('img');
    const preview = viewer.current.querySelector('img');
    preview.src = thumbnail.src;
    preview.alt = thumbnail.alt;
    viewer.current.showModal();
  }

  return <div className="personal-site">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader active="portfolio"/>
    <main id="main">
      <article className="ls-world">
  <header className="ls-hero"><div>
    <span className="ls-label">Modern Software · Coming 2027</span>
    <h1>Last Stop,<br/>Loughside</h1>
    <p>Come home to Northern Ireland in 1992. Take the helm of Grandad’s ferry, bake for your neighbours and follow the clues he left around the lough.</p>
    <a className="ls-button" href="#first-crossing">▶ Watch the opening <span>0:33</span></a>
  </div></header>
  <div className="ls-platforms"><span>Single-player island life sim</span><span>Planned for Windows PC via Steam</span><span>Steam Deck support in development</span></div>
  <section className="ls-story" id="first-crossing">
    <div><span className="ls-label">Summer 1974 · The first crossing</span>
      <h2>A promise to Grandad</h2>
      <p>You’re eight years old, standing on the deck beside Grandad. He asks you to promise you’ll always come back. Eighteen years later, you’re here to sell his boat.</p>
      <p>Then Maeve asks for one last favour. Her café is out of flour, and there’s no bridge across the lough.</p>
    </div>
    <video controls playsInline preload="none" width="960" height="540" poster="/loughside/memory.webp" aria-label="Grandad’s Promise, opening scene with written dialogue and music" src="/loughside/grandads-promise.mp4"><a href="/loughside/grandads-promise.mp4">Watch the opening scene</a></video>
  </section>
  <section><span className="ls-label">Screenshots · Work in progress</span>
    <h2>Life on the lough</h2>
    <p>I’m building Last Stop, Loughside in Godot and GDScript through Modern Software. I wanted the Northern Ireland I know to come through in the islanders’ humour, the bread on the table and the stories people tell about Finn McCool.</p>
    <div className="ls-grid"><figure><button type="button" aria-haspopup="dialog" onClick={openImage}><img src="/loughside/kitchen.webp" width="960" height="540" loading="lazy" alt="A wax-sealed letter on Grandad’s kitchen table"/></button><figcaption>Unlock the cottage and find the letter Grandad left for you.</figcaption></figure>
<figure><button type="button" aria-haspopup="dialog" onClick={openImage}><img src="/loughside/bakery.webp" width="960" height="540" loading="lazy" alt="Bakers and two delivery vans outside the island bakery"/></button><figcaption>Grow a cottage bread round into a bakery with five staff and two vans.</figcaption></figure>
<figure><button type="button" aria-haspopup="dialog" onClick={openImage}><img src="/loughside/hills.webp" width="960" height="540" loading="lazy" alt="Etta beside her red canvas tent on the mountain trail"/></button><figcaption>Join Etta in the hills to investigate a footprint far too big for a walking boot.</figcaption></figure>
<figure><button type="button" aria-haspopup="dialog" onClick={openImage}><img src="/loughside/stones.webp" width="960" height="540" loading="lazy" alt="Hexagonal basalt columns on the coast of Beacon Island"/></button><figcaption>Search the Giant’s Steps for a clue to a mystery that began on the ferry in 1974.</figcaption></figure></div>
    <dialog className="ls-viewer" aria-label="Game screenshot" ref={viewer} onClick={event => { if (event.target === event.currentTarget) viewer.current.close(); }}>
      <form method="dialog"><button type="submit">Close ×</button></form>
      <img alt="" />
    </dialog>
  </section>
  <p className="ls-end">Developed by <a href="https://www.modern-software.co.uk/last-stop-loughside">Modern Software</a> in Northern Ireland. We’re aiming for a 2027 release. The exact date and price will follow.</p>
</article>
      <SiteFooter/>
    </main>
  </div>;
}
