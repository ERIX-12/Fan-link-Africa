import Link from 'next/link';

type DirectoryKey = 'stay' | 'move' | 'eat' | 'experience' | 'shop';
type Place = { name: string; city: string; detail: string; href: string; action: string; kind: string };
const directories: Record<DirectoryKey, { title: string; intro: string; places: Place[]; guidance: string }> = {
  stay: {
    title: 'Stay well. Wake up somewhere memorable.',
    intro: 'Hotels, resorts, lodges, serviced apartments and guest houses. Compare locations, then book directly with the property or a trusted booking provider.',
    guidance: 'Rates, room availability and booking terms are controlled by each property. FANLINK does not confirm a reservation unless the booking is completed through a FANLINK booking flow.',
    places: [
      { name: 'Kampala Serena Hotel', city: 'Kampala', detail: 'Five-star city hotel, gardens, dining, spa and conference facilities.', href: 'https://www.serenahotels.com/kampala', action: 'Visit hotel & reservations', kind: 'Luxury hotel' },
      { name: 'Sheraton Kampala Hotel', city: 'Kampala', detail: 'Full-service hotel in central Kampala with gardens, dining and events.', href: 'https://www.marriott.com/en-us/hotels/ebbsi-sheraton-kampala-hotel/overview/', action: 'View rooms & book', kind: 'Luxury hotel' },
      { name: 'Kampala Marriott Hotel', city: 'Kampala', detail: 'Premium hotel on Ggaba Road with dining, wellness and event facilities.', href: 'https://www.marriott.com/en-us/hotels/ebbmk-kampala-marriott-hotel/overview/', action: 'View rooms & book', kind: 'Luxury hotel' },
      { name: 'Munyonyo Commonwealth Resort', city: 'Kampala · Munyonyo', detail: 'Lake Victoria resort with leisure, dining and conference facilities.', href: 'https://www.spekeresort.com/', action: 'Visit resort & reservations', kind: 'Lakefront resort' },
      { name: 'Four Points by Sheraton Kampala', city: 'Kampala · Kololo', detail: 'Contemporary hotel with rooftop dining, pool and fitness facilities.', href: 'https://www.marriott.com/en-us/hotels/ebbfp-four-points-kampala/overview/', action: 'View rooms & book', kind: 'Hotel' },
      { name: 'Golden Tulip Canaan Kampala', city: 'Kampala · Nakasero', detail: 'Upscale city hotel overlooking the Uganda Golf Course.', href: 'https://goldentulipkampala.com/', action: 'Visit hotel & book', kind: 'Hotel' },
      { name: 'Hilton Garden Inn Kampala', city: 'Kampala · Kitante', detail: 'International hotel near Acacia Mall and the Uganda Museum, with pool and restaurant.', href: 'https://www.hilton.com/en/hotels/klakrgi-hilton-garden-inn-kampala/', action: 'Check prices & book', kind: 'Hotel' },
      { name: 'Méstil Hotel & Residences', city: 'Kampala · Nsambya', detail: 'Hotel and serviced residences for business, leisure and family stays.', href: 'https://www.mestilhotels.com/', action: 'View residences & contact reservations', kind: 'Hotel & residences' },
      { name: 'Latitude 0 Degrees', city: 'Kampala · Makindye', detail: 'Design-led boutique hotel with restaurant, spa and city/lake views.', href: 'https://latitude0degrees.com/', action: 'Visit hotel & reservations', kind: 'Boutique hotel' },
      { name: 'Jobern Hotel', city: 'Hoima', detail: 'Boutique accommodation, suites, restaurant and private airport transfers.', href: 'https://jobernhotel.com/', action: 'Check rooms & send booking request', kind: 'Boutique hotel' },
      { name: 'Kabalega Resorts – Hoima', city: 'Hoima', detail: 'UTB-certified three-star resort with rooms, restaurant, pool, gym and spa.', href: 'https://kabalegaresort.com/kabalega-resort-hoima/', action: 'View rooms & contact resort', kind: 'Resort' },
      { name: 'Hoima Resort Hotel', city: 'Hoima', detail: 'Suites, self-contained rooms, restaurants, bars and conference facilities.', href: 'https://hoimaresorthotel.co.ug/reservation/', action: 'Open reservation form', kind: 'Hotel' },
      { name: 'Uganda Tourism Board – Licensed accommodation', city: 'Uganda', detail: 'Official register to discover additional licensed hotels, lodges and guest houses.', href: 'https://utb.go.ug/licensed-facilities/', action: 'Browse licensed properties', kind: 'Official directory' },
    ],
  },
  move: {
    title: 'Move around with confidence.',
    intro: 'Airport pickups, chauffeur-driven cars, local rides, car hire and intercity bus tickets for supporters travelling between host cities.',
    guidance: 'Check the operator’s service area, fare, luggage limits, cancellation policy and vehicle details before paying. Ride-hailing availability can change by city.',
    places: [
      { name: 'SafeBoda / SafeCar', city: 'Kampala and Uganda', detail: 'App-based boda and car rides, scheduled journeys, airport and intercity trip options.', href: 'https://safeboda.com/home-ug', action: 'Open SafeBoda services', kind: 'Local rides' },
      { name: 'ITK Rides', city: 'Kampala and Uganda', detail: 'Executive car hire, chauffeur, self-drive, airport transfers and group vehicles.', href: 'https://itkholdings.com/ventures/itk-rides', action: 'View fleet & book a ride', kind: 'Executive transport' },
      { name: 'Airport Transfers Uganda', city: 'Entebbe · Kampala · Hoima', detail: 'Airport pickup, hotel transfers, group transfers and car hire across Uganda.', href: 'https://www.airporttransfers.co.ug/', action: 'Request airport transfer', kind: 'Airport transfers' },
      { name: 'GoFun Safaris – Car hire & transfers', city: 'Uganda', detail: '4x4 vehicles, executive cars, vans and group transfers with driver options.', href: 'https://gofunsafaris.com/car-hire-airport-transfer-services/', action: 'Request a vehicle', kind: 'Car hire' },
      { name: 'Link Bus Services', city: 'Kampala · Hoima · Uganda', detail: 'Intercity bus operator with Hoima and Kampala terminals and online ticketing.', href: 'https://link.co.ug/tickets/web.html', action: 'Buy bus ticket', kind: 'Intercity bus' },
    ],
  },
  eat: {
    title: 'Find a table worth gathering around.',
    intro: 'Fine dining, rooftop restaurants, local Ugandan food, cafés, lounges and group dining for match days and nights out.',
    guidance: 'A restaurant’s own website or contact details are the source of truth for menus, opening hours, group bookings and table availability.',
    places: [
      { name: 'Izumi Restaurant & Lounge', city: 'Kampala · Kololo', detail: 'Pan-Asian fine dining with sushi, Thai, teppanyaki and dim sum. Table reservations available on its website.', href: 'https://www.izumikla.com/', action: 'Explore menu & reserve a table', kind: 'Fine dining' },
      { name: 'Pearl of Africa Hotel – Dining', city: 'Kampala', detail: 'Rooftop fine dining, all-day restaurant and Skyline Bar.', href: 'https://www.pearlofafricahotel.com/dining', action: 'Explore dining venues', kind: 'Hotel dining' },
      { name: 'Jobern Hotel – Dining', city: 'Hoima', detail: 'Seasonal Ugandan and continental cuisine with garden and terrace dining.', href: 'https://jobernhotel.com/dine', action: 'View dining & enquire', kind: 'Restaurant' },
      { name: 'Acacia Mall – Restaurants & cafés', city: 'Kampala · Kisementi', detail: 'A collection of restaurants, cafés and bars in a premium shopping destination.', href: 'https://www.theacaciamall.com/', action: 'Explore restaurants', kind: 'Dining destination' },
      { name: 'Kampala Tourism Portal – Eat & Drink', city: 'Kampala', detail: 'City tourism directory featuring restaurants, cafés and food experiences.', href: 'https://visitkampala.kcca.go.ug/', action: 'Discover more restaurants', kind: 'City directory' },
    ],
  },
  experience: {
    title: 'Go beyond the stadium.',
    intro: 'Culture, heritage, guided tours, wildlife, nightlife, fan gatherings and memorable things to do between matches.',
    guidance: 'For tours and activities, confirm the operator, inclusions, meeting point, transport, permits and cancellation terms before booking.',
    places: [
      { name: 'Kampala Tourism Portal', city: 'Kampala', detail: 'Official city guide to heritage sites, culture, nightlife, theatres, bars and local experiences.', href: 'https://visitkampala.kcca.go.ug/', action: 'Explore Kampala experiences', kind: 'City experiences' },
      { name: 'Uganda Ministry of Tourism – Tourism E-Directory', city: 'Uganda', detail: 'Searchable catalogue of licensed tourism businesses, tour operators and activities.', href: 'https://www.tourism.go.ug/services/tourism-e-directory/', action: 'Find licensed tour operators', kind: 'Official directory' },
      { name: 'Uganda Tourism Board – Licensed facilities', city: 'Uganda', detail: 'Check licensed accommodation and tourism providers before making arrangements.', href: 'https://utb.go.ug/licensed-facilities/', action: 'Verify a provider', kind: 'Official register' },
      { name: 'Jobern Hotel – Hoima surroundings', city: 'Hoima · Bunyoro', detail: 'Use the hotel as a base for exploring Murchison Falls, Kibiro heritage and Bunyoro royal sites.', href: 'https://jobernhotel.com/', action: 'Explore local experiences', kind: 'Local experiences' },
      { name: 'Kabalega Resorts – Tours & facilities', city: 'Hoima region', detail: 'Resort stay with on-site leisure and tour services in the Hoima–Masindi area.', href: 'https://kabalegaresort.com/', action: 'Explore resort activities', kind: 'Leisure & tours' },
    ],
  },
  shop: {
    title: 'Shop local. Find what you need.',
    intro: 'Fashion, supporter essentials, gifts, electronics, beauty, groceries and premium retail destinations. Browse online or visit stores in person.',
    guidance: 'FANLINK links to each retailer’s own store or shopping destination. Product prices, stock, delivery and returns are managed by the retailer.',
    places: [
      { name: 'Acacia Mall', city: 'Kampala · Kisementi', detail: 'Premium shopping destination with fashion, lifestyle, beauty, supermarket, dining and cinema.', href: 'https://www.theacaciamall.com/', action: 'Explore stores & promotions', kind: 'Shopping mall' },
      { name: 'Arena Mall', city: 'Kampala · Nsambya', detail: 'Retail, dining and entertainment destination with local and international brands.', href: 'https://www.arenamall.com/', action: 'Explore the mall', kind: 'Shopping mall' },
      { name: 'Abryanz', city: 'Kampala', detail: 'African fashion and lifestyle collections, flagship store and online shopping.', href: 'https://abryanz.com/', action: 'Shop collections & find stores', kind: 'Fashion & lifestyle' },
      { name: 'Boujee UG', city: 'Kampala · Bugolobi', detail: 'Curated designer fashion, beauty, shoes and accessories.', href: 'https://boujeeug.com/', action: 'Shop luxury collections', kind: 'Luxury retail' },
      { name: 'Jumia Uganda', city: 'Online · Uganda', detail: 'Online marketplace for electronics, fashion, home essentials and everyday shopping.', href: 'https://www.jumia.ug/', action: 'Shop online', kind: 'Online marketplace' },
      { name: 'Sefbuy', city: 'Online · Uganda', detail: 'Online shopping across electronics, fashion, home, supermarket and beauty categories.', href: 'https://sefbuy.com/', action: 'Shop online', kind: 'Online marketplace' },
      { name: 'Qualiworth', city: 'Kampala · Online', detail: 'Online grocery, supermarket, home and lifestyle shopping with branch selection.', href: 'https://qualiworth.com/', action: 'Browse products', kind: 'Online supermarket' },
    ],
  },
};
const keys: DirectoryKey[] = ['stay', 'move', 'eat', 'experience', 'shop'];
export function DestinationDirectory({ section }: { section: DirectoryKey }) {
  const directory = directories[section];
  return <main className="app-page destination-page">
    <header className="topbar"><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><nav><Link href="/discover">Discover</Link><Link href="/business/register">For businesses</Link><Link className="nav-cta" href="/login">Sign in</Link></nav></header>
    <section className="page-hero"><p className="eyebrow">FANLINK AFRICA · {section.toUpperCase()}</p><h1>{directory.title}</h1><p>{directory.intro}</p></section>
    <nav className="directory-tabs" aria-label="Explore categories">{keys.map(key => <Link key={key} className={key === section ? 'selected' : ''} href={key === 'experience' ? '/experience' : '/' + key}>{key === 'experience' ? 'Experience' : key[0].toUpperCase() + key.slice(1)}</Link>)}</nav>
    <section className="directory-content"><div className="directory-heading"><div><p className="eyebrow">FEATURED PLACES & PROVIDERS</p><h2>Explore {section === 'shop' ? 'shopping' : section === 'stay' ? 'places to stay' : section === 'move' ? 'transport providers' : section === 'eat' ? 'places to eat' : 'experiences'}</h2></div><span>{directory.places.length} featured links</span></div>
      <div className="directory-grid">{directory.places.map(place => <article className="directory-card" key={place.name}><div className="directory-card-top"><span>{place.kind}</span><small>{place.city}</small></div><h3>{place.name}</h3><p>{place.detail}</p><a href={place.href} target="_blank" rel="noopener noreferrer">{place.action} <span aria-hidden="true">↗</span></a></article>)}</div>
      <aside className="directory-note"><strong>Booking and safety note</strong><p>{directory.guidance}</p><p>Want to see more verified local providers? <Link href="/discover">Search FANLINK listings</Link> or <Link href="/business/register">list a business</Link>.</p></aside>
    </section>
    <footer><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><small>Independent supporter marketplace. External provider links open in a new tab.</small></footer>
  </main>;
}
