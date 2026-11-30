import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { randomUUID } from "node:crypto";

function getSecret() {
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("APP_SECRET must be set to a random value of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function signIdentityResult(payload: {
  email: string;
  idImageSha256: string;
  faceMatchScore: number;
  livenessScore: number;
  userId?: string;
  context: "registration" | "document_request";
}) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(getSecret());
}

export async function verifyIdentityResult(token: string) {
  const { payload } = await jwtVerify(token, getSecret());
  return payload;
}
