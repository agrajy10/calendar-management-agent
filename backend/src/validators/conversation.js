import { body } from "express-validator";
import { validateRequest } from "../middleware/validation.js";

const isApprovalDecision = (_value, { req }) =>
  req.body?.approvalId !== undefined || req.body?.approved !== undefined;

export const validateConversation = [
  body("message")
    .if((value, context) => !isApprovalDecision(value, context))
    .isString()
    .withMessage("Message must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Message must not be empty."),
  body("chatId")
    .if(
      (value, context) =>
        value !== undefined || isApprovalDecision(value, context),
    )
    .isString()
    .withMessage("Chat ID must be a string.")
    .bail()
    .trim()
    .isLength({ min: 1, max: 128 })
    .withMessage("Chat ID must be between 1 and 128 characters."),
  body("approvalId")
    .if(isApprovalDecision)
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Approval ID must be a non-empty string."),
  body("approved")
    .if(isApprovalDecision)
    .custom((value) => typeof value === "boolean")
    .withMessage("Approved must be a boolean."),
  validateRequest,
];
