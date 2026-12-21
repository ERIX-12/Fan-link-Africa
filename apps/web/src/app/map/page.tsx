import { SupporterMap } from '@/components/supporter-map';
import { SupporterAccessGate } from '@/components/supporter-access-gate';

export default function MapPage() {
  return (
    <SupporterAccessGate><main className="app-page">
      <header className="topbar">
        <a className="brand" href="/">FANLINK<span>AFRICA</span></a>
        <nav><a href="/discover">Discover</a><a href="/experience">Experiences</a><a className="nav-cta" href="/login">Sign in</a></nav>
      </header>
      <section className="page-hero">
        <p className="eyebrow">YOUR LOCATION. YOUR JOURNEY.</p>
        <h1>Explore Uganda<br/><em>with confidence.</em></h1>
        <p>Find your current position, nearby landmarks, tourist attractions and stadium destinations using Google Maps.</p>
      </section>
      <div className="page-content"><SupporterMap /></div>
      <footer><a className="brand" href="/">FANLINK<span>AFRICA</span></a><small>Location access is optional and controlled by you.</small></footer>
    </main></SupporterAccessGate>
  );
}
