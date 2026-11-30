import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export function digestOtp(email: string, code: string) {
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("APP_SECRET must be set to a random value of at least 32 characters.");
  }
  return createHmac("sha256", secret).update(`${email.toLowerCase()}:${code}`).digest("hex");
}

export function otpMatches(email: string, code: string, expectedDigest: string) {
  const actual = Buffer.from(digestOtp(email, code), "hex");
  const expected = Buffer.from(expectedDigest, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
