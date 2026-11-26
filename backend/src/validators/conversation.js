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
  body("chatId")
    .optional()
    .isString()
    .withMessage("Chat ID must be a string.")
    .bail()
    .trim()
    .isLength({ min: 1, max: 128 })
    .withMessage("Chat ID must be between 1 and 128 characters."),
  validateRequest,
];
