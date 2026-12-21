'use client';

import { useMemo, useState } from 'react';

type Position = { latitude: number; longitude: number; accuracy: number };
type Destination = { name: string; area: string; category: 'Stadium' | 'Luxury stay & chill' | 'Tourism & attraction'; query: string; note: string };

const destinations: Destination[] = [
  { name: 'Mandela National Stadium (Namboole)', area: 'Namboole · Wakiso District', category: 'Stadium', query: 'Mandela National Stadium Namboole Uganda', note: 'AFCON 2027 host venue. Confirm match gates and access with organisers.' },
  { name: 'Hoima City Stadium', area: 'Mparo · Hoima City', category: 'Stadium', query: 'Hoima City Stadium Hoima Uganda', note: 'AFCON 2027 host venue. Check event-day access and travel updates.' },
  { name: 'Akii-Bua Olympic Stadium', area: 'Lira City · Northern Uganda', category: 'Stadium', query: 'Akii Bua Olympic Stadium Lira Uganda', note: 'AFCON 2027 host venue. Confirm venue readiness and match arrangements.' },
  { name: 'Kyaninga Lodge', area: 'Lake Kyaninga · Fort Portal', category: 'Luxury stay & chill', query: 'Kyaninga Lodge Fort Portal Uganda', note: 'Luxury crater-lake cottages, dining and relaxing views.' },
  { name: 'Tabebuia Spa & Safari Resort', area: 'Lake Nyabikere · Fort Portal', category: 'Luxury stay & chill', query: 'Tabebuia Spa Safari Resort Fort Portal Uganda', note: 'Lakeside resort, spa, pool, villas and dining.' },
  { name: 'Mountains of the Moon Hotel', area: 'Fort Portal City', category: 'Luxury stay & chill', query: 'Mountains of the Moon Hotel Fort Portal Uganda', note: 'Hotel, restaurant, bar, pool and wellness facilities.' },
  { name: 'Fort-Arch Eco Lodges', area: 'Fort Portal · Kamwenge Road', category: 'Luxury stay & chill', query: 'Fort Arch Eco Lodges Fort Portal Uganda', note: 'Eco-lodge, poolside dining and relaxing gardens.' },
  { name: 'Mweya Safari Lodge', area: 'Queen Elizabeth National Park · Kasese', category: 'Luxury stay & chill', query: 'Mweya Safari Lodge Uganda', note: 'Safari lodge overlooking the Kazinga Channel area.' },
  { name: 'Ihamba Lakeside Safari Lodge', area: 'Queen Elizabeth region · Kasese', category: 'Luxury stay & chill', query: 'Ihamba Lakeside Safari Lodge Uganda', note: 'Lakeside safari accommodation; confirm current operations.' },
  { name: 'Kikorongo Safari Lodge', area: 'Kasese District', category: 'Luxury stay & chill', query: 'Kikorongo Safari Lodge Kasese Uganda', note: 'Safari cottages and access to wildlife experiences.' },
  { name: 'Lake Munyanyange Caves Lodge', area: 'Katwe-Kabatoro · Kasese', category: 'Luxury stay & chill', query: 'Lake Munyanyange Caves Lodge Uganda', note: 'Nature lodge near crater-lake and safari scenery.' },
  { name: 'Hotel Margherita', area: 'Kasese · Rwenzori foothills', category: 'Luxury stay & chill', query: 'Hotel Margherita Kasese Uganda', note: 'Mountain-view hotel and base for Rwenzori travel.' },
  { name: 'Lake Bunyonyi Eco Resort', area: 'Lake Bunyonyi · Kabale', category: 'Luxury stay & chill', query: 'Lake Bunyonyi Eco Resort Kabale Uganda', note: 'Lakeside cottages, canoeing and quiet island scenery.' },
  { name: 'Birdnest Resort', area: 'Lake Bunyonyi · Kabale', category: 'Luxury stay & chill', query: 'Birdnest Resort Lake Bunyonyi Uganda', note: 'Boutique lakeside resort, restaurant and lake views.' },
  { name: 'White Horse Inn', area: 'Kabale Municipality', category: 'Luxury stay & chill', query: 'White Horse Inn Kabale Uganda', note: 'Hotel base for Kigezi highlands and Lake Bunyonyi.' },
  { name: 'Emburara Farm Lodge', area: 'Mbarara · Mbarara-Ibanda Road', category: 'Luxury stay & chill', query: 'Emburara Farm Lodge Mbarara Uganda', note: 'Eco-luxury lodge, spa, restaurant and Ankole cattle experiences.' },
  { name: 'Lake View Resort Hotel', area: 'Mbarara City', category: 'Luxury stay & chill', query: 'Lake View Resort Hotel Mbarara Uganda', note: 'Resort hotel, swimming, dining and relaxation.' },
  { name: 'Igongo Country Hotel & Cultural Centre', area: 'Biharwe · Mbarara', category: 'Luxury stay & chill', query: 'Igongo Country Hotel Cultural Centre Mbarara Uganda', note: 'Heritage hotel, museum, gardens, restaurant and crafts.' },
  { name: 'Katoosa Martyrs Catholic Shrine', area: 'Katoosa · Kyenjojo District', category: 'Tourism & attraction', query: 'Katoosa Martyrs Shrine Kyenjojo Uganda', note: 'Faith and heritage destination. Check visitor access before travel.' },
  { name: 'Katonga Wildlife Reserve', area: 'Kyenjojo & Kamwenge', category: 'Tourism & attraction', query: 'Katonga Wildlife Reserve Uganda', note: 'Wetland and savannah wildlife reserve; arrange access with UWA.' },
  { name: 'Rwenzori Mountains National Park', area: 'Kasese District', category: 'Tourism & attraction', query: 'Rwenzori Mountains National Park Uganda', note: 'Mountain trekking, waterfalls and alpine landscapes.' },
  { name: 'Queen Elizabeth National Park', area: 'Kasese · Mweya & Kazinga', category: 'Tourism & attraction', query: 'Queen Elizabeth National Park Uganda', note: 'Wildlife safaris, birding and crater-lake landscapes.' },
  { name: 'Kazinga Channel Boat Cruise', area: 'Queen Elizabeth National Park · Kasese', category: 'Tourism & attraction', query: 'Kazinga Channel boat cruise Mweya Uganda', note: 'Boat-based wildlife viewing; book through authorised operators.' },
  { name: 'Lake Katwe Salt Works', area: 'Katwe-Kabatoro · Kasese', category: 'Tourism & attraction', query: 'Lake Katwe Salt Works Kasese Uganda', note: 'Traditional salt extraction and community heritage.' },
  { name: 'Kilembe Mines Heritage', area: 'Kilembe · Kasese', category: 'Tourism & attraction', query: 'Kilembe Mines Kasese Uganda', note: 'Mining heritage; confirm visits with local site operators.' },
  { name: 'Kasese Hot Springs (Kiwa & Ribwe Ryathumba)', area: 'Kasese District', category: 'Tourism & attraction', query: 'Kiwa hot springs Kasese Uganda', note: 'Community geothermal sites; follow local visitor guidance.' },
  { name: 'Lake Bunyonyi', area: 'Kabale District', category: 'Tourism & attraction', query: 'Lake Bunyonyi Kabale Uganda', note: 'Highland lake, islands, canoeing and birding.' },
  { name: 'Punishment Island (Akampene)', area: 'Lake Bunyonyi · Kabale', category: 'Tourism & attraction', query: 'Punishment Island Akampene Lake Bunyonyi Uganda', note: 'Historic island; visit respectfully with a local guide.' },
  { name: 'Ihimba Hot Springs', area: 'Rubaya · Kabale District', category: 'Tourism & attraction', query: 'Ihimba Hot Springs Kabale Uganda', note: 'Geothermal attraction south of Kabale town.' },
  { name: 'Amabere Ga Nyinamwiru Caves', area: 'Nyakasura · Fort Portal', category: 'Tourism & attraction', query: 'Amabere Ga Nyinamwiru Caves Fort Portal Uganda', note: 'Caves, waterfalls, folklore and crater-lake viewpoints.' },
  { name: 'Tooro Kingdom Palace (Karuzika)', area: 'Fort Portal City', category: 'Tourism & attraction', query: 'Karuzika Tooro Kingdom Palace Fort Portal Uganda', note: 'Royal heritage site with views over Fort Portal.' },
  { name: 'Karambi Royal Tombs', area: 'Near Fort Portal · Kabarole', category: 'Tourism & attraction', query: 'Karambi Royal Tombs Fort Portal Uganda', note: 'Important Tooro royal heritage site.' },
  { name: 'Kibale National Park', area: 'Kabarole District', category: 'Tourism & attraction', query: 'Kibale National Park Uganda', note: 'Chimpanzee tracking and guided forest walks; permits required.' },
  { name: 'Lake Nkuruba Nature Reserve', area: 'Kabarole · crater lakes', category: 'Tourism & attraction', query: 'Lake Nkuruba Nature Reserve Uganda', note: 'Crater lake, forest walks and birdlife.' },
  { name: 'Semuliki National Park', area: 'Bundibugyo District', category: 'Tourism & attraction', query: 'Semuliki National Park Bundibugyo Uganda', note: 'Lowland rainforest, birding, primates and geothermal features.' },
  { name: 'Sempaya Hot Springs', area: 'Semuliki National Park · Bundibugyo', category: 'Tourism & attraction', query: 'Sempaya Hot Springs Uganda', note: 'Guided forest walk to geothermal springs. Water is dangerously hot.' },
  { name: 'Bwamba Escarpment', area: 'Bundibugyo District', category: 'Tourism & attraction', query: 'Bwamba Escarpment Bundibugyo Uganda', note: 'Scenic descent into the Semuliki Valley; check road conditions.' },
  { name: 'Igongo Cultural Centre', area: 'Biharwe · Mbarara', category: 'Tourism & attraction', query: 'Igongo Cultural Centre Mbarara Uganda', note: 'Ankole heritage museum, culture, gardens and crafts.' },
  { name: 'Ankole Farm Experience at Emburara', area: 'Mbarara District', category: 'Tourism & attraction', query: 'Emburara Farm Lodge Ankole cattle experience Mbarara Uganda', note: 'Ankole longhorn cattle, farm life and local food experiences.' },
  { name: 'Lake Mburo National Park', area: 'Kiruhura District · near Mbarara', category: 'Tourism & attraction', query: 'Lake Mburo National Park Uganda', note: 'Wildlife, walking, cycling and boat activities. Located in Kiruhura.' },
];

