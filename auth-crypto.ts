import { scryptSync, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET_RAW =
  process.env.JWT_SECRET || "manzivo-local-dev-secret-change-in-production-2026";
const JWT_KEY = new TextEncoder().encode(JWT_SECRET_RAW);

export const SESSION_COOKIE_NAME = "manzivo_session";

export type UserRole = "student" | "counsellor" | "admin";

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, "hex");
    const derivedBuf = scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_KEY);
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_KEY);
    if (!payload.sub || !payload.email || !payload.role) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      role: payload.role as UserRole,
      name: String(payload.name ?? ""),
    };
  } catch {
    return null;
  }
}
