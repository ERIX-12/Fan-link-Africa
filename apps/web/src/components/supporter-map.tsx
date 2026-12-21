'use client';

import { useState } from 'react';

type Position = { latitude: number; longitude: number; accuracy: number };

const DEFAULT_QUERY = 'tourist attractions and landmarks in Uganda';

export function SupporterMap() {
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState('Allow location access to centre the map on your current position.');
  const [busy, setBusy] = useState(false);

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
        setStatus(`Your location is shown on this map (GPS accuracy about ${Math.round(coords.accuracy)} metres). It has not been saved to your FANLINK account.`);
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

  const mapQuery = position
    ? `${position.latitude},${position.longitude}`
    : 'Fort Portal, Uganda';
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;
  const nearbyUrl = position
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('landmarks and tourist attractions near me')}&query_place_id=&center=${position.latitude}%2C${position.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DEFAULT_QUERY)}`;
  const directionsUrl = position
    ? `https://www.google.com/maps/dir/?api=1&origin=${position.latitude}%2C${position.longitude}&destination=${encodeURIComponent('tourist attractions and landmarks in Uganda')}&travelmode=driving`
    : 'https://www.google.com/maps/dir/?api=1&destination=Fort+Portal%2C+Uganda';

  return (
    <section className="supporter-map-section" aria-labelledby="supporter-map-title">
      <div className="supporter-map-heading">
        <div>
          <p className="eyebrow">FANLINK LOCATION GUIDE</p>
          <h2 id="supporter-map-title">Find your place. Explore what is nearby.</h2>
          <p>Use the live map to locate yourself, discover nearby landmarks and navigate to match venues or tourism destinations.</p>
        </div>
        <button className="primary-button" type="button" onClick={locateMe} disabled={busy}>
          {busy ? 'Locating…' : '◎ Use my current location'}
        </button>
      </div>
      <p className="supporter-map-status" role="status">{status}</p>
      {position && <p className="supporter-map-coordinates">Current position: {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}</p>}
      <div className="supporter-map-frame">
        <iframe
          title="Google Map showing your current position or Fort Portal"
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <div className="supporter-map-actions">
        <a className="text-link" href={nearbyUrl} target="_blank" rel="noreferrer">Find nearby landmarks in Google Maps ↗</a>
        <a className="text-link" href={directionsUrl} target="_blank" rel="noreferrer">Get directions ↗</a>
        <a className="text-link" href="https://www.google.com/maps/search/?api=1&query=stadiums+in+Uganda" target="_blank" rel="noreferrer">Explore stadiums ↗</a>
      </div>
      <small className="supporter-map-privacy">Privacy: precise GPS is requested only when you tap the location button and approve your browser prompt. Coordinates are used in this page to centre the map and create Google Maps links; FANLINK does not send or store them.</small>
    </section>
  );
}
