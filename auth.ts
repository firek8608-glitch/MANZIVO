import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "./db";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type UserRole,
} from "./auth-crypto";

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  full_name: string;
  age_group: string;
  guardian_consent: number;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, email, role, full_name, age_group, guardian_consent, is_active
       FROM users WHERE id = ?`
    )
    .get(Number(payload.sub)) as
    | (AuthUser & { is_active: number })
    | undefined;

  if (!row || !row.is_active) return null;
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    full_name: row.full_name,
    age_group: row.age_group,
    guardian_consent: row.guardian_consent,
  };
}

export async function setSessionCookie(
  res: NextResponse,
  user: { id: number; email: string; role: UserRole; full_name: string }
): Promise<void> {
  const token = await signSessionToken({
    sub: String(user.id),
    email: user.email,
    role: user.role,
    name: user.full_name,
  });

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAuth(
  allowedRoles?: UserRole[]
): Promise<{ user: AuthUser } | { errorResponse: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: "You do not have permission to access this resource." },
        { status: 403 }
      ),
    };
  }
  return { user };
}
