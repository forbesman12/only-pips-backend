import { body, validationResult } from "express-validator";

// Validation rules
export const validatePost = [
  body("caption")
    .trim()
    .notEmpty()
    .withMessage("Caption is required")
    .isLength({ max: 1000 })
    .withMessage("Caption cannot exceed 1000 characters"),

  body("media")
    .optional()
    .isURL()
    .withMessage("Media must be a valid URL"),

  body("visibility")
    .optional()
    .isIn(["public", "private", "followers"])
    .withMessage("Invalid visibility option"),

  body("isPremium")
    .optional()
    .isBoolean()
    .withMessage("isPremium must be a boolean"),

  // This runs after all rules and checks for errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Return first error message only (clean for users)
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    next();
  },
];
