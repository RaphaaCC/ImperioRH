import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

export type ChatGPTUser = { userId: string; displayName: string; email: string; fullName: string | null };
const COOKIE = "raphaa_session";
function secret() { const value = process.env.SESSION_SECRET; if (!value || value.length < 32) throw new Error("Set SESSION_SECRET to a random value of at least 32 characters."); return value; }
export function createSessionToken(user: ChatGPTUser) { const payload = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + 1000 * 60 * 60 * 24 * 14 })).toString("base64url"); const sig = createHmac("sha256", secret()).update(payload).digest("base64url"); return `${payload}.${sig}`; }
export async function getChatGPTUser(): Promise<ChatGPTUser | null> { const token = (await cookies()).get(COOKIE)?.value; if (!token) return null; const [payload, sig] = token.split("."); if (!payload || !sig) return null; const expected = createHmac("sha256", secret()).update(payload).digest(); let actual: Buffer; try { actual = Buffer.from(sig, "base64url"); } catch { return null; } if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null; try { const user = JSON.parse(Buffer.from(payload, "base64url").toString()); if (user.exp < Date.now()) return null; return { userId: user.userId, displayName: user.displayName, email: user.email, fullName: user.fullName }; } catch { return null; } }
export async function requireChatGPTUser(returnTo: string): Promise<ChatGPTUser> { const user = await getChatGPTUser(); if (user) return user; redirect(`/pages/portal-cidadao.html?return_to=${encodeURIComponent(returnTo)}`); }
export function chatGPTSignInPath(returnTo: string) { return `/pages/portal-cidadao.html?return_to=${encodeURIComponent(returnTo)}`; }
export function chatGPTSignOutPath(returnTo = "/") { return `/api/auth/logout?return_to=${encodeURIComponent(returnTo)}`; }
