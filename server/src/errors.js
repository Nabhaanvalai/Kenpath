export class AppError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Please send valid JSON.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
  if (error instanceof AppError) return res.status(error.status).json({ message: error.message, fields: error.fields });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
