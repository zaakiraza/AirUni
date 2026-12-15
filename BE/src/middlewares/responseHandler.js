// Adds consistent response helpers: res.success(data, message, status)
// Envelope: { success: true, message, data }
export function responseHandler(_req, res, next) {
  res.success = (data = null, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });
  res.created = (data = null, message = "Created") => res.success(data, message, 201);
  next();
}
