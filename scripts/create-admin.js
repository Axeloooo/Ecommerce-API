// Creates an admin account, or promotes an existing account to admin.
//
// Usage (reads ADMIN_EMAIL / ADMIN_PASSWORD from the environment or .env):
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... npm run create-admin
//
// ADMIN_PASSWORD is only needed when the account doesn't exist yet. It is
// never printed. Works with the MongoDB persistence (MONGO_URL).
import dotenv from "dotenv";
import mongoose from "mongoose";

import { MONGO_URL } from "../src/config/database.config.js";
import { userModel } from "../src/daos/mongo/user.dao.js";
import { cartModel } from "../src/daos/mongo/cart.dao.js";
import { createHash } from "../src/utils/encrypt.util.js";

dotenv.config();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email) {
    throw new Error("ADMIN_EMAIL is required.");
  }
  if (!MONGO_URL) {
    throw new Error("MONGO_URL is required.");
  }

  await mongoose.connect(MONGO_URL);
  try {
    const existing = await userModel.findOne({ email: email });
    if (existing) {
      existing.role = "admin";
      await existing.save();
      console.log(`Promoted existing user ${email} to admin.`);
      return;
    }

    if (!password || password.length < 12) {
      throw new Error(
        "ADMIN_PASSWORD (at least 12 characters) is required to create a new admin."
      );
    }
    const cart = await cartModel.create({ products: [] });
    await userModel.create({
      first_name: process.env.ADMIN_FIRST_NAME || "Admin",
      last_name: process.env.ADMIN_LAST_NAME || "",
      email: email,
      password: createHash(password),
      role: "admin",
      cid: String(cart._id),
    });
    console.log(`Created admin user ${email}.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
