import { signatureNPValide } from "@/lib/north-prospect-signature";

/** Appelée par le serveur de North Prospect : reçoit une empreinte et une signature (aucune donnée personnelle), répond oui ou non. */
export async function POST(request: Request) {
  const corps = (await request.json().catch(() => null)) as { h?: unknown; s?: unknown } | null;
  return Response.json({ ok: typeof corps?.h === "string" && typeof corps.s === "string" && signatureNPValide(corps.h, corps.s) });
}
