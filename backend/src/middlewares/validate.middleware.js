import { AppError } from '../utils/AppError.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const formattedErrors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join('.') || issue.path[0],
      message: issue.message,
    }));

    return next(new AppError('Validation failed', 400, formattedErrors));
  }

  // Overwrite with parsed & sanitized values
  if (result.data.body) req.body = result.data.body;
  if (result.data.params) req.params = result.data.params;
  if (result.data.query) {
    Object.defineProperty(req, 'query', {
      value: result.data.query,
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }

  next();
};