const categories = ['All', 'Stadium', 'Luxury stay & chill', 'Tourism & attraction'] as const;
const mapsSearch = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export function SupporterMap() {
  const [position, setPosition] = useState<Position | null>(null);
  const [selected, setSelected] = useState<Destination>(destinations[0]);
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [status, setStatus] = useState('Select a stadium, luxury stay or attraction to see its map location. You can also centre the map on your current position.');
  const [busy, setBusy] = useState(false);

  const visible = useMemo(() => destinations.filter((place) => category === 'All' || place.category === category), [category]);
  const mapQuery = position ? `${position.latitude},${position.longitude}` : selected.query;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`;
  const directionsUrl = position
    ? `https://www.google.com/maps/dir/?api=1&origin=${position.latitude}%2C${position.longitude}&destination=${encodeURIComponent(selected.query)}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selected.query)}&travelmode=driving`;

  function choose(place: Destination) {
    setSelected(place);
    setPosition(null);
    setStatus(`Showing the Google Maps location search for ${place.name}. Select “Use my current location” to get directions from where you are.`);
  }

  function locateMe() {
    if (!('geolocation' in navigator)) {
      setStatus('This browser does not support device location. Open Google Maps and choose your location there.');
      return;
    }
    setBusy(true);
    setStatus('Requesting your device location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const next = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy };
        setPosition(next);
        setStatus(`Your current position is centred on the map (GPS accuracy about ${Math.round(coords.accuracy)} metres). Coordinates remain in this browser session and are not saved to FANLINK.`);
        setBusy(false);
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Location permission was denied. Enable location permission in your browser or device settings to use this feature.'
          : error.code === error.TIMEOUT
            ? 'Location lookup timed out. Check GPS/location services and try again.'
            : 'Your location is unavailable. Check that device location services are enabled and try again.';
        setStatus(message);
        setBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  }

  return (
    <section className="supporter-map-section" aria-labelledby="supporter-map-title">
      <div className="supporter-map-heading">
        <div>
          <p className="eyebrow">FANLINK SUPPORTER MAP</p>
          <h2 id="supporter-map-title">Stadiums, stays and places worth exploring.</h2>
          <p>Explore the AFCON host stadiums, curated luxury accommodation and tourism highlights across Uganda. Choose a destination to focus its Google Maps location, then get directions from your current position.</p>
        </div>
        <button className="primary-button" type="button" onClick={locateMe} disabled={busy}>
          {busy ? 'Locating…' : '◎ Use my current location'}
        </button>
      </div>
      <p className="supporter-map-status" role="status">{status}</p>
      {position && <p className="supporter-map-coordinates">Your position: {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)} · accuracy about {Math.round(position.accuracy)} m</p>}
      <div className="supporter-map-frame">
        <iframe title={position ? 'Google Map centred on your current location' : `Google Map location for ${selected.name}`} src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
      <div className="supporter-map-actions">
        <a className="text-link" href={mapsSearch(selected.query)} target="_blank" rel="noreferrer">Open {selected.name} in Google Maps ↗</a>
        <a className="text-link" href={directionsUrl} target="_blank" rel="noreferrer">Get directions to selected destination ↗</a>
      </div>
      <div className="supporter-map-filters" role="group" aria-label="Filter map destinations">
        {categories.map((item) => <button key={item} type="button" className={category === item ? 'filter active' : 'filter'} onClick={() => setCategory(item)}>{item === 'All' ? `All (${destinations.length})` : `${item} (${destinations.filter((place) => place.category === item).length})`}</button>)}
      </div>
      <div className="supporter-map-destinations">
        {visible.map((place) => <article key={place.name} className={selected.name === place.name ? 'supporter-map-destination selected' : 'supporter-map-destination'}>
          <button type="button" className="supporter-map-destination-choice" onClick={() => choose(place)}>
            <span className="supporter-map-destination-kind">{place.category} · {place.area}</span>
            <strong>{place.name}</strong>
            <span>{place.note}</span>
            <span className="supporter-map-destination-link">Show on map ↗</span>
          </button>
          <button type="button" className="text-link" onClick={() => {
            const key = 'fanlink.supporter.planned-visits.v1';
            const current = JSON.parse(localStorage.getItem(key) || '[]') as {name:string;category:string;area:string;note:string;query:string}[];
            if (!current.some(item => item.name === place.name)) {
              localStorage.setItem(key, JSON.stringify([...current, {name:place.name,category:place.category,area:place.area,note:place.note,query:place.query}]));
              setStatus(place.name + ' has been added to your planned visits in My Bookings.');
            } else setStatus(place.name + ' is already in your planned visits.');
          }}>＋ Add to My Bookings</button>
        </article>)}
      </div>
      <small className="supporter-map-privacy">Location privacy: precise GPS is requested only when you tap the location button and approve your browser prompt. Coordinates are used in this page to centre the map and create directions; FANLINK does not send or store them. Map destinations are curated search locations, not guaranteed live venue pins; confirm the exact entrance, visitor access, operating status and event arrangements with each venue before travel.</small>
    </section>
  );
}
