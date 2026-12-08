const errorHandler = (err, req, res, _next) => {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed',
      errors,
    });
  }

  if (err.code === 11000) {
    const duplicateFields = err.keyValue ? Object.keys(err.keyValue).join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateFields}. Record already exists.`,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier for ${err.path || 'resource'}.`,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : err.message,
  });
};

module.exports = errorHandler;
