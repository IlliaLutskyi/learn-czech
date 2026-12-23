import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export default clerkMiddleware(async (auth, req) => {
  const path = req.nextUrl.pathname;
  const isAuthRoute = path == "/login" || path == "/verify";

  const { isAuthenticated, sessionClaims } = await auth();
  const metadata = sessionClaims?.metadata as { role: string } | undefined;

  if (!isAuthenticated) {
    if (isAuthRoute) return NextResponse.next();
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAuthenticated && metadata?.role != "admin") {
    return NextResponse.json(
      { message: "Sorry🫈..., but you are not allowed to be here" },
      { status: 401 },
    );
  }

  if (isAuthenticated && metadata?.role == "admin" && isAuthRoute) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
    // Always run for Clerk-specific frontend API routes
    "/__clerk/(.*)",
  ],
};
