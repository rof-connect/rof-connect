import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// Signature des informations envoyées à North Prospect : prouve que l'envoi vient bien d'une fiche de ROF Connect.
// North Prospect la fait vérifier par /api/north-prospect/verifier, sans jamais connaître la clé. Serveur seulement.
const DUREE_S = 24 * 3600;

const empreinte = (texte: string) => createHash("sha256").update(texte, "utf8").digest("hex");

function sceau(cle: string, expire: string, unique: string, hash: string) {
  return createHmac("sha256", cle).update(`north-prospect-v1|${expire}|${unique}|${hash}`).digest("hex");
}

export function signerPourNP(donnees: string) {
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!cle) return "";
  const expire = String(Math.floor(Date.now() / 1000) + DUREE_S);
  const unique = randomBytes(12).toString("hex");
  return `${expire}.${unique}.${sceau(cle, expire, unique, empreinte(donnees))}`;
}

export function signatureNPValide(hash: string, signature: string) {
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const m = /^(\d{10})\.([a-f0-9]{24})\.([a-f0-9]{64})$/.exec(signature);
  if (!cle || !m || !/^[a-f0-9]{64}$/.test(hash) || Number(m[1]) < Date.now() / 1000) return false;
  return timingSafeEqual(Buffer.from(m[3], "hex"), Buffer.from(sceau(cle, m[1], m[2], hash), "hex"));
}
