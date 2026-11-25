import { body } from "express-validator";
import { validateRequest } from "../middleware/validation.js";

export const validateConversation = [
  body("message")
    .isString()
    .withMessage("Message must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Message must not be empty."),
  validateRequest,
];
