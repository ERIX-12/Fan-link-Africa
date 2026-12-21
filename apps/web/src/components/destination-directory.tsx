'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { SupporterAccessGate } from '@/components/supporter-access-gate';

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
      { name: 'Tabebuia Spa & Safari Resort', city: 'Fort Portal · Lake Nyabikere', detail: 'Eco-luxury lakeside retreat with suites, villas, spa, infinity pool, dining and pre-booked experiences.', href: 'https://www.tabebuiaresort.com/', action: 'Explore stays & request booking', kind: 'Luxury lakeside resort' },
      { name: 'Kyaninga Lodge', city: 'Fort Portal · Lake Kyaninga', detail: 'Nine exclusive luxury cottages overlooking a crater lake, with fine dining, wellness and nature activities.', href: 'https://www.kyaningalodge.com/', action: 'Explore cottages & reservations', kind: 'Luxury safari lodge' },
      { name: 'Mountains of the Moon Hotel', city: 'Fort Portal · Nyaika Avenue', detail: 'Landscaped hotel with rooms, restaurant, bar, pool and wellness facilities.', href: 'https://www.mountainsofthemoonhotel.com/', action: 'View accommodation & contact', kind: 'Hotel & resort' },
      { name: 'FortBreeze Hotel', city: 'Fort Portal', detail: 'Executive suites, dining, bar and guided expeditions around Kibale and the crater lakes.', href: 'https://www.fortbreezehotel.com/', action: 'Check availability', kind: 'Boutique hotel' },
      { name: 'Fort-Arch Eco Lodges', city: 'Fort Portal · Kamwenge Road', detail: 'Eco-lodge with rooms, poolside dining, restaurant, bar and direct booking options.', href: 'https://www.fortarch.com/', action: 'Check rooms & book direct', kind: 'Eco lodge' },
      { name: 'Home Bliss Hotel', city: 'Fort Portal · Muhoti Road', detail: '17-room boutique nature hotel with gardens, pool, restaurant, café and direct booking.', href: 'https://homeblisshotel.com/', action: 'View rooms & book direct', kind: 'Boutique hotel' },
      { name: 'Kemrose', city: 'Fort Portal · Kasese Road', detail: 'Eight-room boutique hotel with restaurant, bar, chauffeur hire, tours and airport transport.', href: 'https://www.kemrose-uganda.com/', action: 'Book stay & explore services', kind: 'Boutique hotel' },
      { name: 'Ataco Country Resort', city: 'Fort Portal · Kikuukule Road', detail: 'Country resort with accommodation, dining and nearby crater-lake and chimpanzee experiences.', href: 'https://atacocountryresort.com/fort-portal-accommodations/', action: 'View accommodation & enquire', kind: 'Country resort' },
      { name: 'Jobern Hotel', city: 'Hoima', detail: 'Boutique accommodation, suites, restaurant and private airport transfers.', href: 'https://jobernhotel.com/', action: 'Check rooms & send booking request', kind: 'Boutique hotel' },
      { name: 'Kabalega Resorts – Hoima', city: 'Hoima', detail: 'UTB-certified three-star resort with rooms, restaurant, pool, gym and spa.', href: 'https://kabalegaresort.com/kabalega-resort-hoima/', action: 'View rooms & contact resort', kind: 'Resort' },
      { name: 'Hoima Resort Hotel', city: 'Hoima', detail: 'Suites, self-contained rooms, restaurants, bars and conference facilities.', href: 'https://hoimaresorthotel.co.ug/reservation/', action: 'Open reservation form', kind: 'Hotel' },
      { name: 'Uganda Tourism Board – Licensed accommodation', city: 'Uganda', detail: 'Official register to discover additional licensed hotels, lodges and guest houses.', href: 'https://utb.go.ug/licensed-facilities/', action: 'Browse licensed properties', kind: 'Official directory' },
      { name: 'Lake Bunyonyi Eco Resort', city: 'Kabale District · Lake Bunyonyi', detail: 'Island-side cottages, lake views, canoe rides, nature walks and honeymoon packages.', href: 'https://www.lakebunyonyiecoresort.com/en/', action: 'Explore cottages & enquire', kind: 'Lakeside eco resort' },
      { name: 'Birdnest Resort – Lake Bunyonyi', city: 'Kabale District · Lake Bunyonyi', detail: 'Boutique lakeside resort with restaurant, island scenery and access to canoe and birding experiences.', href: 'https://www.birdnestresort.com/', action: 'Visit resort & enquire', kind: 'Boutique resort' },
      { name: 'White Horse Inn', city: 'Kabale Municipality · Kabale District', detail: 'Established hotel base in Kabale for Lake Bunyonyi, Kigezi highlands and southwest Uganda trips.', href: 'https://www.google.com/maps/search/?api=1&query=White+Horse+Inn+Kabale+Uganda', action: 'View location & contact', kind: 'Hotel' },
      { name: 'Mweya Safari Lodge', city: 'Kasese District · Queen Elizabeth National Park', detail: 'High-end safari lodge on the Mweya Peninsula with wildlife viewing and Kazinga Channel experiences.', href: 'https://www.mweyalodge.com/', action: 'Explore lodge & reservations', kind: 'Luxury safari lodge' },
      { name: 'Ihamba Lakeside Safari Lodge', city: 'Kasese District · Queen Elizabeth region', detail: 'Lakeside safari lodge with game-drive and park-experience access. Confirm current operating details directly.', href: 'https://www.ihambasafarilodge.com/', action: 'Visit lodge & enquire', kind: 'Safari lodge' },
      { name: 'Kikorongo Safari Lodge', city: 'Kasese District · Queen Elizabeth region', detail: 'Safari cottages and access to boat rides, game drives and nearby nature experiences.', href: 'https://kikorongosafarilodge.com/', action: 'Explore lodge & enquire', kind: 'Safari lodge' },
      { name: 'Lake Munyanyange Caves Lodge', city: 'Kasese District · Katwe-Kabatoro', detail: 'Nature-focused lodge inside Queen Elizabeth National Park with lake and Rwenzori views, dining and safari activities.', href: 'https://www.lakemunyanyangecaveslodge.com/', action: 'Explore stay & safari experiences', kind: 'Luxury nature lodge' },
      { name: 'Hotel Margherita', city: 'Kasese · foothills of Rwenzori', detail: 'Hotel at the foot of the Rwenzori Mountains, suitable as a base for mountain and regional travel.', href: 'https://www.hotel-margherita.com/', action: 'View rooms & contact', kind: 'Mountain hotel' },
      { name: 'Emburara Farm Lodge', city: 'Mbarara City · Mbarara–Ibanda Road', detail: 'High-end eco-luxury lodge with cottages, spa, restaurant, Ankole longhorn cattle experiences and event facilities.', href: 'https://www.emburarafarmlodge.com/', action: 'Explore rooms, spa & packages', kind: 'Eco-luxury farm lodge' },
      { name: 'Lake View Resort Hotel', city: 'Mbarara City', detail: 'Resort hotel with accommodation, swimming, dining and conference facilities.', href: 'https://www.lakeviewresorthotel.co.ug/', action: 'View hotel & contact', kind: 'Resort hotel' },
      { name: 'Igongo Country Hotel & Cultural Centre', city: 'Mbarara District · Biharwe', detail: 'Hotel and cultural destination combining accommodation, Ankole heritage museum, restaurant, gardens and crafts.', href: 'https://www.igongo.co.ug/', action: 'Explore hotel & cultural centre', kind: 'Heritage hotel' },
      { name: 'Kyenjojo accommodation search', city: 'Kyenjojo District', detail: 'Find current guest houses and accommodation around Kyenjojo town. FANLINK will add individually verified premium properties as they are onboarded.', href: 'https://www.google.com/maps/search/?api=1&query=hotels+lodges+Kyenjojo+Uganda', action: 'Find accommodation in Kyenjojo', kind: 'Local accommodation directory' },
      { name: 'Bundibugyo accommodation search', city: 'Bundibugyo District', detail: 'Find local accommodation near Bundibugyo town and Semuliki National Park; confirm road and property conditions before travel.', href: 'https://www.google.com/maps/search/?api=1&query=lodges+hotels+Bundibugyo+Uganda', action: 'Find accommodation in Bundibugyo', kind: 'Local accommodation directory' },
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
      { name: 'Trek Rwenzori Tours', city: 'Fort Portal · Rukidi III Street', detail: 'Local operator offering hotel and airport transfers, car hire, primate tours and Rwenzori trekking.', href: 'https://www.trekrwenzori.com/', action: 'Request transport or tour', kind: 'Local transport & tours' },
      { name: 'Easy Duke Special Car Hire & Safaris', city: 'Fort Portal · Kamwenge Road', detail: 'Local car hire and self-drive options with guided trips around Western Uganda. Confirm pickup point and vehicle availability by phone.', href: 'tel:+256783092936', action: 'Call +256 783 092936', kind: 'Car hire' },
      { name: 'Travel With Oscar', city: 'Fort Portal · Lugard Road', detail: 'Local private taxi and point-to-point transfers. Confirm vehicle capacity, route and fare before travel.', href: 'tel:+256761764362', action: 'Call +256 761 764362', kind: 'Private transfers' },
      { name: 'Rent 4x4 Car Uganda', city: 'Fort Portal & Western Uganda', detail: 'Self-drive and chauffeur-driven 4x4 hire for Kibale, crater lakes and western Uganda routes.', href: 'https://www.rent4x4caruganda.com/destinations/fort-portal.html', action: 'Compare vehicles & request quote', kind: '4x4 car hire' },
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
      { name: 'Dutchess Hotel & Restaurant', city: 'Fort Portal · Mugurusi Road', detail: 'Boutique hotel restaurant with terrace and garden dining, pizza, international and local dishes. Call for group reservations.', href: 'tel:+256704879474', action: 'Call +256 704 879474', kind: 'Restaurant & café' },
      { name: "Everybody's Kitchen (EBK)", city: 'Fort Portal · Mugurusi Road', detail: 'Popular café and restaurant for coffee, ice cream and African and international dishes.', href: 'tel:+256709729438', action: 'Call +256 709 729438', kind: 'Café & restaurant' },
      { name: 'Gardens Restaurant, Café & Art Gallery', city: 'Fort Portal · Kabundaire Road', detail: 'Restaurant and café with an art-gallery setting, convenient for travellers and group meals.', href: 'tel:+256483422090', action: 'Call +256 483 422090', kind: 'Restaurant' },
      { name: 'Capital One Hotel Restaurant', city: 'Fort Portal', detail: 'Local-food restaurant known for Tooro and Ugandan dishes. Call ahead for group seating and menu details.', href: 'tel:+256786037209', action: 'Call +256 786 037209', kind: 'Local Ugandan food' },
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
      { name: 'Mandela National Stadium (Namboole)', city: 'Namboole · Kira Municipality · Wakiso District', detail: 'Uganda national-team stadium and one of the confirmed AFCON 2027 venues. Use the official stadium location and verify event access, gates and match-day arrangements before travelling.', href: 'https://www.google.com/maps/search/?api=1&query=Mandela+National+Stadium+Namboole+Uganda', action: 'Open stadium location in Google Maps', kind: 'Match stadium' },
      { name: 'Hoima City Stadium', city: 'Mparo Division · Hoima City · Western Uganda', detail: 'New national-standard stadium in Hoima and one of the confirmed AFCON 2027 venues. Check the event organiser for match schedule, gate allocation and access updates.', href: 'https://www.google.com/maps/search/?api=1&query=Hoima+City+Stadium+Hoima+Uganda', action: 'Open stadium location in Google Maps', kind: 'Match stadium' },
      { name: 'Akii-Bua Olympic Stadium', city: 'Lira City · Northern Uganda', detail: 'Named in honour of Olympic champion John Akii-Bua and included among Uganda’s AFCON 2027 host venues. Confirm current venue readiness and event access before making travel plans.', href: 'https://www.google.com/maps/search/?api=1&query=Akii+Bua+Olympic+Stadium+Lira+Uganda', action: 'Open stadium location in Google Maps', kind: 'Match stadium' },
      { name: 'Kampala Tourism Portal', city: 'Kampala', detail: 'Official city guide to heritage sites, culture, nightlife, theatres, bars and local experiences.', href: 'https://visitkampala.kcca.go.ug/', action: 'Explore Kampala experiences', kind: 'City experiences' },
      { name: 'Uganda Ministry of Tourism – Tourism E-Directory', city: 'Uganda', detail: 'Searchable catalogue of licensed tourism businesses, tour operators and activities.', href: 'https://www.tourism.go.ug/services/tourism-e-directory/', action: 'Find licensed tour operators', kind: 'Official directory' },
      { name: 'Uganda Tourism Board – Licensed facilities', city: 'Uganda', detail: 'Check licensed accommodation and tourism providers before making arrangements.', href: 'https://utb.go.ug/licensed-facilities/', action: 'Verify a provider', kind: 'Official register' },
      { name: 'Kabarole Tours', city: 'Fort Portal · Western Uganda', detail: 'Fort Portal-based eco-tour operator for Kibale chimpanzees, gorilla safaris, birding, crater lakes and cultural tours.', href: 'https://www.kabarole-tours.com/en/', action: 'Browse tours & request itinerary', kind: 'Tour operator' },
      { name: 'Trek Rwenzori Tours – Day Trips', city: 'Fort Portal', detail: 'Guided crater-lake circuits, chimpanzee tracking, Amabere Caves, Tooro cultural tours and Rwenzori hikes.', href: 'https://www.trekrwenzori.com/day-trips', action: 'Explore day trips', kind: 'Guided experiences' },
      { name: 'Fort Heights Homestay – Activities', city: 'Fort Portal', detail: 'Local itineraries covering Amabere Caves, crater lakes, Semuliki, Kibale and community experiences.', href: 'https://fort-heights.com/our-services/', action: 'Explore local activities', kind: 'Local experiences' },
      { name: 'Kalitusi Backpackers – Tours & Rentals', city: 'Fort Portal · Kagote', detail: 'Guided local tours, bicycle and 4x4 hire, airport pickup and a small gift shop with local products.', href: 'https://kalitusibackpackers.wixsite.com/mysite-1/services-4', action: 'View tours, rentals & gifts', kind: 'Tours & rentals' },
      { name: 'Isunga Cultural Community Tours', city: 'Fort Portal · Kibale area', detail: 'Community-based experiences, village visits, nature walks and cultural activities near Kibale.', href: 'tel:+256704282642', action: 'Call +256 704 282642', kind: 'Community tourism' },
      { name: 'Jobern Hotel – Hoima surroundings', city: 'Hoima · Bunyoro', detail: 'Use the hotel as a base for exploring Murchison Falls, Kibiro heritage and Bunyoro royal sites.', href: 'https://jobernhotel.com/', action: 'Explore local experiences', kind: 'Local experiences' },
      { name: 'Kabalega Resorts – Tours & facilities', city: 'Hoima region', detail: 'Resort stay with on-site leisure and tour services in the Hoima–Masindi area.', href: 'https://kabalegaresort.com/', action: 'Explore resort activities', kind: 'Leisure & tours' },
      { name: 'Katoosa Martyrs Catholic Shrine', city: 'Kyenjojo District · Katoosa Parish', detail: 'Nationally recognised faith and heritage site associated with Uganda Martyr St. Adolf Tibeyalirwa Ludigo. Development works were launched in 2026; check visitor access before travelling.', href: 'https://www.tourism.go.ug/news/tourism-ministry-delivers-on-pledge-launches-development-of-katoosa-martyrs-site/', action: 'Read official tourism update', kind: 'Faith & heritage tourism' },
      { name: 'Katonga Wildlife Reserve', city: 'Kyenjojo & Kamwenge Districts', detail: '207 km² savannah and wetland reserve managed by Uganda Wildlife Authority, with guided nature and wildlife experiences. Access arrangements should be confirmed with UWA.', href: 'https://ugandawildlife.org/wildlifereserves/katonga/', action: 'Explore reserve information', kind: 'Wildlife reserve' },
      { name: 'Rwenzori Mountains National Park', city: 'Kasese District · Rwenzori foothills', detail: 'UNESCO-listed mountain landscape with trekking routes, alpine vegetation, waterfalls and high-altitude scenery.', href: 'https://ugandawildlife.org/national-parks/rwenzori-mountains-national-park/', action: 'Explore park & trekking information', kind: 'Mountain trekking' },
      { name: 'Queen Elizabeth National Park', city: 'Kasese District · Mweya & Kazinga Channel', detail: 'Wildlife safaris, birding, crater-lake landscapes and boat cruises on the Kazinga Channel. Some park sectors extend into neighbouring districts.', href: 'https://ugandawildlife.org/national-parks/queen-elizabeth-national-park/', action: 'Explore national park', kind: 'Wildlife safari' },
      { name: 'Kazinga Channel Boat Cruise', city: 'Kasese District · Queen Elizabeth National Park', detail: 'Boat-based wildlife viewing along the channel connecting Lake Edward and Lake George; book through an authorised operator.', href: 'https://www.queenelizabethgamepark.com/activities/', action: 'Explore boat cruise options', kind: 'Boat safari' },
      { name: 'Lake Katwe Salt Works', city: 'Kasese District · Katwe-Kabatoro', detail: 'Cultural and industrial heritage experience around traditional salt extraction at Lake Katwe.', href: 'https://www.kasese.go.ug/tour-destinations/', action: 'View Kasese district tourism guide', kind: 'Community & industrial heritage' },
      { name: 'Kilembe Mines Heritage', city: 'Kasese District · Kilembe', detail: 'Mining heritage and mountain foothill scenery; visits require confirmation with site operators and local authorities.', href: 'https://www.kasese.go.ug/tour-destinations/', action: 'Explore Kasese tourism guide', kind: 'Industrial heritage' },
      { name: 'Kasese Hot Springs – Kiwa & Ribwe Ryathumba', city: 'Kasese District', detail: 'Community hot-spring destinations with cultural experiences. Follow local guidance and use designated visitor areas.', href: 'https://www.kasese.go.ug/tour-destinations/', action: 'View official district destinations', kind: 'Nature & culture' },
      { name: 'Lake Bunyonyi', city: 'Kabale District · Kigezi', detail: 'Deep highland lake with island scenery, canoe trips, birding and lakeside stays.', href: 'https://kabale.go.ug/visit', action: 'Explore Kabale tourism guide', kind: 'Lake & nature' },
      { name: 'Punishment Island (Akampene)', city: 'Kabale District · Lake Bunyonyi', detail: 'Small island with a difficult historical legacy; visit respectfully with a local guide.', href: 'https://kabale.go.ug/visit', action: 'Read Kabale visitor information', kind: 'Historical site' },
      { name: 'Ihimba Hot Springs', city: 'Kabale District · Rubaya', detail: 'Hot springs along the Kabale–Katuna road, about 8 km south of Kabale town.', href: 'https://kabale.go.ug/visit/hot-springs', action: 'View district hot springs guide', kind: 'Geothermal attraction' },
      { name: 'Bwindi Impenetrable National Park', city: 'Nearby · Kanungu District', detail: 'Mountain gorilla trekking and forest biodiversity. This park is outside Kabale District; Kabale is one possible regional travel base.', href: 'https://ugandawildlife.org/national-parks/bwindi-impenetrable-national-park/', action: 'Explore UWA park information', kind: 'Gorilla trekking · nearby' },
      { name: 'Amabere Ga Nyinamwiru Caves', city: 'Fort Portal City · Nyakasura', detail: 'Limestone cave formations, waterfalls, folklore and viewpoints over the crater-lake landscape.', href: 'https://fortportalcity.go.ug/who-we-are/', action: 'Explore Fort Portal attractions', kind: 'Nature & cultural heritage' },
      { name: 'Tooro Kingdom Palace (Karuzika)', city: 'Fort Portal City', detail: 'Royal seat of the Tooro Kingdom on Karuziika Hill with panoramic city views and cultural significance.', href: 'https://fortportalcity.go.ug/history-of-fortportal/', action: 'Explore Tooro heritage', kind: 'Royal heritage' },
      { name: 'Karambi Royal Tombs', city: 'Kabarole District · near Fort Portal', detail: 'Royal burial site of former Tooro kings and an important cultural heritage stop.', href: 'https://www.kabarole.go.ug/visit', action: 'Explore Kabarole district guide', kind: 'Royal heritage' },
      { name: 'Kibale National Park – Chimpanzee Tracking', city: 'Kabarole District · Kibale', detail: 'Renowned primate forest with chimpanzee tracking and guided nature walks; permits and activity times must be booked through UWA.', href: 'https://ugandawildlife.org/national-parks/kibale-national-park/', action: 'Explore UWA park information', kind: 'Primate experience' },
      { name: 'Lake Nkuruba Nature Reserve', city: 'Kabarole District · crater lakes', detail: 'Forested crater lake and community nature reserve with walks and birdlife.', href: 'https://www.google.com/maps/search/?api=1&query=Lake+Nkuruba+Nature+Reserve+Uganda', action: 'Find reserve & visitor information', kind: 'Crater lake & nature' },
      { name: 'Bigodi Wetland Sanctuary', city: 'Near Kibale · Kamwenge District', detail: 'Community-led wetland walks and birding near Kibale National Park. The sanctuary is outside Fort Portal City and should be mapped to its actual local district.', href: 'https://www.kibalechimplodge.com/bigodi-wetland-sanctuary/', action: 'Explore wetland walks', kind: 'Community ecotourism' },
      { name: 'Semuliki National Park', city: 'Bundibugyo District · Semuliki Valley', detail: 'Lowland tropical rainforest with Central African species, birding, primates and striking geothermal features.', href: 'https://ugandawildlife.org/national-parks/semuliki-national-park/', action: 'Explore UWA park information', kind: 'Rainforest & wildlife' },
      { name: 'Sempaya Hot Springs', city: 'Bundibugyo District · Semuliki National Park', detail: 'The park’s famous geothermal springs, reached by a guided forest walk. The water is dangerously hot; never touch or enter the pools.', href: 'https://www.visitsemuliki.com/places/sempaya-hot-springs/', action: 'Explore Sempaya visitor guide', kind: 'Geothermal attraction' },
      { name: 'Bwamba Escarpment Scenic Route', city: 'Bundibugyo District', detail: 'Dramatic descent from the Rwenzori foothills into the Semuliki Valley, with broad views and roadside scenery. Check road conditions before travel.', href: 'https://www.google.com/maps/search/?api=1&query=Bwamba+Escarpment+Bundibugyo+Uganda', action: 'View route on map', kind: 'Scenic drive' },
      { name: 'Igongo Cultural Centre', city: 'Mbarara District · Biharwe', detail: 'Ankole heritage museum, traditional culture exhibits, sculpture gardens, restaurant, crafts and accommodation.', href: 'https://www.igongo.co.ug/', action: 'Explore cultural centre', kind: 'Culture & heritage' },
      { name: 'Ankole Farm Experience at Emburara', city: 'Mbarara City · Mbarara–Ibanda Road', detail: 'Guided experiences around Ankole longhorn cattle, farm life, local food and conservation at an eco-luxury lodge.', href: 'https://www.emburarafarmlodge.com/', action: 'Explore farm experiences', kind: 'Culture & farm tourism' },
      { name: 'Lake Mburo National Park', city: 'Nearby · Kiruhura District', detail: 'Wildlife safaris, walking, cycling and boat experiences. The park is in Kiruhura District, not Mbarara; Mbarara is a regional stopover.', href: 'https://ugandawildlife.org/national-parks/lake-mburo-national-park/', action: 'Explore UWA park information', kind: 'Wildlife safari · nearby' },
      { name: 'Official tourism and licensed providers', city: 'Uganda', detail: 'Before paying, verify tour operators, park permits, accommodation licences and visitor arrangements through official tourism sources.', href: 'https://utb.go.ug/licensed-facilities/', action: 'Check licensed tourism facilities', kind: 'Official visitor resource' },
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
      { name: 'Mpanga Market', city: 'Fort Portal · Fort Portal–Kampala Road', detail: 'Large public market for fresh produce, everyday goods and an authentic local shopping experience.', href: 'https://www.google.com/maps/search/?api=1&query=Mpanga+Market+Fort+Portal+Uganda', action: 'Find market on map', kind: 'Local market' },
      { name: 'Andrew & Brothers Supermarket', city: 'Fort Portal · Lugard Road', detail: 'Central supermarket for groceries, imported food, drinks and everyday essentials.', href: 'https://www.google.com/maps/search/?api=1&query=Andrew+and+Brothers+Supermarket+Fort+Portal+Uganda', action: 'Find supermarket on map', kind: 'Supermarket' },
      { name: 'Active Supermarket', city: 'Fort Portal · Lugard Road', detail: 'Convenient grocery and household shopping in central Fort Portal.', href: 'https://www.google.com/maps/search/?api=1&query=Active+Supermarket+Fort+Portal+Uganda', action: 'Find supermarket on map', kind: 'Supermarket' },
      { name: 'Kalitusi Gift Shop', city: 'Fort Portal · Kagote', detail: 'Local coffee, jam, kitenge textiles, jewellery, recycled-glass gifts, herbs and souvenirs.', href: 'https://kalitusibackpackers.wixsite.com/mysite-1/services-4', action: 'Explore local gifts', kind: 'Local crafts & gifts' },
      { name: 'Jumia Uganda', city: 'Online · Uganda', detail: 'Online marketplace for electronics, fashion, home essentials and everyday shopping.', href: 'https://www.jumia.ug/', action: 'Shop online', kind: 'Online marketplace' },
      { name: 'Sefbuy', city: 'Online · Uganda', detail: 'Online shopping across electronics, fashion, home, supermarket and beauty categories.', href: 'https://sefbuy.com/', action: 'Shop online', kind: 'Online marketplace' },
      { name: 'Qualiworth', city: 'Kampala · Online', detail: 'Online grocery, supermarket, home and lifestyle shopping with branch selection.', href: 'https://qualiworth.com/', action: 'Browse products', kind: 'Online supermarket' },
    ],
  },
};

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
  const liveListings = useMemo(() => listings.filter(item => belongsToSection(item, section)), [listings, section]);

  useEffect(() => {
    let active = true;
    const api = process.env.NEXT_PUBLIC_API_URL ?? '';
    fetch(`${api}/api/catalog/listings?limit=50&page=1`, { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? 'Unable to load verified FANLINK businesses.');
        return data as { items?: LiveListing[] };
      })
      .then(data => { if (active) setListings(data.items ?? []); })
      .catch(error => { if (active) setListingError(error instanceof Error ? error.message : 'Unable to load live businesses.'); })
      .finally(() => { if (active) setLoadingListings(false); });
    return () => { active = false; };
  }, []);

  return <SupporterAccessGate><main className="app-page destination-page">
    <header className="topbar"><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><nav><Link href="/discover">Discover</Link><Link href="/map">Explore map</Link><Link href="/dashboard/bookings">My bookings</Link><Link href="/business/register">For businesses</Link><Link className="nav-cta" href="/login">Sign in</Link></nav></header>
    <section className="page-hero"><p className="eyebrow">FANLINK AFRICA · {section.toUpperCase()}</p><h1>{directory.title}</h1><p>{directory.intro}</p></section>
    <nav className="directory-tabs" aria-label="Explore categories">{keys.map(key => <Link key={key} className={key === section ? 'selected' : ''} href={key === 'experience' ? '/experience' : '/' + key}>{key === 'experience' ? 'Experience' : key[0].toUpperCase() + key.slice(1)}</Link>)}</nav>
    <section className="directory-content">
      <div className="directory-heading"><div><p className="eyebrow">BOOK DIRECT THROUGH FANLINK</p><h2>Verified businesses on FANLINK</h2><p>Choose a live business offer to open its details, check availability and place a reservation without leaving FANLINK.</p></div><span>{liveListings.length} bookable listings</span></div>
      {loadingListings && <p className="notice" role="status">Loading verified businesses…</p>}
      {listingError && <p className="notice" role="alert">{listingError} You can retry from <Link href="/discover">Discover</Link>.</p>}
      {!loadingListings && !listingError && liveListings.length === 0 && <div className="empty-state"><h3>No verified {section} businesses are bookable on FANLINK yet.</h3><p>Businesses appear here after they are verified, activate a subscription and publish an offer. You can still browse the curated destination guide below.</p><Link className="text-link" href="/business/register">Own a business? Apply to join FANLINK →</Link></div>}
      <div className="directory-grid">{liveListings.map(item => <article className="directory-card" key={item.id}><div className="directory-card-top"><span>{item.category.name}</span><small>{item.business.city.name}{item.business.city.district?.name ? ` · ${item.business.city.district.name} District` : ''}</small></div><h3>{item.title}</h3><p>{item.description || `Published offer from ${item.business.displayName}.`}</p><p><strong>{item.business.displayName}</strong></p><p><strong>{item.currency} {(Number(item.priceMinor) / 10 ** (digits[item.currency] ?? 2)).toLocaleString()}</strong></p><Link href={`/discover/${item.id}`}>View business details & reserve →</Link></article>)}</div>
      <div className="directory-heading"><div><p className="eyebrow">DESTINATION GUIDE</p><h2>Featured places & providers</h2></div><span>{directory.places.length} guide entries</span></div>
      <div className="directory-grid">{directory.places.map(place => <article className="directory-card" key={place.name}><div className="directory-card-top"><span>{place.kind}</span><small>{place.city}</small></div><h3>{place.name}</h3><p>{place.detail}</p><a href={place.href} target="_blank" rel="noopener noreferrer">{place.action} <span aria-hidden="true">↗</span></a></article>)}</div>
      <aside className="directory-note"><strong>Booking and safety note</strong><p>{directory.guidance}</p><p>FANLINK reservations are available for published listings above. Selecting “View business details & reserve” opens the provider’s listing page and creates a reservation through FANLINK. Curated guide links below are external information/contact links and do not create FANLINK bookings. <Link href="/discover">Search all FANLINK listings</Link> or <Link href="/business/register">list a business</Link>.</p></aside>
    </section>
    <footer><Link className="brand" href="/">FANLINK<span>AFRICA</span></Link><small>Independent supporter marketplace. External provider links open in a new tab.</small></footer>
  </main></SupporterAccessGate>;
}
