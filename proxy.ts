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
  // Les pages publiques n'utilisent pas la session : le proxy ne s'y exécute pas (économie de calcul chez Vercel).
  matcher: ["/((?!(?:softball|baseball|equipes|varsity|calendrier|organisation|coaches|joindre|centre-entrainement|rof-connect|lfjmq|confidentialite)(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
