import { NextRequest, NextResponse } from "next/server";
import { getEnvironment } from "./lib/env";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const customerProtected =
    /^\/(en|fr|ar)\/(account|orders|profile|addresses)(\/|$)/.test(pathname);

  if (!pathname.startsWith("/admin") && !customerProtected) {
    return NextResponse.next();
  }

  if (customerProtected) {
    return new NextResponse("Customer authentication is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  let user: string | undefined;
  let password: string | undefined;
  try {
    const environment = getEnvironment();
    user = environment.ADMIN_BASIC_USER;
    password = environment.ADMIN_BASIC_PASSWORD;
  } catch {
    return new NextResponse("Admin configuration is invalid.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (!user || !password) {
    return new NextResponse("Admin access is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const authorization = request.headers.get("authorization");
  if (authorization?.startsWith("Basic ")) {
    const decoded = Buffer.from(authorization.slice(6), "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    const suppliedUser = separator >= 0 ? decoded.slice(0, separator) : "";
    const suppliedPassword = separator >= 0 ? decoded.slice(separator + 1) : "";

    if (
      suppliedUser === user &&
      suppliedPassword === password
    ) {
      return NextResponse.next();
    }
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="TIUCI Admin", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/en/account/:path*",
    "/fr/account/:path*",
    "/ar/account/:path*",
    "/en/orders/:path*",
    "/fr/orders/:path*",
    "/ar/orders/:path*",
  ],
};
