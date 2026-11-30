const db = require('../db');
const { isUuid } = require('./Movie');

const toBooking = (r) => r && ({
  _id: r.id, id: r.id, ticketId: r.ticket_id,
  user: { _id: r.user_id, name: r.user_name, email: r.user_email },
  movie: { _id: r.movie_id, title: r.movie_title, genre: r.movie_genre, director: r.movie_director, posterImage: r.movie_poster },
  seats: r.seats, totalPrice: r.total_price, bookingDate: r.booking_date,
  showDate: r.show_date, showTime: r.show_time, theaterName: r.theater_name,
  screenType: r.screen_type, paymentMethod: r.payment_method, paymentTime: r.payment_time,
  status: r.status, paymentStatus: r.payment_status,
});

const JOINED = `
  SELECT b.*, u.name AS user_name, u.email AS user_email,
         m.title AS movie_title, m.genre AS movie_genre,
         m.director AS movie_director, m.poster_image AS movie_poster
  FROM bookings b
  JOIN users u ON u.id = b.user_id
  JOIN movies m ON m.id = b.movie_id`;

exports.create = async (b) => {
  const { rows } = await db.query(
    `INSERT INTO bookings (ticket_id, user_id, movie_id, seats, show_date, show_time,
       total_price, theater_name, screen_type, payment_method)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [b.ticketId, b.userId, b.movieId, b.seats, b.showDate, b.showTime,
     b.totalPrice, b.theaterName, b.screenType, b.paymentMethod]
  );
  return exports.findById(rows[0].id);
};

exports.findById = async (id) => {
  if (!isUuid(id)) return null;
  const { rows } = await db.query(`${JOINED} WHERE b.id = $1`, [id]);
  return toBooking(rows[0]);
};

exports.findByUser = async (userId) => {
  const { rows } = await db.query(`${JOINED} WHERE b.user_id = $1 ORDER BY b.booking_date DESC`, [userId]);
  return rows.map(toBooking);
};

exports.findAll = async () => {
  const { rows } = await db.query(`${JOINED} ORDER BY b.booking_date DESC`);
  return rows.map(toBooking);
};

exports.cancel = async (id) => {
  await db.query(`UPDATE bookings SET status = 'cancelled' WHERE id = $1`, [id]);
  return exports.findById(id);
};
