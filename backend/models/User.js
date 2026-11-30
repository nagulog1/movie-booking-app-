const bcrypt = require('bcryptjs');
const db = require('../db');

const toUser = (r) => r && ({
  _id: r.id, id: r.id, name: r.name, email: r.email, role: r.role, createdAt: r.created_at,
});

exports.findByEmail = async (email, { withPassword = false } = {}) => {
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [String(email).toLowerCase()]);
  if (!rows[0]) return null;
  const user = toUser(rows[0]);
  if (withPassword) user.password = rows[0].password;
  return user;
};

exports.findById = async (id) => {
  const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  return toUser(rows[0]);
};

exports.create = async ({ name, email, password }) => {
  if (!password || password.length < 6) throw new Error('Password must be at least 6 characters');
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await db.query(
    'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
    [String(name).trim(), String(email).toLowerCase(), hash]
  );
  return toUser(rows[0]);
};

exports.matchPassword = (user, entered) => bcrypt.compare(entered, user.password);
