import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { formatRupees } from '../utils/format';
import './Ticket.css';

const METHOD_NAMES = { card: 'card', upi: 'UPI', netbanking: 'net banking' };

const Ticket = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const ticketData = location.state;

  useEffect(() => {
    if (!ticketData) {
      navigate('/movies');
    }
  }, [ticketData, navigate]);

  if (!ticketData) {
    return null;
  }

  const formatPaymentTime = (isoString) =>
    new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

  const [showDate, showTime] = (ticketData.showDateTime || '').split(' | ');
  const justBooked = Boolean(ticketData.justBooked);

  return (
    <div className="page ticket-page">
      <header className="ticket-head no-print">
        <div>
          <h1 className="page-title">{justBooked ? 'You’re booked' : 'Your ticket'}</h1>
          <p className="page-lede">
            Show the QR code at the entrance. {justBooked && 'We’ve also saved this ticket in My bookings.'}
          </p>
        </div>
      </header>

      <article className={`ticket${justBooked ? ' is-new' : ''}`} aria-label={`Ticket for ${ticketData.movieTitle}`}>
        <div className="ticket-main">
          <div className="ticket-top">
            <span className="ticket-brand">CineBook</span>
            <span className="ticket-venue">{ticketData.theaterName}</span>
          </div>

          <h2 className="ticket-film">{ticketData.movieTitle}</h2>
          {ticketData.movieLanguage && <p className="ticket-lang">{ticketData.movieLanguage}</p>}

          <dl className="ticket-grid">
            <div className="ticket-cell-wide">
              <dt>Date</dt>
              <dd>{showDate}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd className="ticket-big">{showTime}</dd>
            </div>
            <div>
              <dt>Screen</dt>
              <dd>{ticketData.screenType}</dd>
            </div>
            <div className="ticket-cell-wide">
              <dt>{ticketData.numberOfSeats === 1 ? 'Seat' : `Seats (${ticketData.numberOfSeats})`}</dt>
              <dd className="ticket-big">{ticketData.seats}</dd>
            </div>
          </dl>

          <p className="ticket-paid">
            {formatRupees(ticketData.totalPrice)} paid by {METHOD_NAMES[ticketData.paymentMethod] || ticketData.paymentMethod}
            {ticketData.paymentTime && ` on ${formatPaymentTime(ticketData.paymentTime)}`}
          </p>
        </div>

        <div className="ticket-stub">
          <div className="ticket-qr">
            <QRCodeSVG
              value={JSON.stringify({
                ticketId: ticketData.ticketId,
                movieTitle: ticketData.movieTitle,
                showDateTime: ticketData.showDateTime,
                seats: ticketData.seats,
                theater: ticketData.theaterName
              })}
              size={148}
              level="H"
              includeMargin={false}
              bgColor="#ffffff"
              fgColor="#1e1724"
            />
          </div>
          <p className="ticket-id">
            <span>Ticket ID</span>
            {ticketData.ticketId}
          </p>
        </div>
      </article>

      <div className="ticket-actions no-print">
        <button type="button" onClick={() => window.print()} className="btn btn-secondary">
          Print ticket
        </button>
        <Link to="/my-bookings" className="btn btn-secondary">My bookings</Link>
        <Link to="/movies" className="btn btn-quiet">Book another film</Link>
      </div>

      <section className="ticket-notes no-print" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="section-title">Before you go</h2>
        <ul>
          <li>Arrive at least 15 minutes before the show starts.</li>
          <li>Bring a valid photo ID.</li>
          <li>A printed or on-screen ticket both work at the entrance.</li>
          <li>Outside food and drinks aren’t allowed.</li>
          <li>Cancellations follow the theatre’s policy.</li>
        </ul>
      </section>
    </div>
  );
};

export default Ticket;
