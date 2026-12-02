import { next } from "@vercel/functions";
import { getAccess } from "./lib/admin.js";

// Only "Tổng hợp" has no login UI of its own — it must already be
// reached through index.html after /api/admin-gate confirms access.
// truy_thu.html and weekly-report.html contain their own Google
// Sign-In widget and must stay publicly loadable (anonymous visitors
// log in from inside them); their real data is already protected at
// the API level (api/data.js checks the session on every request).
const ADMIN_ONLY_PAGES = new Set(["/tong_hop.html"]);

export default function proxy(request) {
  const url = new URL(request.url);

  if (ADMIN_ONLY_PAGES.has(url.pathname)) {
    const cookieHeader = request.headers.get("cookie") || "";
    const access = getAccess({ headers: { cookie: cookieHeader } });
    if (!access.session || !access.allowed) {
      return Response.redirect(new URL("/index.html", request.url), 302);
    }
  }

  return next();
}
