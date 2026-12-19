module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that value already exists.' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid record ID or value.' });
  console.error(error);
  return res.status(error.status || 500).json({ message: error.status ? error.message : 'Something went wrong. Please try again.' });
};
