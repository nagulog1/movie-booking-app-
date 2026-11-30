const db = require('../db');

const toMovie = (r) => r && ({
  _id: r.id, id: r.id, title: r.title, description: r.description, genre: r.genre,
  duration: r.duration, releaseDate: r.release_date, rating: r.rating,
  posterImage: r.poster_image, director: r.director, cast: r.cast_members,
  price: r.price, isActive: r.is_active, createdAt: r.created_at,
});

const isUuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
exports.isUuid = isUuid;

const SORTS = { rating: 'rating DESC', releaseDate: 'release_date DESC', price: 'price ASC' };

exports.findActive = async ({ genre, sortBy } = {}) => {
  const params = [];
  let sql = 'SELECT * FROM movies WHERE is_active = true';
  if (genre) { params.push(genre); sql += ` AND genre = $${params.length}`; }
  if (SORTS[sortBy]) sql += ` ORDER BY ${SORTS[sortBy]}`;
  const { rows } = await db.query(sql, params);
  return rows.map(toMovie);
};

exports.findById = async (id) => {
  if (!isUuid(id)) return null;
  const { rows } = await db.query('SELECT * FROM movies WHERE id = $1', [id]);
  return toMovie(rows[0]);
};

const COLS = {
  title: 'title', description: 'description', genre: 'genre', duration: 'duration',
  releaseDate: 'release_date', rating: 'rating', posterImage: 'poster_image',
  director: 'director', cast: 'cast_members', price: 'price', isActive: 'is_active',
};

exports.create = async (body) => {
  const keys = Object.keys(COLS).filter((k) => body[k] !== undefined);
  const { rows } = await db.query(
    `INSERT INTO movies (${keys.map((k) => COLS[k]).join(', ')})
     VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
    keys.map((k) => body[k])
  );
  return toMovie(rows[0]);
};

exports.update = async (id, body) => {
  if (!isUuid(id)) return null;
  const keys = Object.keys(COLS).filter((k) => body[k] !== undefined);
  if (!keys.length) return exports.findById(id);
  const { rows } = await db.query(
    `UPDATE movies SET ${keys.map((k, i) => `${COLS[k]} = $${i + 1}`).join(', ')}
     WHERE id = $${keys.length + 1} RETURNING *`,
    [...keys.map((k) => body[k]), id]
  );
  return toMovie(rows[0]);
};

exports.remove = async (id) => {
  if (!isUuid(id)) return null;
  const { rows } = await db.query('DELETE FROM movies WHERE id = $1 RETURNING *', [id]);
  return toMovie(rows[0]);
};

// Used by the seed script: swap the whole catalogue for a fresh set
exports.replaceAll = async (movies) => {
  await db.query('TRUNCATE movies CASCADE');
  const out = [];
  for (const m of movies) out.push(await exports.create(m));
  return out;
};
