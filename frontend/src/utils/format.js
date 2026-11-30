export const formatDuration = (minutes) => {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
};

export const formatRupees = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export const formatShowDate = (date = new Date()) =>
  new Date(date).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

export const releaseYear = (date) => (date ? new Date(date).getFullYear() : '');

// Stored showTime looks like "09:30 AM - IMAX 3D"
export const splitShowTime = (showTime = '') => {
  const [time, ...rest] = showTime.split(' - ');
  return { time, screen: rest.join(' - ') };
};
