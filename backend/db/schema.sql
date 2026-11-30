CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  password text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS movies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  genre text NOT NULL,
  duration integer NOT NULL,
  release_date timestamptz NOT NULL,
  rating numeric(3,1) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 10),
  poster_image text,
  director text NOT NULL,
  cast_members text[] NOT NULL DEFAULT '{}',
  price numeric(10,2) NOT NULL DEFAULT 10,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id uuid NOT NULL REFERENCES movies(id),
  seats text[] NOT NULL,
  total_price numeric(10,2) NOT NULL,
  booking_date timestamptz NOT NULL DEFAULT now(),
  show_date timestamptz NOT NULL,
  show_time text NOT NULL,
  theater_name text NOT NULL DEFAULT 'PVR Cinemas',
  screen_type text NOT NULL DEFAULT 'IMAX',
  payment_method text NOT NULL DEFAULT 'card' CHECK (payment_method IN ('card','upi','netbanking')),
  payment_time timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','cancelled')),
  payment_status text NOT NULL DEFAULT 'completed' CHECK (payment_status IN ('pending','completed','failed'))
);

CREATE INDEX IF NOT EXISTS bookings_user_idx ON bookings(user_id);
CREATE INDEX IF NOT EXISTS movies_genre_idx ON movies(genre);
