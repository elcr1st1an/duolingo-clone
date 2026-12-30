import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { NextRequest } from "next/server";
import { execute, one, type DbRow } from "@/lib/server/db";

const scrypt = promisify(scryptCallback);
const COOKIE_NAME = "lingo_session";
const SESSION_DAYS = 30;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64) as Buffer;
  return `scrypt:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hex] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = await scrypt(password, salt, expected.length) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function sessionCookie(token: string, maxAge = SESSION_DAYS * 24 * 60 * 60) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await execute("DELETE FROM auth_sessions WHERE expires_at < NOW()");
  await execute("INSERT INTO auth_sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))", [userId, tokenHash, SESSION_DAYS]);
  return token;
}

export async function currentSessionUser(request: NextRequest): Promise<DbRow | null> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return one("SELECT u.* FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>NOW() LIMIT 1", [tokenHash]);
}

export async function revokeSession(request: NextRequest): Promise<void> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await execute("DELETE FROM auth_sessions WHERE token_hash=?", [tokenHash]);
}

export function adminEmailAllowed(email: string): boolean {
  const allowed = (process.env.LINGO_ADMIN_EMAILS || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(email.toLowerCase());
}

export function adminSetupTokenMatches(candidate: string): boolean {
  const expected = process.env.LINGO_ADMIN_SETUP_TOKEN || "";
  if (expected.length < 12 || candidate.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

function loginAttemptKey(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

export async function loginIsLocked(email: string): Promise<boolean> {
  const row = await one("SELECT locked_until FROM auth_login_attempts WHERE attempt_key=? LIMIT 1", [loginAttemptKey(email)]);
  return Boolean(row?.locked_until && new Date(String(row.locked_until).replace(" ", "T") + "Z").getTime() > Date.now());
}

export async function recordFailedLogin(email: string): Promise<void> {
  const key = loginAttemptKey(email);
  await execute(`INSERT INTO auth_login_attempts (attempt_key,failed_attempts,window_started_at,locked_until)
    VALUES (?,1,NOW(),NULL)
    ON DUPLICATE KEY UPDATE
      locked_until=IF(window_started_at < NOW()-INTERVAL 15 MINUTE, NULL, IF(failed_attempts >= 7, DATE_ADD(NOW(),INTERVAL 15 MINUTE), locked_until)),
      failed_attempts=IF(window_started_at < NOW()-INTERVAL 15 MINUTE, 1, LEAST(failed_attempts+1,8)),
      window_started_at=IF(window_started_at < NOW()-INTERVAL 15 MINUTE, NOW(), window_started_at)`, [key]);
}

export async function clearFailedLogins(email: string): Promise<void> {
  await execute("DELETE FROM auth_login_attempts WHERE attempt_key=?", [loginAttemptKey(email)]);
}

export function safeUser(user: DbRow) {
  return {
    id: Number(user.id), username: user.username, display_name: user.display_name,
    avatar_emoji: user.avatar_emoji, email: user.email || null, role: user.role || "student",
    first_name: user.first_name || "", last_name: user.last_name || "",
    student_number: user.student_number || "", class_group_id: user.class_group_id ? Number(user.class_group_id) : null,
    is_demo: Boolean(user.is_demo), streak: Number(user.streak), longest_streak: Number(user.longest_streak),
    total_xp: Number(user.total_xp), hearts: Number(user.hearts), max_hearts: Number(user.max_hearts),
    gems: Number(user.gems), daily_xp_goal: Number(user.daily_xp_goal),
    last_active_date: user.last_active_date ? String(user.last_active_date).slice(0, 10) : null,
  };
}
