import MongoStore from "connect-mongo";
import session from "express-session";
import { randomBytes } from "crypto";
import { MONGO_URL } from "../config/database.config.js";

function getSessionSecret() {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.NODE_ENV === "PROD") {
    throw new Error("SESSION_SECRET environment variable is required.");
  }
  // Outside production, fall back to a random per-process secret so sessions
  // still work locally (they reset when the server restarts).
  console.warn("SESSION_SECRET is not set; using a random secret.");
  return randomBytes(32).toString("hex");
}

export default session({
  store: MongoStore.create({ mongoUrl: MONGO_URL }),
  saveUninitialized: false,
  resave: false,
  cookie: {
    secure: process.env.NODE_ENV === "PROD" ? true : false,
    sameSite: process.env.NODE_ENV === "PROD" ? "none" : "lax",
    maxAge:
      process.env.NODE_ENV === "TEST" ? 60 * 10000 : 1000 * 60 * 60 * 24 * 7,
  },
  secret: getSessionSecret(),
});
