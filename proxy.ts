import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  // Ancienne adresse de l'accueil du site public → adresse finale : /baseball ou /softball.
  const url = request.nextUrl;
  if (url.pathname === "/site-v2") {
    const cible = url.clone();
    cible.pathname = url.searchParams.get("sport") === "baseball" ? "/baseball" : "/softball";
    cible.searchParams.delete("sport");
    return NextResponse.redirect(cible, 307);
  }
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
