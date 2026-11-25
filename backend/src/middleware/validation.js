import { validationResult } from "express-validator";

export class ValidationError extends Error {
  constructor(errors) {
    super("Request validation failed.");
    this.name = "ValidationError";
    this.errors = errors;
  }
}

export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
  return next(new ValidationError(errors));
}
