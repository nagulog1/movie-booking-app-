import React, { useState, useEffect, useMemo, useCallback } from 'react';
import MovieCard from '../components/MovieCard';
import { moviesAPI } from '../services/api';
import './Movies.css';

const ALL = 'All';

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [genre, setGenre] = useState(ALL);

  const fetchMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await moviesAPI.getAll();
      setMovies(response.data.movies);
    } catch (err) {
      setError('We couldn’t load the film list. Check your connection and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const genres = useMemo(
    () => [ALL, ...Array.from(new Set(movies.map((m) => m.genre))).sort()],
    [movies]
  );

  const visible = genre === ALL ? movies : movies.filter((m) => m.genre === genre);

  return (
    <div className="page">
      <header className="page-head movies-head">
        <div>
          <h1 className="page-title">Now showing</h1>
          {!loading && !error && (
            <p className="page-lede">
              {movies.length} films at PVR Cinemas, Anna Nagar. Choose one to see today’s showtimes.
            </p>
          )}
        </div>

        {genres.length > 2 && (
          <div className="genre-filter" role="group" aria-label="Filter by genre">
            {genres.map((g) => (
              <button
                key={g}
                type="button"
                className="genre-chip"
                aria-pressed={genre === g}
                onClick={() => setGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}
      </header>

      {loading && (
        <ul className="film-grid" aria-label="Loading films">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="film-skeleton" />
          ))}
        </ul>
      )}

      {error && (
        <div className="state" role="alert">
          <h2>Films didn’t load</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={fetchMovies}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="state">
          <h2>Nothing showing right now</h2>
          <p>New films are added every Friday.</p>
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <ul className="film-grid">
          {visible.map((movie) => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </ul>
      )}
    </div>
  );
};

export default Movies;
