import { NextResponse } from "next/server";
export const runtime = "nodejs";
export async function GET(request: Request) { const url = new URL(request.url); const to = url.searchParams.get("return_to") || "/pages/portal-cidadao.html"; const destination = to.startsWith("/") && !to.startsWith("//") ? to : "/pages/portal-cidadao.html"; const response = NextResponse.redirect(new URL(destination, url.origin)); response.cookies.set("raphaa_session", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 }); return response; }
