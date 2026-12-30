import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Icône de l'app (écran d'accueil) : le logo ROF couronné sur le noir de la charte. */
export async function iconeApp(taille: number) {
  const logo = `data:image/png;base64,${await readFile(join(process.cwd(), "public", "logo-r.png"), "base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B0B0D" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={Math.round(taille * 0.84)} height={Math.round(taille * 0.84)} />
      </div>
    ),
    { width: taille, height: taille },
  );
}
