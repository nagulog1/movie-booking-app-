import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { bookingsAPI, errorMessage } from '../services/api';
import Steps from '../components/Steps';
import { formatRupees } from '../utils/format';
import './Payment.css';

const METHODS = [
  { id: 'card', label: 'Card', hint: 'Credit or debit' },
  { id: 'upi', label: 'UPI', hint: 'GPay, PhonePe, Paytm' },
  { id: 'netbanking', label: 'Net banking', hint: 'All major banks' }
];

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state;

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bank, setBank] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingData) {
      navigate('/movies');
    }
  }, [bookingData, navigate]);

  if (!bookingData) {
    return null;
  }

  const handleExpiry = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    setExpiryDate(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError('');

    try {
      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const bookingResponse = await bookingsAPI.create({
        ...bookingData.bookingData,
        paymentMethod
      });

      const ticketId = bookingResponse.data.booking.ticketId;

      navigate('/ticket', {
        state: {
          ...bookingData,
          ticketId,
          paymentMethod,
          paymentTime: new Date().toISOString(),
          justBooked: true
        }
      });
    } catch (err) {
      setError(
        err.response
          ? `Payment didn’t go through: ${errorMessage(err, 'the booking was rejected')}. You haven’t been charged. Try again or use another method.`
          : `${errorMessage(err, 'Payment didn’t go through.')} You haven’t been charged.`
      );
      setProcessing(false);
    }
  };

  return (
    <div className="page">
      <Link to={`/booking/${bookingData.movieId}`} className="back-link">Change seats</Link>

      <header className="pay-head">
        <h1 className="page-title">Payment</h1>
        <Steps current={2} />
      </header>

      <div className="pay-layout">
        <form onSubmit={handlePayment} className="pay-form" aria-busy={processing}>
          <fieldset className="methods">
            <legend className="section-title">Pay with</legend>
            <div className="method-options">
              {METHODS.map((m) => (
                <label key={m.id} className="method">
                  <input
                    type="radio"
                    name="method"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                  />
                  <span className="method-label">{m.label}</span>
                  <span className="method-hint">{m.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="pay-fields">
            {paymentMethod === 'card' && (
              <>
                <div className="field">
                  <label htmlFor="card-number">Card number</label>
                  <input
                    id="card-number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={cardNumber}
                    onChange={(e) =>
                      setCardNumber(
                        e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
                      )
                    }
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    required
                    className="input"
                  />
                </div>
                <div className="field">
                  <label htmlFor="card-name">Name on card</label>
                  <input
                    id="card-name"
                    type="text"
                    autoComplete="cc-name"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                    className="input"
                  />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="card-expiry">Expiry</label>
                    <input
                      id="card-expiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={expiryDate}
                      onChange={(e) => handleExpiry(e.target.value)}
                      placeholder="MM/YY"
                      maxLength="5"
                      required
                      className="input"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="card-cvv">CVV</label>
                    <input
                      id="card-cvv"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                      placeholder="3 digits"
                      maxLength="3"
                      required
                      className="input"
                    />
                  </div>
                </div>
              </>
            )}

            {paymentMethod === 'upi' && (
              <div className="field">
                <label htmlFor="upi-id">UPI ID</label>
                <input
                  id="upi-id"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okbank"
                  required
                  className="input"
                />
                <span className="field-hint">You’ll get a request in your UPI app to approve.</span>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="field">
                <label htmlFor="bank">Bank</label>
                <select
                  id="bank"
                  required
                  className="input"
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                >
                  <option value="">Choose your bank</option>
                  <option value="sbi">State Bank of India</option>
                  <option value="hdfc">HDFC Bank</option>
                  <option value="icici">ICICI Bank</option>
                  <option value="axis">Axis Bank</option>
                  <option value="kotak">Kotak Mahindra Bank</option>
                </select>
              </div>
            )}
          </div>

          {error && <div className="alert pay-error" role="alert">{error}</div>}

          <button type="submit" disabled={processing} className="btn btn-primary btn-lg btn-block pay-submit">
            {processing ? 'Paying…' : `Pay ${formatRupees(bookingData.totalPrice)}`}
          </button>
          <p className="pay-secure">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 7V5a4 4 0 1 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 1 0-4 0z" />
            </svg>
            Payments are encrypted. Card details are never stored.
          </p>
        </form>

        <aside className="stub" aria-label="Order summary">
          <div className="stub-main">
            <p className="stub-venue">{bookingData.theaterName}</p>
            <h2 className="stub-film">{bookingData.movieTitle}</h2>
            <dl className="stub-details">
              <div>
                <dt>When</dt>
                <dd>{bookingData.showDateTime.replace(' | ', ', ')}</dd>
              </div>
              <div>
                <dt>Screen</dt>
                <dd>{bookingData.screenType}</dd>
              </div>
              <div>
                <dt>{bookingData.numberOfSeats === 1 ? 'Seat' : `Seats (${bookingData.numberOfSeats})`}</dt>
                <dd>{bookingData.seats}</dd>
              </div>
            </dl>
          </div>
          <div className="stub-foot">
            <span>To pay</span>
            <strong>{formatRupees(bookingData.totalPrice)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Payment;
