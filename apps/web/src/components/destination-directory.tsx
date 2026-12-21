'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { SupporterAccessGate } from '@/components/supporter-access-gate';

import { directories, type DirectoryKey } from '@/data/destinations';
type DirectoryEntry = { id:string; section:DirectoryKey; name:string; city:string; detail:string; href:string; action:string; kind:string };
type LiveListing = { id: string; title: string; description?: string | null; currency: string; priceMinor: string | number; category: { slug: string; name: string }; business: { displayName: string; city: { name: string; district?: { name: string } | null } } };
const sectionTerms: Record<DirectoryKey, string[]> = {
  stay: ['accommodation', 'stay', 'hotel', 'lodging', 'guest house'],
  move: ['transport', 'transportation', 'mobility', 'ride', 'transfer'],
  eat: ['food', 'dining', 'restaurant', 'cafe'],
  experience: ['tourism', 'experience', 'tour', 'activity', 'attraction'],
  shop: ['shop', 'shopping', 'retail', 'grocery', 'store'],
};
function belongsToSection(listing: LiveListing, section: DirectoryKey) {
  const category = `${listing.category.slug} ${listing.category.name}`.toLowerCase().replaceAll('-', ' ');
  return sectionTerms[section].some(term => category.includes(term));
}
const digits: Record<string, number> = { UGX: 0, KES: 0, TZS: 0, USD: 2 };

const keys: DirectoryKey[] = ['stay', 'move', 'eat', 'experience', 'shop'];
export function DestinationDirectory({ section }: { section: DirectoryKey }) {
  const directory = directories[section];
  const [listings, setListings] = useState<LiveListing[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [listingError, setListingError] = useState('');
  const [places, setPlaces] = useState<DirectoryEntry[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(true);
  const [placesError, setPlacesError] = useState('');
  const liveListings = useMemo(() => listings.filter(item => belongsToSection(item, section)), [listings, section]);

  useEffect(() => {
    let active = true;
    const api = process.env.NEXT_PUBLIC_API_URL ?? '';
    fetch(`${api}/api/catalog/listings?limit=50&page=1`, { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? 'Unable to load verified FANLINK businesses.');
        return { data: data as { items?: LiveListing[] }, stale: response.headers.get('X-FANLINK-Fallback') === 'offline-cache' };
      })
      .then(({ data, stale }) => { if (active) { setListings(data.items ?? []); if (stale) setListingError('Offline mode: showing cached listings. Confirm current prices and availability before reserving.'); } })
      .catch(error => { if (active) setListingError(error instanceof Error ? error.message : 'Unable to load live businesses.'); })
      .finally(() => { if (active) setLoadingListings(false); });
    fetch(`/api/catalog/destinations?section=${section}`, { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? 'Unable to load approved destination information.');
        return { data: data as DirectoryEntry[], stale: response.headers.get('X-FANLINK-Fallback') === 'offline-cache' };
      })
      .then(({ data, stale }) => { if (active) { setPlaces(data); if (stale) setPlacesError('Offline mode: showing cached destination information. Verify details before travelling.'); } })
      .catch(error => { if (active) { setPlaces(directory.places.map((place, index) => ({ id: `curated-${section}-${index}`, section, name: place.name, city: place.city, detail: place.detail, href: place.href, action: place.action, kind: place.kind }))); setPlacesError('Live destination data is temporarily unavailable. Showing the built-in destination guide instead; verify details with the provider before travelling.'); } })
      .finally(() => { if (active) setLoadingPlaces(false); });
    return () => { active = false; };
  }, [section]);

  return <SupporterAccessGate><main className="app-page destination-page">
    <header className="topbar"><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><nav><Link href="/discover">Discover</Link><Link href="/map">Explore map</Link><Link href="/dashboard/bookings">My bookings</Link><Link href="/business/register">For businesses</Link><Link className="nav-cta" href="/login">Sign in</Link></nav></header>
    <section className="page-hero"><p className="eyebrow">FANLINK AFRICA · {section.toUpperCase()}</p><h1>{directory.title}</h1><p>{directory.intro}</p></section>
    <nav className="directory-tabs" aria-label="Explore categories">{keys.map(key => <Link key={key} className={key === section ? 'selected' : ''} href={key === 'experience' ? '/experience' : '/' + key}>{key === 'experience' ? 'Experience' : key[0].toUpperCase() + key.slice(1)}</Link>)}</nav>
    <section className="directory-content">
      <div className="directory-heading"><div><p className="eyebrow">BOOK DIRECT THROUGH FANLINK</p><h2>Verified businesses on FANLINK</h2><p>Choose a live business offer to open its details, check availability and place a reservation without leaving FANLINK.</p></div><span>{liveListings.length} bookable listings</span></div>
      {loadingListings && <p className="notice" role="status">Loading verified businesses…</p>}
      {listingError && <p className="notice" role="alert">{listingError} You can retry from <Link href="/discover">Discover</Link>.</p>}
      {!loadingListings && !listingError && liveListings.length === 0 && <div className="empty-state"><h3>No verified {section} businesses are bookable on FANLINK yet.</h3><p>Businesses appear here after they are verified, activate a subscription and publish an offer. Browse the approved destination guide below for additional places and useful external links.</p><Link className="text-link" href="/business/register">Own a business? Apply to join FANLINK →</Link></div>}
      <div className="directory-grid">{liveListings.map(item => <article className="directory-card" key={item.id}><div className="directory-card-top"><span>{item.category.name}</span><small>{item.business.city.name}{item.business.city.district?.name ? ` · ${item.business.city.district.name} District` : ''}</small></div><h3>{item.title}</h3><p>{item.description || `Published offer from ${item.business.displayName}.`}</p><p><strong>{item.business.displayName}</strong></p><p><strong>{item.currency} {(Number(item.priceMinor) / 10 ** (digits[item.currency] ?? 2)).toLocaleString()}</strong></p><Link href={`/discover/${item.id}`}>View business details & reserve →</Link></article>)}</div>
      <div className="directory-heading"><div><p className="eyebrow">DESTINATION GUIDE</p><h2>Featured places & providers</h2></div><span>{places.length} approved guide entries</span></div>
      {loadingPlaces&&<p className="notice" role="status">Loading approved destination guide…</p>}{placesError&&<p className="notice" role="status">{placesError}</p>}{!loadingPlaces&&!placesError&&places.length===0&&<div className="empty-state"><h3>Destination information is being reviewed.</h3><p>Our team is approving the hotels, transport providers, restaurants, attractions and shops. Approved entries will appear here automatically.</p></div>}<div className="directory-grid">{places.map(place => <article className="directory-card" key={place.id}><div className="directory-card-top"><span>{place.kind}</span><small>{place.city}</small></div><h3>{place.name}</h3><p>{place.detail}</p><a href={place.href} target="_blank" rel="noopener noreferrer">{place.action} <span aria-hidden="true">↗</span></a></article>)}</div>
      <aside className="directory-note"><strong>Booking and safety note</strong><p>{directory.guidance}</p><p>FANLINK reservations are available for published listings above. Selecting “View business details & reserve” opens the provider’s listing page and creates a reservation through FANLINK. Curated guide links below are external information/contact links and do not create FANLINK bookings. <Link href="/discover">Search all FANLINK listings</Link> or <Link href="/business/register">list a business</Link>.</p></aside>
    </section>
    <footer><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><small>Independent supporter marketplace. External provider links open in a new tab.</small></footer>
  </main></SupporterAccessGate>;
}
