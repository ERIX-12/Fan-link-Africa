import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

const categories = [
  { title: 'Stay', description: 'Hotels, lodges, apartments and guest houses', icon: '⌂' },
  { title: 'Move', description: 'Airport transfers, local rides and intercity travel', icon: '↗' },
  { title: 'Eat', description: 'Restaurants, local food and group dining', icon: '✳' },
  { title: 'Experience', description: 'Tours, culture, nightlife and supporter activities', icon: '☆' },
];

const spaces = [
  { title: 'Supporter account', description: 'Create an account, manage your profile, view bookings and save experiences.', href: '/register', action: 'Create supporter account' },
  { title: 'Discover marketplace', description: 'Search accommodation, transport, dining and experiences across our launch cities.', href: '/discover', action: 'Explore listings' },
  { title: 'Business workspace', description: 'Apply to join, manage your business profile, listings and availability after approval.', href: '/business', action: 'Explore business tools' },
  { title: 'Corporate partnerships', description: 'Learn about regional brand partnerships and campaign opportunities.', href: '/partners', action: 'Explore partnerships' },
  { title: 'Help centre', description: 'Understand how the marketplace works and what services are currently available.', href: '/help', action: 'Get help' },
];

export default function HomePage() {
  return (
    <main>
      <SiteHeader />
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">THE SUPPORTER EXPERIENCE, CONNECTED</p>
          <h1>Your match.<br /><em>Your city.</em><br />Your experience.</h1>
          <p className="intro">Find trusted places to stay, move, eat and explore — all in one place. Starting in Uganda. Built for East Africa.</p>
          <div className="hero-actions">
            <Link className="primary-button" href="/discover">Explore experiences <span>→</span></Link>
            <Link className="text-link" href="/business">List your business</Link>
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
            <article className="category-card" key={item.title}>
              <div className="category-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="card-arrow">↗</span>
            </article>
          ))}
        </div>
        <div className="hero-actions"><Link className="primary-button" href="/discover">Browse the marketplace →</Link></div>
      </section>
      <section className="categories" id="application">
        <div className="section-heading">
          <div><p className="eyebrow">ONE PLATFORM, CONNECTED WORKSPACES</p><h2>Explore the<br />FANLINK platform.</h2></div>
          <p>Choose the workspace that matches what you want to do. Sign-in and permissions protect private account and operations areas.</p>
        </div>
        <div className="category-grid">
          {spaces.map((space) => (
            <article className="category-card" key={space.href}>
              <h3>{space.title}</h3>
              <p>{space.description}</p>
              <Link className="text-link" href={space.href}>{space.action} ↗</Link>
            </article>
          ))}
        </div>
      </section>
      <section className="business-banner" id="business">
        <div><p className="eyebrow">GROW WITH THE REGION</p><h2>Put your business<br />on the map.</h2><p>Reach supporters and travellers looking for their next great experience.</p></div>
        <Link className="light-button" href="/business/register">Become a partner <span>→</span></Link>
      </section>
      <footer id="join"><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><p>Made for the moments beyond the match.</p><small>© {new Date().getFullYear()} FANLINK AFRICA. Independent marketplace; not an official tournament or confederation product.</small></footer>
    </main>
  );
}
