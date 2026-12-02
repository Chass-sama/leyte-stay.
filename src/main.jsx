
import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { hotels } from "./hotels";
import "./style.css";

// Function declaration for checking valid travel dates
function isValidStayDates(checkIn, checkOut) {
  return Boolean(checkIn && checkOut && checkOut > checkIn);
}

function Header({ onExplore }) {
  return (
    <header className="header">
      <a className="brand" href="#" aria-label="Leyte Stay home">
        <span className="brand-mark">L</span>
        <span>
          Leyte<span className="brand-light">Stay</span>
          <small>DISCOVER • REST • REPEAT</small>
        </span>
      </a>

      <nav aria-label="Main navigation">
        <a href="#stays">Find stays</a>
        <a href="#destinations">Destinations</a>
        <a href="#about">About</a>
      </nav>

      <button className="nav-cta" onClick={onExplore}>
        Explore stays <span>↗</span>
      </button>
    </header>
  );
}

function HotelCard({
  hotel,
  onDetails,
  distance,
  saved,
  onToggleSave
}) {
  const rating = Number(hotel.rating);
  const hasRating = Number.isFinite(rating) && rating > 0;

  return (
    <article className={`hotel-card ${hotel.id % 2 === 0 ? "hotel-card-reverse" : ""}`}>
      <div className="card-image">
        <img
          src={hotel.image}
          alt={`Accommodation at ${hotel.name}`}
          loading="lazy"
        />
        <span className="tag">{hotel.tag}</span>
        <span className="image-index">{String(hotel.id).padStart(2, "0")} <i>／</i> LEYTE STAYS</span>
        <button
          className={`heart ${saved ? "saved" : ""}`}
          aria-label={`${saved ? "Unsave" : "Save"} ${hotel.name}`}
          aria-pressed={saved}
          title={saved ? "Remove saved stay" : "Save this stay"}
          onClick={() => onToggleSave(hotel.id)}
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>

      <div className="card-body">
        <div className="card-kicker">{hotel.town} <span>·</span> {hotel.type}</div>
        <h3>{hotel.name}</h3>

        <div className="rating-row" aria-label={hasRating ? `Rated ${rating} out of 5 on ${hotel.ratingSource || "review listing"}` : "No verified rating available"}>
          {hasRating ? (
            <>
              <span className="rating-number">{rating.toFixed(1)}</span>
              <span className="rating-stars" aria-hidden="true">{"★".repeat(Math.floor(rating))}{rating % 1 >= 0.5 ? "★" : "☆"}{"☆".repeat(Math.max(0, 4 - Math.floor(rating) - (rating % 1 >= 0.5 ? 1 : 0)))} </span>
              <span className="rating-source">{hotel.ratingSource || "Review rating"}</span>
            </>
          ) : (
            <span className="rating-unavailable">Rating not verified</span>
          )}
        </div>

        <p className="address"><span aria-hidden="true">⌖</span> {hotel.area}</p>
        <p className="desc">{hotel.desc}</p>

        <div className="card-foot">
          <div className="price-info">
            <strong>{hotel.price}</strong>
            <small>{distance != null ? `About ${distance.toFixed(1)} km away` : "Rates and availability vary"}</small>
          </div>
          <button className="outline-btn" onClick={() => onDetails(hotel)}>
            View details <span>↗</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function DetailsModal({ hotel, onClose }) {
  if (!hotel) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={e =>
        e.target === e.currentTarget && onClose()
      }
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close details"
        >
          ×
        </button>

        <img
          className="modal-photo"
          src={hotel.image}
          alt={`Hotel atmosphere for ${hotel.name}`}
        />

        <div className="modal-content">
          <span className="eyebrow">
            {hotel.town} · {hotel.type}
          </span>

          <h2 id="modal-title">{hotel.name}</h2>

          {Number(hotel.rating) > 0 ? (
            <div className="modal-rating">
              <span className="rating-stars" aria-hidden="true">{"★".repeat(Math.floor(Number(hotel.rating)))}{Number(hotel.rating) % 1 >= 0.5 ? "★" : "☆"}{"☆".repeat(Math.max(0, 4 - Math.floor(Number(hotel.rating)) - (Number(hotel.rating) % 1 >= 0.5 ? 1 : 0)))}</span>
              <strong>{Number(hotel.rating).toFixed(1)} / 5</strong>
              <span>{hotel.ratingSource || "Review listing"}</span>
            </div>
          ) : (
            <p className="rating-unavailable">No verified public rating currently listed.</p>
          )}

          <p>{hotel.desc}</p>

          <div className="detail-line">
            <span>Address</span>
            <b>{hotel.address}</b>
          </div>

          <div className="detail-line">
            <span>Website / contact</span>
            <b>Official or map listing</b>
          </div>

          <p className="notice">
            This is an independent hotel discovery demo.
            Room availability, prices, policies and booking
            confirmation are controlled by the property.
            Check the details directly before making plans.
          </p>

          <a
            className="primary-btn full"
            href={hotel.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Continue to hotel website <span>↗</span>
          </a>

          <a
            className="map-link"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              hotel.name + " " + hotel.address
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open location in Google Maps ↗
          </a>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [town, setTown] = useState("All Leyte");
  const [sort, setSort] = useState("featured");

  const [nearby, setNearby] = useState(false);
  const [coords, setCoords] = useState(null);

  const [locationMessage, setLocationMessage] = useState(
    "Location is off. You can search by town instead."
  );

  const [activeHotel, setActiveHotel] = useState(null);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");

  const [submitted, setSubmitted] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");

  const [theme, setTheme] = useState(false);
  const [savedIds, setSavedIds] = useState([]);

  const toggleSaved = id => {
    setSavedIds(current =>
      current.includes(id)
        ? current.filter(savedId => savedId !== id)
        : [...current, id]
    );
  };

  const distanceKm = (a, b) => {
    const rad = n => n * Math.PI / 180;

    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lng - a.lng);

    const x =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.lat)) *
        Math.cos(rad(b.lat)) *
        Math.sin(dLon / 2) ** 2;

    return (
      6371 *
      2 *
      Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
    );
  };

  const results = useMemo(() => {
    let list = hotels.filter(h => {
      const matchesTown =
        town === "All Leyte" || h.town === town;

      const haystack =
        `${h.name} ${h.town} ${h.area} ${h.type}`.toLowerCase();

      return (
        matchesTown &&
        haystack.includes(query.toLowerCase().trim())
      );
    });

    if (nearby && coords) {
      list = [...list].sort(
        (a, b) => distanceKm(coords, a) - distanceKm(coords, b)
      );
    } else if (sort === "az") {
      list = [...list].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    } else if (sort === "town") {
      list = [...list].sort((a, b) =>
        a.town.localeCompare(b.town)
      );
    }

    return list;
  }, [query, town, sort, nearby, coords]);

  const useLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationMessage(
        "Your browser does not support location. Choose a town from the destination filter."
      );
      return;
    }

    setLocationMessage("Waiting for your permission…");

    navigator.geolocation.getCurrentPosition(
      pos => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });

        setNearby(true);
        setSort("featured");

        setLocationMessage(
          "Nearby sorting is on. Distances are approximate straight-line estimates."
        );
      },

      err => {
        setLocationMessage(
          err.code === 1
            ? "Location permission was not granted. You can still search by town."
            : "Could not get your location. Please search by town instead."
        );
      },

      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleSearch = e => {
    e.preventDefault();

    if (!isValidStayDates(checkIn, checkOut)) {
      setSubmitted(false);

      setValidationMessage(
        "Please choose a check-in date and a check-out date after check-in."
      );

      return;
    }

    setValidationMessage("");
    setSubmitted(true);

    document
      .getElementById("stays")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const explore = () => {
    document
      .getElementById("search-panel")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const townOptions = [
    "All Leyte",
    ...new Set(hotels.map(h => h.town))
  ];

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className={theme ? "app dark" : "app"}>
      <Header onExplore={explore} />

      <main>
        <section className="hero">
          <div className="hero-overlay"></div>

          <div className="hero-content">
            <div className="eyebrow hero-eyebrow">
              <span></span> YOUR ISLAND, YOUR STAY
            </div>

            <h1>
              Find your place
              <br />
              in <em>Leyte.</em>
            </h1>

            <p>
              From city hideaways to coastal escapes, discover
              stays across the island and make room for a little
              more wonder.
            </p>

            <button className="primary-btn" onClick={explore}>
              Explore stays <span>↓</span>
            </button>

            <div className="hero-note">
              <span>✦</span> Thoughtful stays. Local discoveries.
            </div>
          </div>

          <div className="hero-caption">
            EASTERN VISAYAS, PHILIPPINES
            <span>11°14′N 125°00′E</span>
          </div>
        </section>

        <section className="search-wrap" id="search-panel">
          <form
            className="search-panel"
            onSubmit={handleSearch}
            noValidate
          >
            <label className="search-field">
              <span>DESTINATION</span>
              <div>
                <span className="field-icon">⌖</span>
                <select
                  value={town}
                  onChange={e => setTown(e.target.value)}
                  aria-label="Choose destination"
                >
                  {townOptions.map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </label>

            <label className="search-field">
              <span>CHECK IN</span>
              <div>
                <span className="field-icon">▦</span>
                <input
                  type="date"
                  value={checkIn}
                  min={today}
                  required
                  onChange={e => {
                    setCheckIn(e.target.value);
                    setValidationMessage("");
                  }}
                  aria-label="Check-in date"
                />
              </div>
            </label>

            <label className="search-field">
              <span>CHECK OUT</span>
              <div>
                <span className="field-icon">▦</span>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || today}
                  required
                  onChange={e => {
                    setCheckOut(e.target.value);
                    setValidationMessage("");
                  }}
                  aria-label="Check-out date"
                />
              </div>
            </label>

            <label className="search-field guests">
              <span>GUESTS</span>
              <div>
                <span className="field-icon">♙</span>
                <select
                  value={guests}
                  onChange={e => setGuests(e.target.value)}
                  aria-label="Number of guests"
                >
                  {["1", "2", "3", "4", "5", "6+"].map(n => (
                    <option key={n} value={n}>
                      {n} guest{n === "1" ? "" : "s"}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <button className="search-btn" type="submit">
              Search stays <span>→</span>
            </button>
          </form>

          <div className="search-foot">
            <span
              role="status"
              aria-live="polite"
              style={{
                fontWeight: validationMessage ? 700 : 400
              }}
            >
              {validationMessage ||
                (submitted
                  ? "Destination selected. Dates and guest count are for planning; confirm availability with the property."
                  : "Plan your next Leyte escape.")}
            </span>

            <span>
              Booking is completed on each property's official website.
            </span>
          </div>
        </section>

        <section className="intro section-pad" id="about">
          <div>
            <span className="eyebrow">A BETTER WAY TO DISCOVER</span>
            <h2>
              Stay a little closer
              <br />
              to <em>what matters.</em>
            </h2>
          </div>

          <p>
            Find a welcoming base for every kind of Leyte trip.
            Search across towns, explore real accommodation
            listings, and continue directly to the property for
            current rates and booking details.
          </p>
        </section>

        <section className="stays section-pad" id="stays">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CURATED PLACES TO STAY</span>
              <h2>
                Discover <em>your stay.</em>
              </h2>
            </div>

            <button
              className="theme-toggle"
              onClick={() => setTheme(v => !v)}
              aria-label="Toggle color theme"
            >
              {theme ? "☼ Light mode" : "☾ Dark mode"}
            </button>
          </div>

          <div className="filters">
            <div className="hotel-search">
              <span>⌕</span>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search hotels, towns or areas…"
                aria-label="Search hotels"
              />
            </div>

            <select
              value={town}
              onChange={e => setTown(e.target.value)}
              aria-label="Filter by town"
              className="filter-select"
            >
              {townOptions.map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={e => {
                setSort(e.target.value);
                setNearby(false);
              }}
              aria-label="Sort hotels"
              className="filter-select"
            >
              <option value="featured">Sort: Featured</option>
              <option value="az">Name: A–Z</option>
              <option value="town">Town</option>
            </select>

            <button
              className={`location-btn ${nearby ? "selected" : ""}`}
              onClick={useLocation}
            >
              ◎ Find nearby
            </button>
          </div>

          <p className="location-status" role="status">
            {locationMessage}
          </p>

          <div className="results-count">
            <strong>{results.length} stays</strong>
            <span>
              Real properties across Leyte · Confirm current details with each hotel
            </span>
          </div>

          {results.length ? (
            <div className="hotel-grid">
              {results.map(h => (
                <HotelCard
                  key={h.id}
                  hotel={h}
                  onDetails={setActiveHotel}
                  distance={
                    nearby && coords ? distanceKm(coords, h) : null
                  }
                  saved={savedIds.includes(h.id)}
                  onToggleSave={toggleSaved}
                />
              ))}
            </div>
          ) : (
            <div className="empty">
              <span>⌕</span>
              <h3>No stays found</h3>
              <p>
                Try another hotel name or choose a different
                Leyte destination.
              </p>
              <button
                className="outline-btn"
                onClick={() => {
                  setQuery("");
                  setTown("All Leyte");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="destinations section-pad" id="destinations">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE THE PROVINCE</span>
              <h2>
                One island, <em>many stories.</em>
              </h2>
            </div>

            <p>
              Choose a destination to see the stays listed for that area.
            </p>
          </div>

          <div className="destination-grid">
            {[
              ["Tacloban City", "City life & culture", "11.244° N · 125.003° E"],
              ["Ormoc City", "Bay views & easygoing days", "11.006° N · 124.607° E"],
              ["Baybay City", "Coastal charm & local life", "10.680° N · 124.800° E"],
              ["Southern Leyte", "Quiet shores & island time", "10.133° N · 124.851° E"]
            ].map((d, i) => (
              <button
                className={`destination d${i + 1}`}
                key={d[0]}
                onClick={() => {
                  setTown(i === 3 ? "Maasin City" : d[0]);
                  document
                    .getElementById("stays")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span>0{i + 1}</span>
                <b>{d[0]}</b>
                <small>{d[1]}</small>
                <i>{d[2]}</i>
              </button>
            ))}
          </div>
        </section>

        <section className="trust section-pad">
          <div className="trust-icon">✳</div>

          <div>
            <span className="eyebrow">YOUR PRIVACY MATTERS</span>
            <h2>
              Explore with <em>peace of mind.</em>
            </h2>

            <p>
              This demo does not create accounts, collect passwords,
              request payment details, or send your search data to a
              server. Nearby search only uses your location after you
              grant browser permission; the distance calculation runs
              in your browser.
            </p>
          </div>

          <div className="trust-points">
            <span>✓ No account required</span>
            <span>✓ No payment collection</span>
            <span>✓ Optional location access</span>
            <span>✓ Direct hotel links</span>
          </div>
        </section>

        <section className="cta section-pad">
          <div>
            <span className="eyebrow">
              THE NEXT GOOD MEMORY STARTS HERE
            </span>
            <h2>
              Make room for
              <br />
              <em>something wonderful.</em>
            </h2>
          </div>

          <button className="primary-btn" onClick={explore}>
            Find your Leyte stay <span>↗</span>
          </button>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">L</span>
          <span>
            leyte<span className="brand-light">stay</span>
            <small>DISCOVER • REST • REPEAT</small>
          </span>
        </a>

        <p>Independent hotel discovery concept · Leyte, Philippines</p>

        <div>
          <a
            href="https://apps.leyteprovince.gov.ph/tourism/tourisms"
            target="_blank"
            rel="noopener noreferrer"
          >
            Leyte tourism directory ↗
          </a>
          <span>© 2026 Leyte Stay</span>
        </div>

        <small className="footer-note">
          Not a booking agency. Property details, rates and availability
          may change. Always verify directly with the hotel.
        </small>
      </footer>

      <DetailsModal
        hotel={activeHotel}
        onClose={() => setActiveHotel(null)}
      />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
