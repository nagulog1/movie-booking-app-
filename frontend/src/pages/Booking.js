import React, { useState, useContext, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { moviesAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Poster from '../components/Poster';
import Steps from '../components/Steps';
import { formatDuration, formatRupees } from '../utils/format';
import './Booking.css';

// Different theatre configurations; a film is assigned one by its id
const THEATER_CONFIGS = [
  [
    { time: '09:30 AM', screen: 'IMAX 3D', priceMultiplier: 1.5 },
    { time: '12:45 PM', screen: '4DX ATMOS', priceMultiplier: 1.8 },
    { time: '03:15 PM', screen: 'DOLBY VISION', priceMultiplier: 1.3 },
    { time: '06:30 PM', screen: 'IMAX 3D', priceMultiplier: 1.5 },
    { time: '09:45 PM', screen: 'LASER 4K', priceMultiplier: 1.4 }
  ],
  [
    { time: '10:00 AM', screen: 'RGB ATMOS', priceMultiplier: 1.2 },
    { time: '01:30 PM', screen: '2K/DOLBY 7.1', priceMultiplier: 1.0 },
    { time: '04:45 PM', screen: 'IMAX 2D', priceMultiplier: 1.3 },
    { time: '07:15 PM', screen: 'RGB ATMOS', priceMultiplier: 1.2 },
    { time: '10:30 PM', screen: 'LASER 4K', priceMultiplier: 1.4 }
  ],
  [
    { time: '11:00 AM', screen: '4DX', priceMultiplier: 1.7 },
    { time: '02:00 PM', screen: 'DOLBY ATMOS', priceMultiplier: 1.3 },
    { time: '05:30 PM', screen: '4K ULTRA', priceMultiplier: 1.2 },
    { time: '08:00 PM', screen: 'IMAX 3D', priceMultiplier: 1.5 },
    { time: '11:15 PM', screen: '4DX', priceMultiplier: 1.7 }
  ],
  [
    { time: '09:00 AM', screen: 'DOLBY VISION', priceMultiplier: 1.3 },
    { time: '12:15 PM', screen: 'RGB ATMOS', priceMultiplier: 1.2 },
    { time: '03:45 PM', screen: 'LASER 4K', priceMultiplier: 1.4 },
    { time: '06:45 PM', screen: 'IMAX 2D', priceMultiplier: 1.3 },
    { time: '10:00 PM', screen: 'DOLBY ATMOS', priceMultiplier: 1.3 }
  ]
];

const THEATER = { name: 'PVR Cinemas', location: 'Anna Nagar' };

const SOLD_SEATS = new Set([
  'A2', 'A4', 'A7', 'B3', 'B8', 'C1', 'C12', 'D6', 'D12', 'E10', 'E11',
  'F4', 'F15', 'G2', 'G9', 'H7', 'I5', 'J3'
]);

const getShowtimesForMovie = (movie) => {
  if (!movie) return [];
  const configIndex = parseInt(movie._id.slice(-1), 16) % THEATER_CONFIGS.length;
  return THEATER_CONFIGS[configIndex];
};

const getSeatSections = (movie) => [
  { name: 'SuperStar', price: movie.price + 20, rows: ['A', 'B', 'C'], seatsPerRow: 14 },
  { name: 'Platinum', price: movie.price, rows: ['D', 'E', 'F', 'G', 'H'], seatsPerRow: 22 },
  { name: 'GoldStar', price: Math.max(120, movie.price - 20), rows: ['I', 'J'], seatsPerRow: 18 }
];

const getFormattedDate = () => {
  const today = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return `${days[today.getDay()]}, ${String(today.getDate()).padStart(2, '0')} ${months[today.getMonth()]}, ${today.getFullYear()}`;
};

const premiumLabel = (multiplier) =>
  multiplier > 1 ? `+${Math.round((multiplier - 1) * 100)}%` : 'Standard';

const Booking = () => {
  const { movieId } = useParams();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    const loadMovie = async () => {
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        const response = await moviesAPI.getById(movieId);
        setMovie(response.data.movie);
      } catch (err) {
        console.error('Failed to fetch movie:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMovie();
  }, [movieId, token, navigate]);

  if (loading) {
    return (
      <div className="page">
        <p className="state" role="status">Loading showtimes…</p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="page">
        <div className="state">
          <h2>We couldn’t find that film</h2>
          <p>It may have finished its run.</p>
          <Link to="/movies" className="btn btn-secondary">Back to all films</Link>
        </div>
      </div>
    );
  }

  const showtimes = getShowtimesForMovie(movie);
  const sections = getSeatSections(movie);

  const priceForSeat = (seatCode) => {
    const section = sections.find((s) => s.rows.includes(seatCode[0]));
    return section ? section.price : movie.price;
  };

  const multiplier = selectedShowtime ? selectedShowtime.priceMultiplier : 1;
  const seatsSubtotal = selectedSeats.reduce((sum, seat) => sum + priceForSeat(seat), 0);
  const totalPrice = Math.round(seatsSubtotal * multiplier);
  const screenSurcharge = totalPrice - seatsSubtotal;

  const toggleSeat = (seat) => {
    setSelectedSeats((current) =>
      current.includes(seat) ? current.filter((s) => s !== seat) : [...current, seat]
    );
  };

  const canContinue = Boolean(selectedShowtime) && selectedSeats.length > 0;
  const blockerMessage = !selectedShowtime
    ? 'Choose a showtime to continue.'
    : selectedSeats.length === 0
      ? 'Choose at least one seat to continue.'
      : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canContinue) return;

    const theaterName = `${THEATER.name}, ${THEATER.location}`;
    navigate('/payment', {
      state: {
        movieId,
        movieTitle: movie.title,
        movieLanguage: movie.language,
        theaterName,
        showDateTime: `${getFormattedDate()} | ${selectedShowtime.time}`,
        screenType: selectedShowtime.screen,
        seats: selectedSeats.join(', '),
        numberOfSeats: selectedSeats.length,
        totalPrice,
        bookingData: {
          movieId,
          seats: selectedSeats,
          showDate: new Date().toISOString().split('T')[0],
          showTime: `${selectedShowtime.time} - ${selectedShowtime.screen}`,
          totalPrice,
          theaterName,
          screenType: selectedShowtime.screen
        }
      }
    });
  };

  // On narrow screens the seat map scrolls sideways; start it centred on the screen
  const centerAuditorium = (el) => {
    if (el && !el.dataset.centered) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.dataset.centered = 'true';
    }
  };

  const renderSeat = (rowLabel, seatNo) => {
    const code = `${rowLabel}${seatNo}`;
    const isSelected = selectedSeats.includes(code);
    const isSold = SOLD_SEATS.has(code);
    return (
      <button
        key={code}
        type="button"
        className="seat"
        onClick={() => toggleSeat(code)}
        disabled={isSold}
        aria-pressed={isSelected}
        aria-label={`Seat ${code}${isSold ? ', sold' : ''}`}
      >
        {seatNo}
      </button>
    );
  };

  const renderRow = (rowLabel, seatsPerRow) => {
    const left = Math.ceil(seatsPerRow / 2);
    return (
      <div className="seat-row" key={rowLabel}>
        <span className="row-label" aria-hidden="true">{rowLabel}</span>
        <div className="seat-block">
          {Array.from({ length: left }, (_, i) => renderSeat(rowLabel, i + 1))}
        </div>
        <div className="seat-block">
          {Array.from({ length: seatsPerRow - left }, (_, i) => renderSeat(rowLabel, left + i + 1))}
        </div>
        <span className="row-label" aria-hidden="true">{rowLabel}</span>
      </div>
    );
  };

  return (
    <div className="page booking">
      <Link to="/movies" className="back-link">All films</Link>

      <header className="booking-head">
        <div className="booking-poster">
          <Poster movie={movie} size="sm" />
        </div>
        <div>
          <h1 className="booking-title">{movie.title}</h1>
          <p className="booking-meta">
            <span>{movie.genre}</span>
            <span>{formatDuration(movie.duration)}</span>
            {movie.director && <span>Directed by {movie.director}</span>}
          </p>
        </div>
        <Steps current={1} />
      </header>

      <form className="booking-layout" onSubmit={handleSubmit}>
        <div className="booking-main">
          <section aria-labelledby="showtimes-heading">
            <div className="section-head">
              <h2 id="showtimes-heading" className="section-title">Showtime</h2>
              <p className="section-note">{THEATER.name}, {THEATER.location}. Today, {getFormattedDate()}</p>
            </div>
            <div className="showtimes" role="radiogroup" aria-labelledby="showtimes-heading">
              {showtimes.map((show) => {
                const active = selectedShowtime?.time === show.time;
                return (
                  <button
                    key={show.time}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className="showtime"
                    onClick={() => setSelectedShowtime(show)}
                  >
                    <span className="showtime-time">{show.time}</span>
                    <span className="showtime-screen">{show.screen}</span>
                    <span className="showtime-price">{premiumLabel(show.priceMultiplier)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="seats-heading" className="seats-section">
            <div className="section-head">
              <h2 id="seats-heading" className="section-title">Seats</h2>
              <ul className="legend">
                <li><span className="legend-swatch" /> Available</li>
                <li><span className="legend-swatch is-selected" /> Your pick</li>
                <li><span className="legend-swatch is-sold" /> Sold</li>
              </ul>
            </div>

            <div className="auditorium" ref={centerAuditorium}>
              <div className="seat-map">
                <div className="screen-arc" aria-hidden="true">
                  <span>Screen this way</span>
                </div>
                {sections.map((section) => (
                  <div className="tier" key={section.name}>
                    <p className="tier-label">
                      <span>{section.name}</span>
                      <span>{formatRupees(section.price)}</span>
                    </p>
                    {section.rows.map((row) => renderRow(row, section.seatsPerRow))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="summary" aria-label="Your booking">
          <h2 className="summary-title">Your booking</h2>

          <dl className="summary-list">
            <div>
              <dt>Showtime</dt>
              <dd>
                {selectedShowtime
                  ? `${selectedShowtime.time}, ${selectedShowtime.screen}`
                  : <span className="muted">Not chosen yet</span>}
              </dd>
            </div>
            <div>
              <dt>Seats</dt>
              <dd>
                {selectedSeats.length > 0
                  ? selectedSeats.join(', ')
                  : <span className="muted">None yet</span>}
              </dd>
            </div>
          </dl>

          {selectedSeats.length > 0 && (
            <dl className="summary-prices">
              <div>
                <dt>{selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'}</dt>
                <dd>{formatRupees(seatsSubtotal)}</dd>
              </div>
              {screenSurcharge > 0 && (
                <div>
                  <dt>{selectedShowtime.screen} screen</dt>
                  <dd>{formatRupees(screenSurcharge)}</dd>
                </div>
              )}
            </dl>
          )}

          <div className="summary-total">
            <span>Total</span>
            <strong>{formatRupees(totalPrice)}</strong>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={!canContinue}
            aria-describedby={blockerMessage ? 'booking-blocker' : undefined}
          >
            Continue to payment
          </button>
          {blockerMessage && (
            <p id="booking-blocker" className="summary-hint">{blockerMessage}</p>
          )}
        </aside>
      </form>
    </div>
  );
};

export default Booking;
