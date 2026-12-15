// Error envelope: { success: false, message, errors? }
export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message;
  let errors = err.details;

  if (err.code === 11000) {
    status = 409;
    message = "Already exists";
    errors = err.keyValue;
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body";
  }

  if (status >= 500) {
    console.error(err);
    message = "Internal server error";
    errors = undefined;
  }
  res.status(status).json({ success: false, message, errors, code: status < 500 ? err.code : undefined });
}
