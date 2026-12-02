import { next } from "@vercel/functions";
import { verifySession } from "./lib/session.js";
import { getAccess } from "./lib/admin.js";

const ADMIN_ONLY_PAGES = new Set(["/tong_hop.html"]);
const SESSION_ONLY_PAGES = new Set(["/truy_thu.html", "/weekly-report.html"]);

export default function proxy(request) {
  const url = new URL(request.url);
  const cookieHeader = request.headers.get("cookie") || "";
  const fakeReq = { headers: { cookie: cookieHeader } };
  const secret = process.env.SESSION_SECRET;

  if (ADMIN_ONLY_PAGES.has(url.pathname)) {
    const access = getAccess(fakeReq);
    if (!access.session || !access.allowed) {
      return Response.redirect(new URL("/index.html", request.url), 302);
    }
    return next();
  }

  if (SESSION_ONLY_PAGES.has(url.pathname)) {
    const session = secret ? verifySession(cookieHeader, secret) : null;
    if (!session) {
      return Response.redirect(new URL("/index.html", request.url), 302);
    }
    return next();
  }

  return next();
}
