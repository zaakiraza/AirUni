export class ApiError extends Error {
  // `code` is an optional machine-readable reason the frontend can branch on (e.g. EMAIL_NOT_VERIFIED)
  constructor(status, message, details, code) {
    super(message);
    this.status = status;
    this.details = details;
    this.code = code;
  }
}
