import { ValidationError } from "./validation.js";

export function handleValidationError(error, _req, res, next) {
  if (res.headersSent || !(error instanceof ValidationError)) {
    return next(error);
  }

  return res.status(400).json({ errors: error.errors });
}
