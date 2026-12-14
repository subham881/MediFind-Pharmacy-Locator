import React, { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Clock3,
  Cross,
  Filter,
  HeartPulse,
  LocateFixed,
  MapPin,
  Menu,
  Navigation,
  Pill,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";

const initialPlaces = [
  {
    id: 1,
    name: "WellCare Pharmacy",
    area: "Park Street",
    address: "18 Park Street, Kolkata",
    lat: 22.5535,
    lng: 88.3522,
    rating: 4.8,
    reviews: 248,
    open: true,
    allDay: true,
    delivery: true,
    phone: "+91 98300 12001",
    distance: 1.2,
    tag: "Top rated",
    stock: ["Paracetamol", "Vitamin C", "Cetirizine", "ORS"],
  },
  {
    id: 2,
    name: "Apollo Pharmacy",
    area: "Camac Street",
    address: "7 Camac Street, Kolkata",
    lat: 22.5478,
    lng: 88.3537,
    rating: 4.6,
    reviews: 192,
    open: true,
    allDay: false,
    delivery: true,
    phone: "+91 98300 12002",
    distance: 1.8,
    tag: "Popular choice",
    stock: ["Paracetamol", "Dolo 650", "Antacid", "Bandage"],
  },
  {
    id: 3,
    name: "MedPlus",
    area: "Bhowanipore",
    address: "32 S P Mukherjee Road, Kolkata",
    lat: 22.5275,
    lng: 88.3438,
    rating: 4.5,
    reviews: 164,
    open: false,
    allDay: false,
    delivery: false,
    phone: "+91 98300 12003",
    distance: 3.4,
    tag: "Value store",
    stock: ["Vitamin C", "ORS", "First aid"],
  },
  {
    id: 4,
    name: "HealthHub Chemist",
    area: "Ballygunge",
    address: "11 Gariahat Road, Kolkata",
    lat: 22.5196,
    lng: 88.3652,
    rating: 4.7,
    reviews: 121,
    open: true,
    allDay: true,
    delivery: true,
    phone: "+91 98300 12004",
    distance: 4.1,
    tag: "Open 24 hours",
    stock: ["Paracetamol", "Cetirizine", "Insulin supplies", "ORS"],
  },
  {
    id: 5,
    name: "CityLife Medicals",
    area: "Esplanade",
    address: "5 Lenin Sarani, Kolkata",
    lat: 22.5626,
    lng: 88.3534,
    rating: 4.3,
    reviews: 87,
    open: true,
    allDay: false,
    delivery: false,
    phone: "+91 98300 12005",
    distance: 2.6,
    tag: "Quick pickup",
    stock: ["Dolo 650", "Antacid", "Bandage", "Vitamin C"],
  },
  {
    id: 6,
    name: "GreenCross Pharmacy",
    area: "Salt Lake",
    address: "BD Block, Sector 1, Kolkata",
    lat: 22.5867,
    lng: 88.4171,
    rating: 4.6,
    reviews: 109,
    open: true,
    allDay: false,
    delivery: true,
    phone: "+91 98300 12006",
    distance: 6.8,
    tag: "Home delivery",
    stock: ["Paracetamol", "ORS", "Cetirizine", "First aid"],
  },
];

function MapView({ places, selected, onSelect, userPosition }) {
  const mapRef = useRef(null),
    mapObj = useRef(null),
    markers = useRef([]);
  useEffect(() => {
    if (!mapRef.current || mapObj.current) return;
    mapObj.current = L.map(mapRef.current, { zoomControl: false }).setView(
      [22.5535, 88.3639],
      12,
    );
    L.control.zoom({ position: "bottomright" }).addTo(mapObj.current);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(mapObj.current);
    return () => {
      mapObj.current?.remove();
      mapObj.current = null;
    };
  }, []);
  useEffect(() => {
    if (!mapObj.current) return;
    markers.current.forEach((m) => m.remove());
    markers.current = [];
    const pin = (active) =>
      L.divIcon({
        className: "custom-pin-wrap",
        html: `<div class="map-pin ${active ? "active" : ""}"><span>✚</span></div>`,
        iconSize: [36, 44],
        iconAnchor: [18, 40],
      });
    places.forEach((p) => {
      const marker = L.marker([p.lat, p.lng], {
        icon: pin(p.id === selected),
      }).addTo(mapObj.current);
      marker.bindPopup(
        `<b>${p.name}</b><br>${p.area}<br>${p.open ? "Open now" : "Currently closed"} · ${p.rating} ★`,
      );
      marker.on("click", () => onSelect(p.id));
      markers.current.push(marker);
    });
    if (userPosition) {
      const user = L.circleMarker([userPosition.lat, userPosition.lng], {
        radius: 8,
        color: "#fff",
        weight: 3,
        fillColor: "#3978ed",
        fillOpacity: 1,
      }).addTo(mapObj.current);
      user.bindPopup("Your current location");
      markers.current.push(user);
      mapObj.current.setView([userPosition.lat, userPosition.lng], 13);
    }
  }, [places, selected, userPosition, onSelect]);
  return (
    <div className="map-shell">
      <div ref={mapRef} className="map-canvas" />
      <div className="map-legend">
        <span className="legend-dot pharmacy" /> Pharmacy{" "}
        <span className="legend-dot you" /> You
      </div>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All pharmacies"),
    [selected, setSelected] = useState(1);
  const [userPosition, setUserPosition] = useState(null),
    [notice, setNotice] = useState(""),
    [mobileMenu, setMobileMenu] = useState(false);
  const selectedPlace =
    initialPlaces.find((p) => p.id === selected) || initialPlaces[0];
  const filtered = useMemo(
    () =>
      initialPlaces.filter((p) => {
        const q = query.toLowerCase();
        const matches =
          !q ||
          [p.name, p.area, p.address, ...p.stock]
            .join(" ")
            .toLowerCase()
            .includes(q);
        const byFilter =
          filter === "All pharmacies" ||
          (filter === "Open now" && p.open) ||
          (filter === "24 hours" && p.allDay) ||
          (filter === "Home delivery" && p.delivery);
        return matches && byFilter;
      }),
    [query, filter],
  );
  useEffect(() => {
    if (filtered.length && !filtered.some((p) => p.id === selected))
      setSelected(filtered[0].id);
  }, [filtered, selected]);
  const locate = () => {
    if (!navigator.geolocation) {
      setNotice("Geolocation is not supported by this browser.");
      return;
    }
    setNotice("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setNotice("Your location is now shown on the map.");
      },
      () =>
        setNotice(
          "Location permission was not granted. You can still browse the demo pharmacies.",
        ),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  const choose = (id) => setSelected(id);
  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">
            <Cross size={21} />
          </span>
          <span>
            Medi<span>Find</span>
            <small>PHARMACY LOCATOR</small>
          </span>
        </a>
        <nav className={mobileMenu ? "nav open" : "nav"}>
          <a className="active" href="#explore">
            Find a pharmacy
          </a>
          <a href="#how">How it works</a>
          <a href="#about">About MediFind</a>
        </nav>
        <div className="top-actions">
          <button
            className="help-link"
            onClick={() =>
              setNotice(
                "MediFind demo: use search, filters, map pins and pharmacy cards to explore.",
              )
            }
          >
            Help center
          </button>
          <button
            className="profile-btn"
            onClick={() =>
              setNotice(
                "Welcome to MediFind! Sign-in is not enabled in this frontend demo.",
              )
            }
          >
            Guest user <span>G</span>
          </button>
        </div>
        <button className="menu-btn" onClick={() => setMobileMenu(!mobileMenu)}>
          <Menu />
        </button>
      </header>
      <main>
        <section className="hero" id="explore">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> YOUR HEALTH, CLOSER
            </div>
            <h1>
              Find the right care.
              <br />
              <em>Right around you.</em>
            </h1>
            <p>
              Discover trusted pharmacies nearby, check availability and get the
              essentials you need — without the extra search.
            </p>
            <div className="search-panel">
              <div className="search-icon">
                <Search size={20} />
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pharmacy, area or medicine…"
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  document
                    .getElementById("results")
                    .scrollIntoView({ behavior: "smooth" })
                }
              />
              <button
                onClick={() =>
                  document
                    .getElementById("results")
                    .scrollIntoView({ behavior: "smooth" })
                }
              >
                Search <ArrowUpRight size={17} />
              </button>
            </div>
            <button className="location-link" onClick={locate}>
              <LocateFixed size={17} /> Use my current location
            </button>
            {notice && (
              <div className="notice">
                {notice}
                <button onClick={() => setNotice("")}>
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="hero-trust">
              <span>
                <ShieldCheck size={16} /> Trusted listings
              </span>
              <span>
                <Clock3 size={16} /> Save time
              </span>
              <span>
                <HeartPulse size={16} /> Care made simple
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-glow" />
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="art-card card-top">
              <span className="mini-icon">
                <MapPin size={17} />
              </span>
              <div>
                <b>Care nearby</b>
                <small>Find pharmacies around you</small>
              </div>
              <span className="green-check">✓</span>
            </div>
            <div className="medical-circle">
              <div className="cross-large">
                <span />
                <span />
              </div>
              <div className="circle-label">HEALTH, WITHIN REACH</div>
            </div>
            <div className="art-card card-bottom">
              <div className="avatar-stack">
                <i>✚</i>
                <i>+</i>
                <i>✚</i>
              </div>
              <div>
                <b>Made for your peace of mind</b>
                <small>Search. Compare. Find care.</small>
              </div>
            </div>
            <div className="float-pill">
              <Pill size={18} /> Pharmacy finder
            </div>
          </div>
        </section>
        <section className="stats-row">
          <div>
            <strong>6</strong>
            <span>Demo pharmacies</span>
          </div>
          <div>
            <strong>
              4.6<span className="star">★</span>
            </strong>
            <span>Average rating</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>Care discovery</span>
          </div>
          <div className="stats-note">
            <BadgeCheck size={19} /> Built to make local healthcare easier
          </div>
        </section>
        <section className="explorer" id="results">
          <div className="section-heading">
            <div>
              <div className="eyebrow">EXPLORE NEAR YOU</div>
              <h2>Pharmacies around you</h2>
              <p>Browse nearby options and choose what works best.</p>
            </div>
            <button
              className="filter-button"
              onClick={() =>
                setFilter(
                  filter === "All pharmacies" ? "Open now" : "All pharmacies",
                )
              }
            >
              <SlidersHorizontal size={17} />{" "}
              {filter === "All pharmacies" ? "Quick filters" : "Clear filters"}
            </button>
          </div>
          <div className="filter-row">
            <div className="filter-tabs">
              {["All pharmacies", "Open now", "24 hours", "Home delivery"].map(
                (f) => (
                  <button
                    key={f}
                    className={filter === f ? "selected" : ""}
                    onClick={() => setFilter(f)}
                  >
                    {f === "Open now" && <span className="status-dot" />}
                    {f === "24 hours" && <Clock3 size={14} />}
                    {f === "Home delivery" && <Truck size={14} />}
                    {f}
                  </button>
                ),
              )}
            </div>
            <span className="result-count">{filtered.length} places found</span>
          </div>
          <div className="discovery-grid">
            <div className="results-list">
              {filtered.length ? (
                filtered.map((p) => (
                  <article
                    key={p.id}
                    className={`pharmacy-card ${selected === p.id ? "chosen" : ""}`}
                    onClick={() => choose(p.id)}
                  >
                    <div className="pharmacy-icon">
                      <Cross size={24} />
                    </div>
                    <div className="pharmacy-info">
                      <div className="pharmacy-title">
                        <h3>{p.name}</h3>
                        {p.id === 1 && (
                          <span className="verified">
                            <BadgeCheck size={13} /> Verified demo
                          </span>
                        )}
                      </div>
                      <p className="address">
                        <MapPin size={14} />
                        {p.address}
                      </p>
                      <div className="card-meta">
                        <span className="rating">
                          <Star size={14} fill="currentColor" />
                          {p.rating} <small>({p.reviews})</small>
                        </span>
                        <span className={p.open ? "open" : "closed"}>
                          <i />
                          {p.open ? "Open now" : "Closed"}
                        </span>
                        <span>{p.distance.toFixed(1)} km*</span>
                      </div>
                      <div className="card-tags">
                        {p.allDay && <span>24 hours</span>}
                        {p.delivery && <span>Home delivery</span>}
                        <span>{p.tag}</span>
                      </div>
                    </div>
                    <button
                      className="card-arrow"
                      aria-label={`Select ${p.name}`}
                    >
                      <ArrowUpRight size={18} />
                    </button>
                  </article>
                ))
              ) : (
                <div className="empty">
                  <Search size={30} />
                  <b>No pharmacies found</b>
                  <span>Try another medicine, area or filter.</span>
                  <button
                    onClick={() => {
                      setQuery("");
                      setFilter("All pharmacies");
                    }}
                  >
                    Reset search
                  </button>
                </div>
              )}
              <p className="demo-note">
                *Distances are sample values for this project demo. Pharmacy
                listings and stock are illustrative, not live-verified.
              </p>
            </div>
            <div className="map-column">
              <div className="map-header">
                <div>
                  <b>Explore map</b>
                  <span>
                    <span className="live-dot" /> Interactive locations
                  </span>
                </div>
                <button onClick={locate}>
                  <Navigation size={15} /> Locate me
                </button>
              </div>
              <MapView
                places={filtered}
                selected={selected}
                onSelect={choose}
                userPosition={userPosition}
              />
              <div className="map-footer">
                <MapPin size={15} /> Select a pin or pharmacy card to view
                details
              </div>
            </div>
          </div>
        </section>
        <section className="detail-section">
          <div className="detail-copy">
            <div className="eyebrow">YOUR SELECTED PHARMACY</div>
            <h2>{selectedPlace.name}</h2>
            <p>{selectedPlace.address}</p>
            <div className="detail-facts">
              <span>
                <Star size={16} fill="currentColor" /> {selectedPlace.rating}{" "}
                rating
              </span>
              <span>
                <Clock3 size={16} />
                {selectedPlace.allDay
                  ? "Open 24 hours"
                  : selectedPlace.open
                    ? "Open now"
                    : "Currently closed"}
              </span>
              <span>
                <Truck size={16} />
                {selectedPlace.delivery ? "Delivery available" : "Pickup"}
              </span>
            </div>
            <div className="stock-box">
              <b>Common items listed</b>
              <div>
                {selectedPlace.stock.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
              <small>
                Illustrative sample only — confirm medicine availability
                directly with the pharmacy.
              </small>
            </div>
          </div>
          <div className="contact-card">
            <div className="contact-icon">
              <Activity size={23} />
            </div>
            <h3>Need to contact them?</h3>
            <p>
              Call ahead to confirm opening hours and medicine availability.
            </p>
            <a href={`tel:${selectedPlace.phone.replaceAll(" ", "")}`}>
              <span>Call pharmacy</span>
              <ArrowUpRight size={17} />
            </a>
            <small>{selectedPlace.phone}</small>
          </div>
        </section>
        <section className="how-section" id="how">
          <div className="eyebrow">SIMPLE BY DESIGN</div>
          <h2>Care is closer than you think.</h2>
          <div className="steps">
            <div>
              <span>01</span>
              <Search />
              <h3>Search nearby</h3>
              <p>Enter a pharmacy, medicine or area to get started.</p>
            </div>
            <div>
              <span>02</span>
              <MapPin />
              <h3>Compare options</h3>
              <p>Explore locations, opening status and services.</p>
            </div>
            <div>
              <span>03</span>
              <HeartPulse />
              <h3>Connect with care</h3>
              <p>Choose a pharmacy and call to confirm details.</p>
            </div>
          </div>
        </section>
      </main>
      <footer id="about">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">
            <Cross size={19} />
          </span>
          <span>
            Medi<span>Find</span>
            <small>PHARMACY LOCATOR</small>
          </span>
        </a>
        <p>Making local pharmacy discovery feel simple.</p>
        <span className="copyright">
          © 2026 MediFind · College project demo
        </span>
      </footer>
    </div>
  );
}
