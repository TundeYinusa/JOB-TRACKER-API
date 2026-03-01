
import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};

["MONGODB_URI", "JWT_SECRET"].forEach((k) => {
  if (!env[k]) throw new Error(`Missing env var: ${k}`);
});