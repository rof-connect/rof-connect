/** Affiché tout de suite quand on change de page, pendant que le contenu arrive. */
export default function ChargementMembres() {
  return (
    <main aria-busy="true" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-5 py-8">
      <span role="status" className="sr-only">
        Chargement… / Loading…
      </span>
      <div className="h-4 w-28 animate-pulse rounded bg-rof-carte-haut" />
      <div className="h-9 w-3/4 animate-pulse rounded bg-rof-carte-haut" />
      {[0, 1, 2].map((n) => (
        <div key={n} className="h-28 w-full animate-pulse rounded-xl border border-rof-ligne bg-rof-carte-haut" />
      ))}
    </main>
  );
}
