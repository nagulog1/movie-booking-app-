import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { bookingsAPI } from '../services/api';
import { formatRupees, splitShowTime } from '../utils/format';
import './MyBookings.css';

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const formatDateTime = (date, time) => {
  const d = new Date(date);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]}, ${d.getFullYear()} | ${time}`;
};

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await bookingsAPI.getMyBookings();
      setBookings(response.data.bookings);
    } catch (err) {
      setError('We couldn’t load your bookings. Check your connection and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (booking) => {
    const title = booking.movie?.title || 'this film';
    if (!window.confirm(`Cancel your booking for ${title}? Your seats will be released.`)) return;
    try {
      setActionError('');
      await bookingsAPI.cancel(booking._id);
      setBookings((list) => list.filter((b) => b._id !== booking._id));
    } catch (err) {
      setActionError(`Couldn’t cancel ${title}. Try again in a moment.`);
    }
  };

  const handleViewTicket = (booking) => {
    const { time } = splitShowTime(booking.showTime);
    navigate('/ticket', {
      state: {
        ticketId: booking.ticketId,
        movieTitle: booking.movie?.title || 'Unknown film',
        movieLanguage: booking.movie?.language,
        theaterName: booking.theaterName || 'PVR Cinemas',
        showDateTime: formatDateTime(booking.showDate, time),
        screenType: booking.screenType || 'IMAX',
        seats: booking.seats.join(', '),
        numberOfSeats: booking.seats.length,
        totalPrice: booking.totalPrice,
        paymentMethod: booking.paymentMethod || 'card',
        paymentTime: booking.paymentTime || booking.bookingDate
      }
    });
  };

  const today = startOfToday();
  const byDate = (a, b) => new Date(a.showDate) - new Date(b.showDate);
  const upcoming = bookings
    .filter((b) => b.status === 'confirmed' && new Date(b.showDate) >= today)
    .sort(byDate);
  const past = bookings
    .filter((b) => !upcoming.includes(b))
    .sort((a, b) => byDate(b, a));

  const renderBooking = (booking, isUpcoming) => {
    const date = new Date(booking.showDate);
    const { time, screen } = splitShowTime(booking.showTime);
    const cancelled = booking.status === 'cancelled';

    return (
      <li key={booking._id} className={`entry${isUpcoming ? '' : ' is-past'}`}>
        <div className="entry-date" aria-hidden="true">
          <span className="entry-day">{date.getDate()}</span>
          <span className="entry-month">
            {date.toLocaleDateString('en-IN', { month: 'short' })}
          </span>
        </div>

        <div className="entry-body">
          <h3 className="entry-title">{booking.movie?.title || 'Unknown film'}</h3>
          <p className="entry-when">
            {date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {time && `, ${time}`}
          </p>
          <p className="entry-detail">
            {screen || booking.screenType}
            <span className="entry-seats">Seats {booking.seats.join(', ')}</span>
          </p>
          <p className="entry-id">Ticket {booking.ticketId}</p>
        </div>

        <div className="entry-side">
          <span className="entry-price">{formatRupees(booking.totalPrice)}</span>
          {cancelled && <span className="entry-status">Cancelled</span>}
          {!cancelled && (
            <div className="entry-actions">
              <button type="button" onClick={() => handleViewTicket(booking)} className="btn btn-secondary">
                View ticket
              </button>
              {isUpcoming && (
                <button
                  type="button"
                  onClick={() => handleCancel(booking)}
                  className="btn btn-quiet btn-danger-quiet"
                >
                  Cancel booking
                </button>
              )}
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="page bookings-page">
      <header className="page-head">
        <h1 className="page-title">My bookings</h1>
      </header>

      {loading && <p className="state" role="status">Loading your bookings…</p>}

      {error && (
        <div className="state" role="alert">
          <h2>Bookings didn’t load</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={fetchBookings}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="state">
          <h2>No bookings yet</h2>
          <p>When you book seats, your tickets will appear here.</p>
          <Link to="/movies" className="btn btn-primary">See what’s showing</Link>
        </div>
      )}

      {actionError && <div className="alert bookings-alert" role="alert">{actionError}</div>}

      {!loading && !error && bookings.length > 0 && (
        <>
          <section aria-labelledby="upcoming-heading" className="bookings-group">
            <h2 id="upcoming-heading" className="section-title">
              Upcoming <span className="count">{upcoming.length}</span>
            </h2>
            {upcoming.length > 0 ? (
              <ul className="entries">{upcoming.map((b) => renderBooking(b, true))}</ul>
            ) : (
              <p className="bookings-none">
                Nothing coming up. <Link to="/movies">Find a film</Link>
              </p>
            )}
          </section>

          {past.length > 0 && (
            <section aria-labelledby="past-heading" className="bookings-group">
              <h2 id="past-heading" className="section-title">
                Past and cancelled <span className="count">{past.length}</span>
              </h2>
              <ul className="entries">{past.map((b) => renderBooking(b, false))}</ul>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default MyBookings;
