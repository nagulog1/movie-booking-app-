import React from 'react';
import { Link } from 'react-router-dom';
import Poster from './Poster';
import { formatDuration, formatRupees } from '../utils/format';
import './MovieCard.css';

const MovieCard = ({ movie }) => (
  <li className="film">
    <Link to={`/booking/${movie._id}`} className="film-link">
      <Poster movie={movie} />
      <div className="film-info">
        <h2 className="film-title">{movie.title}</h2>
        <p className="film-meta">
          <span>{movie.genre}</span>
          <span>{formatDuration(movie.duration)}</span>
          {movie.rating > 0 && (
            <span className="film-rating" aria-label={`Rated ${movie.rating}`}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" />
              </svg>
              {movie.rating}
            </span>
          )}
        </p>
        <p className="film-price">From {formatRupees(movie.price)}</p>
      </div>
    </Link>
  </li>
);

export default MovieCard;
