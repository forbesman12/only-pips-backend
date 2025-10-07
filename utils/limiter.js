import { RateLimiterRedis } from "rate-limiter-flexible";
import redisClient from "../Config/redis.js";

// Global rate limiter: 100 requests per 60s
const globalLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "global", 
  points: 5,         // number of requests
  duration: 1,        // per 60 seconds
  blockDuration: 120,   // block for 5 minutes if exceeded
});

export default globalLimiter;
