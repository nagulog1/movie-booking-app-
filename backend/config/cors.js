// Which browser origins may call the API.
//
// FRONTEND_URL takes one or more origins, comma-separated. An entry may use
// "*" for one DNS-label-ish segment, e.g.
//   FRONTEND_URL=https://movie-booking-app-61ib.vercel.app,https://*-nagulog1s-projects.vercel.app
//
// Vercel preview deployments of this project's team are always allowed, so
// preview links from pull requests work without touching Render.
const DEFAULT_ORIGINS = [
  'http://localhost:3000',
  'https://*-nagulog1s-projects.vercel.app'
];

const escapeRegex = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

const toMatcher = (pattern) => {
  const trimmed = pattern.trim().replace(/\/+$/, '');
  if (!trimmed.includes('*')) return (origin) => origin === trimmed;
  const regex = new RegExp(
    `^${trimmed.split('*').map(escapeRegex).join('[a-z0-9-]+')}$`,
    'i'
  );
  return (origin) => regex.test(origin);
};

const configured = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const matchers = [...configured, ...DEFAULT_ORIGINS].map(toMatcher);

const isAllowedOrigin = (origin) => matchers.some((match) => match(origin));

const corsOptions = {
  origin: (origin, callback) => {
    // Requests without an Origin header (curl, health checks, same-origin) are fine
    if (!origin) return callback(null, true);
    callback(null, isAllowedOrigin(origin));
  },
  credentials: true,
  optionsSuccessStatus: 200
};

module.exports = { corsOptions, isAllowedOrigin };
