import globalLimiter from "../utils/limiter.js";

export const globalRateLimiter = (req, res, next) => {
  const key = req.user?.id || req.ip; // prefer user id if logged in

  globalLimiter.consume(key)
    .then(() => next())
    .catch(() => {
      res.status(429).json({
        error: "Too many requests, please slow down.",
      });
    });
};
