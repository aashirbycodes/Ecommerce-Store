exports.asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

exports.notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not found: ${req.originalUrl}`));
};

exports.errorHandler = (err, req, res, next) => {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  if (err.name === 'CastError') {
    status = 404;
    err.message = 'Resource not found';
  }
  if (err.code === 11000) {
    status = 400;
    err.message = 'This email is already registered';
  }
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    err.message = 'Session expired, please log in again';
  }
  res.status(status).json({ message: err.message });
};
