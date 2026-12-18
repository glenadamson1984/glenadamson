import { useRef, useState } from 'react';
import SiteHeader from '../src/components/SiteHeader';
import SiteFooter from '../src/components/SiteFooter';

const photos = [
  ["arrival","Laura, Joshua, Sophie and Cookie on the pier at sunset","Come ashore with Laura, Joshua, Sophie and Cookie."],
  ["garden","Glen and Sophie beside the gate of the fenced cottage garden","Catch up with the family in the garden between crossings."],
  ["kitchen","A wax-sealed letter on Grandad’s kitchen table","Unlock the cottage and find the letter Grandad left for you."],
  ["cafe","Maeve with a loaf and a jar of jam on the café counter","Bring Maeve fresh bread and jam for her Sunday customers."],
  ["bakery","Bakers and two delivery vans outside the island bakery","Grow a cottage bread round into a bakery with five staff and two vans."],
  ["beacon","A red ferry passing a buoy at dusk","Steer past the buoys on the evening run to Beacon Island."],
  ["hills","Etta beside her red canvas tent on the mountain trail","Join Etta in the hills to investigate a footprint far too big for a walking boot."],
  ["stones","Hexagonal basalt columns on the coast of Beacon Island","Search the Giant’s Steps for a clue to a mystery that began on the ferry in 1974."],
  ["turnip-night","Erin and Conor with three carved turnip lanterns","Follow Erin’s rhyme to light the lanterns on Turnip Night."],
  ["christmas","The children gathered at the fountain on a snowy Market Street","Meet the schoolchildren in Eastshore to help with the Christmas parcel."],
];
const films = [
  ["storm","A giant on the lough","0:30","Maeve spots a loose rope. Something under the water has hold of the other end."],
  ["reel","Friday at the Copper Hare","0:24","Niamh remembers the tune Grandad used to whistle. Hugh knows why nobody ever heard the last bar."],
];

export default function Loughside() {
  const viewer = useRef(null);
  const [index, setIndex] = useState(0);
  function openImage(i) {
    setIndex(i);
    viewer.current.showModal();
  }
  function step(by) {
    setIndex(i => (i + by + photos.length) % photos.length);
  }
  function playOnly(event) {
    if (event.target.tagName === 'VIDEO') {
      event.currentTarget.querySelectorAll('video').forEach(video => {
        if (video !== event.target) video.pause();
      });
    }
  }
  return <div className="personal-site">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader active="portfolio"/>
    <main id="main">
      <article className="ls-world" onPlay={playOnly}>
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
  <section id="cutscenes" className="ls-films">
    <span className="ls-label">In-game cutscenes · Eastshore, 1992</span>
    <h2>Stories from Eastshore</h2>
    <div className="ls-grid">
      {films.map(([file, title, duration, description]) => (
        <figure key={file}>
          <video controls playsInline preload="none" width="960" height="540"
            poster={`/loughside/${file}.webp`} aria-label={title + ", with written dialogue and music"}
            src={`/loughside/${file}.mp4`}>
            <a href={`/loughside/${file}.mp4`}>Watch {title}</a>
          </video>
          <figcaption><strong>{title} <small>{duration}</small></strong>{description}</figcaption>
        </figure>
      ))}
    </div>
  </section>
  <section><span className="ls-label">Screenshots · Work in progress</span>
    <h2>Life on the lough</h2>
    <p>I’m building Last Stop, Loughside in Godot and GDScript through Modern Software. I wanted the Northern Ireland I know to come through in the islanders’ humour, the bread on the table and the stories people tell about Finn McCool.</p>
    <div className="ls-grid ls-photos">
      {photos.map(([file, alt, caption], i) => (
        <figure key={file}>
          <button type="button" aria-haspopup="dialog" onClick={() => openImage(i)}>
            <img src={`/loughside/${file}.webp`} width="960" height="540" loading="lazy" alt={alt}/>
          </button>
          <figcaption>{caption}</figcaption>
        </figure>
      ))}
    </div>
    <dialog className="ls-viewer" aria-label="Game screenshots" ref={viewer}
      onClick={event => { if (event.target === event.currentTarget) viewer.current.close(); }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
      }}>
      <form method="dialog">
        <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}>←</button>
        <span aria-live="polite">{index + 1} / {photos.length}</span>
        <button type="button" aria-label="Next screenshot" onClick={() => step(1)}>→</button>
        <button type="submit">Close ×</button>
      </form>
      <img src={`/loughside/${photos[index][0]}.webp`} alt={photos[index][1]}/>
    </dialog>
  </section>
  <p className="ls-end">Developed by <a href="https://www.modern-software.co.uk/last-stop-loughside">Modern Software</a> in Northern Ireland. We’re aiming for a 2027 release. The exact date and price will follow.</p>
</article>
      <SiteFooter/>
    </main>
  </div>;
}
