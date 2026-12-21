export default function FootballHeader({actions}) {
  return (
    <header className="site-header personal-header">
      <a href="/football" className="brand">
        <span className="personal-monogram" aria-hidden="true">TR<span/></span>
        <span>TANDRAGEE<span className="brand-light"> / ROVERS</span></span>
      </a>
      <div className="personal-header-right">{actions}</div>
    </header>
  );
}
