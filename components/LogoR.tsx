import Image from "next/image";

/** Le logo officiel de Royal On Field (le R couronné), le même qu'à la connexion et sur le site. */
export function LogoR({ h = 96 }: { h?: number }) {
  return <Image src="/logo-r.png" alt="Royal On Field" width={h} height={h} priority />;
}
