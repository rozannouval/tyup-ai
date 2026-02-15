import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Tentukan route mana yang WAJIB login
// Kita biarkan halaman depan (/) bisa diakses publik (sesuai request: guest boleh coba 2x)
const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/chat(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
