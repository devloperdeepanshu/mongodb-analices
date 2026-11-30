const { sanitizeErrorMessage } = require('../utils/sanitizeError');

function notFoundHandler(_req, res) {
  return res.status(404).json({
    success: false,
    error: 'API endpoint not found.',
  });
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const safeMessage = sanitizeErrorMessage(
    err,
    'An unexpected server error occurred.'
  );

  return res.status(statusCode).json({
    success: false,
    error: safeMessage,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
