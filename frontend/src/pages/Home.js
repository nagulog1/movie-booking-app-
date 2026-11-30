import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { moviesAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { formatShowDate } from '../utils/format';
import './Home.css';

const Home = () => {
  const { token } = useContext(AuthContext);
  const [films, setFilms] = useState([]);

  useEffect(() => {
    moviesAPI
      .getAll({ sortBy: 'rating' })
      .then((res) => setFilms(res.data.movies || []))
      .catch(() => setFilms([]));
  }, []);

  const board = films.slice(0, 6);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-venue">
              PVR Cinemas, Anna Nagar
              <span className="hero-date">{formatShowDate()}</span>
            </p>
            <h1 className="hero-title">Pick a film. Pick your seats. You’re in.</h1>
            <p className="hero-lede">
              See today’s showtimes, choose exactly where you sit, and keep your
              ticket on your phone.
            </p>
            <div className="hero-actions">
              <Link to="/movies" className="btn btn-primary btn-lg">See what’s showing</Link>
              {!token && (
                <Link to="/register" className="hero-secondary">Create an account</Link>
              )}
            </div>
          </div>

          <div className="letterboard" aria-label="Now showing">
            <div className="letterboard-head">Now showing</div>
            {board.length > 0 ? (
              <ul className="letterboard-rows">
                {board.map((film) => (
                  <li key={film._id}>
                    <Link to={`/booking/${film._id}`} className="letterboard-row">
                      {film.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="letterboard-rows" aria-hidden="true">
                <li><span className="letterboard-row">Doors open</span></li>
                <li><span className="letterboard-row">Showtimes daily</span></li>
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="howto">
        <div className="howto-inner">
          <h2 className="howto-title">How booking works</h2>
          <ol className="howto-steps">
            <li>
              <h3>Choose a showtime</h3>
              <p>Every film runs several times a day across IMAX, 4DX and Dolby screens.</p>
            </li>
            <li>
              <h3>Pick your seats</h3>
              <p>See the whole auditorium, which seats are taken, and what each row costs.</p>
            </li>
            <li>
              <h3>Show the QR code</h3>
              <p>Pay by card, UPI or net banking. Your ticket is saved in My bookings.</p>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
};

export default Home;
