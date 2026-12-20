import Link from 'next/link';

const categories = [
  { title: 'Stay', description: 'Hotels, lodges, apartments and guest houses', icon: '⌂', href: '/stay' },
  { title: 'Move', description: 'Airport transfers, local rides and intercity travel', icon: '↗', href: '/move' },
  { title: 'Eat', description: 'Restaurants, local food and group dining', icon: '✳', href: '/eat' },
  { title: 'Experience', description: 'Tours, culture, nightlife and supporter activities', icon: '☆', href: '/experience' },
  { title: 'Shop', description: 'Fashion, gifts, electronics, groceries and local stores', icon: '◇', href: '/shop' },
];

export default function HomePage() {
  return (
    <main>
      <header className="topbar">
        <Link className="brand" href="/">FANLINK<span>AFRICA</span></Link>
        <nav aria-label="Main navigation">
          <Link href="/discover">Discover</Link>
          <Link href="/business/register">List your business</Link>
          <Link className="nav-signin" href="/login">Sign in</Link>
          <Link className="nav-cta" href="/register">Supporter sign up</Link>
        </nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">THE SUPPORTER EXPERIENCE, CONNECTED</p>
          <h1>Your match.<br /><em>Your city.</em><br />Your experience.</h1>
          <p className="intro">Find trusted places to stay, move, eat, shop and explore — all in one place. Starting in Uganda. Built for East Africa.</p>
          <div className="hero-actions">
            <Link className="primary-button" href="/discover">Explore experiences <span>→</span></Link>
            <Link className="text-link" href="/business/register">List your business</Link>
          </div>
          <div className="trust-line"><span className="pulse" /> A new way to experience East Africa</div>
        </div>
        <div className="hero-art" aria-label="Abstract illustration representing a stadium and destination experience">
          <div className="sun" />
          <div className="stadium"><div className="stadium-inner" /><div className="pitch" /></div>
          <div className="art-tag tag-one">UGANDA · EAST AFRICA</div>
          <div className="art-tag tag-two">DISCOVER MORE</div>
        </div>
      </section>
      <section className="categories" id="discover">
        <div className="section-heading">
          <div><p className="eyebrow">MAKE THE MOST OF EVERY MOMENT</p><h2>Everything around<br />the beautiful game.</h2></div>
          <p>More than a ticket. A complete destination experience, connected to the people who know it best.</p>
        </div>
        <div className="category-grid">
          {categories.map((item) => (
            <Link className="category-card" key={item.title} href={item.href}>
              <div className="category-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="card-arrow">↗</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="business-banner" id="business">
        <div><p className="eyebrow">GROW WITH THE REGION</p><h2>Put your business<br />on the map.</h2><p>Reach supporters and travellers looking for their next great experience.</p></div>
        <Link className="light-button" href="/business/register">Apply to become a partner <span>→</span></Link>
      </section>
      <footer id="join"><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><p>Made for the moments beyond the match.</p><small>© {new Date().getFullYear()} FANLINK AFRICA. Independent marketplace; not an official tournament or confederation product.</small></footer>
    </main>
  );
}
