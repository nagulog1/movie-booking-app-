import React from 'react';
import { releaseYear } from '../utils/format';
import './Poster.css';

// No poster artwork ships with the catalogue, so each film gets a printed,
// type-only poster. The ink colours follow genre so the programme reads at a glance.
const GENRE_INKS = {
  'sci-fi': ['#0f3b4a', '#9fe3e0'],
  action: ['#5a1313', '#ffb199'],
  drama: ['#2e2a4f', '#e3d9ff'],
  crime: ['#1c1a1f', '#f5a524'],
  animation: ['#f5a524', '#3b1238'],
  comedy: ['#f9d3d9', '#4a1630'],
  horror: ['#101b12', '#c6f0a8'],
  romance: ['#6b1d3a', '#ffd6e2'],
  thriller: ['#23262d', '#f2f2f2']
};

const inksFor = (genre = '') =>
  GENRE_INKS[genre.toLowerCase()] || ['#3b1238', '#f9d3d9'];

const Poster = ({ movie, size = 'md' }) => {
  if (movie.posterImage) {
    return (
      <div className={`poster poster-${size}`}>
        <img src={movie.posterImage} alt="" className="poster-img" />
      </div>
    );
  }

  const [bg, fg] = inksFor(movie.genre);
  const longestWord = Math.max(...movie.title.split(/\s+/).map((w) => w.length));
  const lines = movie.title.split(/\s+/).length;

  return (
    <div
      className={`poster poster-${size}`}
      style={{
        '--poster-bg': bg,
        '--poster-fg': fg,
        '--chars': Math.max(longestWord, lines > 2 ? 7 : 5)
      }}
      aria-hidden="true"
    >
      <span className="poster-year">{releaseYear(movie.releaseDate)}</span>
      <span className="poster-title">{movie.title}</span>
      {size !== 'sm' && movie.director && (
        <span className="poster-credit">A film by {movie.director}</span>
      )}
    </div>
  );
};

export default Poster;
