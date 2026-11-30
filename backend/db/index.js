const { Pool, types } = require('pg');

// Return NUMERIC columns as JS numbers (prices, ratings)
types.setTypeParser(1700, (v) => parseFloat(v));

// DATABASE_URL should end with ?sslmode=verify-full (Neon requires TLS)
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
