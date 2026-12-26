import dotenv from "dotenv";
dotenv.config();

import { Redis } from "@upstash/redis";

const configured = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = configured
  ? new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN })
  : new Map();

// Local development can run without Upstash; production should configure it so
// refresh tokens are shared across server instances.
if (!configured) {
  console.warn("Upstash Redis is not configured; using process-local refresh token storage.");
  redis.set = async (key, value) => Map.prototype.set.call(redis, key, value);
  redis.get = async (key) => Map.prototype.get.call(redis, key) ?? null;
  redis.del = async (key) => Map.prototype.delete.call(redis, key);
}
export default redis;
