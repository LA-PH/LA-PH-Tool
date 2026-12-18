import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "gym_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 hours

export type SessionRole = "owner" | "admin";

export interface SessionPayload {
  role: SessionRole;
  /** Display name attributed to entries created in this session, e.g. "Stella", "Giannis", "KK". */
  name: string;
}

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is not set.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      (payload.role === "owner" || payload.role === "admin") &&
      typeof payload.name === "string"
    ) {
      return { role: payload.role, name: payload.name };
    }
    return null;
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = SESSION_DURATION_SECONDS;
