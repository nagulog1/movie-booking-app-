require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./index');

db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'))
  .then(() => { console.log('Schema applied'); return db.pool.end(); })
  .catch((e) => { console.error(e); process.exit(1); });
