import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Cadre } from "@/components/site-v2/Cadre";
import { DonneesStructurees } from "@/components/site-v2/DonneesStructurees";
import { metaPage, organisationJsonLd } from "@/lib/site-v2/seo";
import { Bannieres } from "@/components/site-v2/Bannieres";
import { ReseauxSociaux } from "@/components/site-v2/ReseauxSociaux";
import { chargerEquipesPubliques } from "@/lib/site-v2/equipes";
import { CONTENU, FIELDLEVEL, GALERIES, HERO, NIVEAUX, FAQ_PARENTS, PARTENAIRES_LOGOS, affiliationsDe, colonnesLogos, lienFieldLevel, sportDe } from "@/lib/site-v2/donnees";

export const dynamic = "force-dynamic";

/** Le titre suit le volet affiché : « Softball élite » ou « Baseball élite » (le volet baseball ne doit pas se présenter comme du softball). */
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ sport?: string }> }): Promise<Metadata> {
  const sport = sportDe((await searchParams).sport);
  const baseball = sport === "baseball";
  return metaPage({
    titre: `Royal On Field — ${baseball ? "Baseball" : "Softball"} élite au Québec`,
    description: baseball
      ? "Programme élite de baseball à Repentigny : équipes de 8U à Prep School, champions provinciaux Petite Ligue Québec, engagements collégiaux et parcours vers les programmes universitaires."
      : "Programme élite de softball féminin à Repentigny : équipes de 10U à Varsity, championnes canadiennes, tournois aux États-Unis et engagements universitaires.",
    chemin: baseball ? "/baseball" : "/softball",
    sport,
  });
}

const Icone = ({ children }: { children: React.ReactNode }) => (
  <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    {children}
  </svg>
);

/** « 16U Dostaler » : niveau « 16U » en grand, nom « Dostaler » dessous (le nom complet reste « 16U Dostaler »). */
function niveauNom(nom: string) {
  const m = nom.match(/^(\d{1,2}(?:\/\d{1,2})?U)\s+(.+)$/i);
  return m ? { niveau: m[1], reste: m[2] } : { niveau: nom, reste: "" };
}

/** Visuel de marque d'une carte d'équipe (CSS seulement), remplacé par la photo de l'équipe quand elle existe dans ROF Connect. */
function VisuelEquipe({ etiquette, photo, alt }: { etiquette?: string; photo?: string | null; alt?: string }) {
  return (
    <div className="team-visuel">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="team-photo" src={photo} alt={alt ?? ""} loading="lazy" />
      ) : (
        <>
          <span className="losange l1" aria-hidden />
          <span className="losange l2" aria-hidden />
          <Image className="team-logo" src="/logo-r.png" alt="" width={46} height={46} />
        </>
      )}
      {etiquette && (
        <span className="team-tags">
          <span className="team-tag">{etiquette}</span>
        </span>
      )}
    </div>
  );
}

export default async function SiteV2({ searchParams }: { searchParams: Promise<{ sport?: string }> }) {
  const { sport: param } = await searchParams;
  const sport = sportDe(param);
  const c = CONTENU[sport];
  const { equipes, source } = await chargerEquipesPubliques(sport);

  const stats: [string, string][] = [...c.stats];
  // Pas de nombre de joueuses dans la bande ; le baseball ajoute seulement le nombre d'équipes.
  if (sport === "baseball" && equipes.length > 0) stats.unshift([String(equipes.length), "Équipes"]);
  const qEquipes = equipes.length ? `${equipes.length} équipe${equipes.length > 1 ? "s" : ""} · ${NIVEAUX[sport]}` : NIVEAUX[sport];
  const qEngagees = c.engagees.length ? `${c.engagees.length} athlètes ${sport === "baseball" ? "engagés" : "signées"}` : "Les premiers à venir";

  return (
    <Cadre sport={sport} accueil provisoire={source === "provisoire"}>
        <DonneesStructurees data={organisationJsonLd()} />
        {/* HERO */}
        <section className="hero">
          <div className="photo">
            <Image src={HERO[sport].src} alt={HERO[sport].alt} fill priority quality={70} sizes="100vw" style={{ objectPosition: HERO[sport].position }} />
          </div>
          <svg className="diamond" aria-hidden>
            <use href="#diamondArt" />
          </svg>
          <div className="wrap content">
            <div className="kicker">{c.kicker}</div>
            <h1>
              EARN THE
              <br />
              <span className="gold">CROWN.</span>
            </h1>
            <p className="lead">{c.accroche}</p>
            <div className="btns">
              <a className="btn solid" href="#recrutement">Le parcours Royal →</a>
              <a className="btn ghost" href="#equipes">Nos équipes</a>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <div className="statbar">
          <div className="wrap" data-n={Math.min(stats.length, 4)}>
            {stats.map(([b, s]) => (
              <div className="stat" key={s}>
                <b>{b}</b>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Accès rapides */}
        <nav className="quick" aria-label="Accès rapides">
          <div className="wrap">
            <a href="#equipes">
              <Icone>
                <circle cx="9" cy="8" r="3.5" />
                <circle cx="17" cy="9" r="2.5" />
                <path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M15 14.6c2.8-.2 5.3 1.3 6 4.4" />
              </Icone>
              <strong>Équipes</strong>
              <small>{qEquipes}</small>
            </a>
            <a href="#calendrier">
              <Icone>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </Icone>
              <strong>Calendrier</strong>
              <small>Tournois & showcases</small>
            </a>
            <a href="#recrutement">
              <Icone>
                <path d="M12 3l9 5-9 5-9-5 9-5z" />
                <path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" />
              </Icone>
              <strong>Recrutement</strong>
              <small>NCAA · NAIA · NJCAA</small>
            </a>
            <a href="#engagements">
              <Icone>
                <path d="M12 15l-4 6 1-5-4-3 5-.5L12 8l2 4.5 5 .5-4 3 1 5z" />
              </Icone>
              <strong>Engagements</strong>
              <small>{qEngagees}</small>
            </a>
            <Link href="/connexion">
              <Icone>
                <rect x="4" y="3" width="16" height="18" rx="3" />
                <path d="M9 17h6" />
                <circle cx="12" cy="9" r="2.5" />
              </Icone>
              <strong>ROF Connect</strong>
              <small>Espace membres</small>
            </Link>
          </div>
        </nav>

        {/* ÉQUIPES (choisies par la Direction dans ROF Connect) */}
        <section className="block" id="equipes">
          <div className="wrap">
            <div className="head">
              <h2>
                Nos équipes <em>de {c.mot.toLowerCase()}</em>
              </h2>
              <Link className="more" href={`/joindre?sport=${sport}`}>Joindre le programme →</Link>
            </div>
            {equipes.length > 0 ? (
              <>
              <div className="teams">
                {c.aVenir && (
                  <Link className="team team-carte team-avenir" href="/varsity">
                    <VisuelEquipe etiquette={c.aVenir.etiquette} />
                    <div className="team-bandeau">
                      <span className="team-cat">{c.aVenir.niveau}</span>
                      <span className="team-coach">{c.aVenir.nom}</span>
                    </div>
                  </Link>
                )}
                {equipes.map((t) => {
                  const { niveau, reste } = niveauNom(t.nom);
                  return (
                    <Link key={t.id} className={`team team-carte${t.vedette ? " feat" : ""}`} href={t.roster || t.matchs ? `/equipes/${t.id}` : "/inscription"}>
                      <VisuelEquipe etiquette={t.categorie} photo={t.photo} alt={`Photo de l'équipe ${t.nom}`} />
                      <div className="team-bandeau">
                        <span className="team-cat">{niveau}</span>
                        {reste && <span className="team-coach">Coach {reste}</span>}
                        {t.description && <div className="desc">{t.description}</div>}
                      </div>
                    </Link>
                  );
                })}
              </div>
              </>
            ) : (
              <p style={{ color: "#4A5570" }}>Les équipes {c.mot.toLowerCase()} de la saison seront publiées ici bientôt.</p>
            )}
            {c.volet && (
              <div className="volet">
                <h3>{c.volet.titre}</h3>
                {c.volet.groupes.map((g) => (
                  <div className="volet-groupe" key={g.nom}>
                    <h4>
                      {g.nom}
                      {g.sous && <small> ({g.sous})</small>}
                    </h4>
                    <div className="teams teams-volet">
                      {g.equipes.map((e) => (
                        <div className="team team-statique" key={e.niveau}>
                          <div className="big" aria-hidden>{e.niveau.replace("Sec. ", "")}</div>
                          <div className="lvl">{e.niveau}</div>
                          <div className="team-nom">{e.nom}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CALENDRIER */}
        <section className="block dark" id="calendrier">
          <div className="wrap">
            <div className="head">
              <h2>
                Calendrier <em>{c.saison}</em>
              </h2>
              {c.noteCalendrier && <span className="pill">{c.noteCalendrier}</span>}
              <Link className="btn solid btn-horaire" href={`/calendrier?sport=${sport}`}>Horaire de chaque équipe →</Link>
            </div>
            {c.calendrier.length > 0 && <p className="cal-note">Dates et lieux à confirmer — mis à jour au fur et à mesure.</p>}
            <div className="sched">
              {c.calendrier.length > 0 ? (
                c.calendrier.filter((e) => e.important).map((e) => (
                  <div className="ev" key={e.t}>
                    <div className="date">
                      <b>{e.m}</b>
                      <span>{e.y}</span>
                    </div>
                    <div>
                      <h3>{e.t}</h3>
                      <p>{e.p || "Lieu à confirmer"}</p>
                    </div>
                    <span className={`pill${e.hl ? " hl" : ""}`}>{e.tag}</span>
                  </div>
                ))
              ) : (
                <div className="empty">
                  <h3>Calendrier 2027 à venir</h3>
                  <p>{c.videCalendrier}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PALMARÈS */}
        <section className="block" id="palmares">
          <div className="wrap">
            <div className="head">
              <h2>
                Le palmarès <em>parle.</em>
              </h2>
            </div>
            {c.bannieres.length > 0 ? (
              // Toutes les bannières ensemble, de l'année la plus récente à la plus ancienne.
              <Bannieres bande items={[...c.bannieres].sort((x, y) => Number(y.annee) - Number(x.annee))} titre="Bannières de championnat" />
            ) : (
              <div className="honor" style={{ textAlign: "center", borderTopColor: "var(--accent)" }}>
                <div className="yr" style={{ fontSize: 44 }}>Le prochain chapitre s&apos;écrit.</div>
                <p style={{ marginTop: 10, color: "#4A5570" }}>{c.videPalmares}</p>
              </div>
            )}
          </div>
        </section>

        {/* RECRUTEMENT */}
        <section className="block" id="recrutement" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="recruit">
              <div className="visual">
                <svg style={{ position: "absolute", right: -80, top: -40, width: 460, opacity: 0.12 }} aria-hidden>
                  <use href="#diamondArt" />
                </svg>
                <div className="kicker">Recrutement</div>
                <h3>
                  Le parcours
                  <br />
                  <span>Royal.</span>
                </h3>
                <p>{c.lead}</p>
              </div>
              <div className="steps">
                {c.etapes.map((e) => (
                  <div className="step" key={e.n}>
                    <div className="n">{e.n}</div>
                    <div>
                      <h4>{e.t}</h4>
                      <p>{e.d}</p>
                    </div>
                  </div>
                ))}
                <div className="actions">
                  <Link className="btn blue" href={`/parcours?sport=${sport}`}>Questionnaire de parcours →</Link>
                  <Link className="btn solid" href="/inscription">Créer mon profil</Link>
                  {lienFieldLevel(FIELDLEVEL[sport]) && (
                    <a className="btn ghost-clair" href={lienFieldLevel(FIELDLEVEL[sport])} target="_blank" rel="noopener noreferrer">
                      Notre profil FieldLevel
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PARCOURS ACADÉMIQUE (softball) */}
        {c.academique.length > 0 && (
          <section className="block" id="academique" style={{ paddingTop: 0 }}>
            <div className="wrap">
              <div className="head">
                <h2>
                  Le parcours <em>académique</em>
                </h2>
              </div>
              <ol className="acad">
                {c.academique.map((a, i) => (
                  <li key={a.t}>
                    <span className="n">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{a.t}</h3>
                      <p>{a.d}</p>
                      {a.lien && (
                        <a href={a.lien} target="_blank" rel="noopener noreferrer">
                          En savoir plus →
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ENGAGEMENTS */}
        <section className="block dark" id="engagements">
          <div className="wrap">
            <div className="head">
              <h2>
                {sport === "baseball" ? (
                  <>
                    Engagements <em>collégiaux</em>
                  </>
                ) : (
                  <>
                    Committed. <em>{c.engagementsSous}</em>
                  </>
                )}
              </h2>
              <span className="pill hl">#EarnTheCrown</span>
            </div>
            {c.engagees.length > 0 ? (
              <div className="commits">
                {c.engagees.map((e) => (
                  <figure className="commit-photo" key={e.who}>
                    <div className="commit-visuel">
                      {e.photo ? (
                        <Image src={e.photo} alt={`${e.who}, engagement avec ${e.s}`} fill loading="lazy" sizes="(min-width: 1000px) 400px, 90vw" />
                      ) : (
                        <svg aria-hidden>
                          <use href="#diamondArt" />
                        </svg>
                      )}
                    </div>
                    <figcaption>
                      <b>{e.who}</b>
                      <span>{e.s}</span>
                      <em>
                        {e.m} · {e.c}
                      </em>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div className="empty">
                <h3>Ton nom ici.</h3>
                <p>{c.videEngagements}</p>
                <p style={{ marginTop: 18 }}>
                  <Link className="btn solid" href={`/parcours?sport=${sport}`}>Commencer mon parcours →</Link>
                </p>
              </div>
            )}
          </div>
        </section>

        {/* GALERIE */}
        <section className="block" id="galerie">
          <div className="wrap">
            <div className="head">
              <h2>
                En <em>images</em>
              </h2>
            </div>
            <div className={`gallery${GALERIES[sport].length > 5 ? " gallery-auto" : ""}`}>
              {GALERIES[sport].map((g) => (
                <div className="g" key={g.src}>
                  <Image src={g.src} alt={g.alt} fill loading="lazy" sizes="(min-width: 1000px) 40vw, 50vw" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ROF CONNECT */}
        <section className="block" id="connect" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="connect">
              <svg style={{ position: "absolute", right: -120, bottom: -140, width: 520, opacity: 0.08 }} aria-hidden>
                <use href="#diamondArt" />
              </svg>
              <div>
                <div className="kicker">Espace membres</div>
                <h2>
                  ROF
                  <br />
                  <span>Connect.</span>
                </h2>
                <p>La plateforme des joueurs, des parents et des entraîneurs : horaires, plans d&apos;entraînement, bibliothèque vidéo, messagerie et suivi du parcours de recrutement.</p>
                <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
                  <Link className="btn solid" href="/connexion">Se connecter →</Link>
                  <Link className="btn ghost" href="/inscription">Créer un profil Prospect</Link>
                </div>
              </div>
              <ul>
                <li><i />Horaires et présences par équipe</li>
                <li><i />Plans d&apos;entraînement et bibliothèque vidéo</li>
                <li><i />Calculateur d&apos;admissibilité NCAA</li>
                <li><i />Liens GameChanger et FieldLevel</li>
              </ul>
            </div>
          </div>
        </section>

        {/* PARTENAIRES ET AFFILIATIONS */}
        <section className="block" id="partenaires" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="head">
              <h2>
                Nos <em>partenaires</em>
              </h2>
            </div>
            <GrilleLogos
              classe="logos-partenaires"
              logos={PARTENAIRES_LOGOS}
              cols={colonnesLogos(PARTENAIRES_LOGOS.length, { d: 6, t: 3, m: 3 })}
            />
            <h3 className="logos-sous-titre">
              Affiliations <em>et circuits</em>
            </h3>
            <GrilleLogos
              classe="logos-affiliations"
              logos={affiliationsDe(sport)}
              cols={colonnesLogos(affiliationsDe(sport).length, { d: 7, t: 5, m: 3 })}
            />
          </div>
        </section>

      <ReseauxSociaux sport={sport} />

      {sport === "softball" && (
        <section className="block faq" id="faq" aria-labelledby="faq-titre">
          <div className="wrap">
            <div className="head">
              <h2 id="faq-titre">
                Questions <em>des parents</em>
              </h2>
            </div>
            <div className="faq-liste">
              {FAQ_PARENTS.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q}</summary>
                  <div className="faq-rep">
                    {f.r && <p>{f.r}</p>}
                    {f.liste && (
                      <ul>
                        {f.liste.map((l) => (
                          <li key={l.t}>
                            <b>{l.t}</b> : {l.d}
                          </li>
                        ))}
                      </ul>
                    )}
                    {f.boutons && (
                      <div className="faq-boutons">
                        {f.boutons.map((b) => (
                          <Link key={b.label} className={`btn ${b.plein ? "solid" : "ghost"}`} href={b.href}>
                            {b.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </Cadre>
  );
}

/** Grille de logos centrée : le nombre de colonnes est choisi pour qu'aucun logo ne reste seul sur sa ligne. */
function GrilleLogos({ classe, logos, cols }: { classe: string; logos: { nom: string; src: string; gris?: boolean }[]; cols: { d: number; t: number; m: number } }) {
  const style = { "--cd": cols.d, "--ct": cols.t, "--cm": cols.m } as React.CSSProperties;
  return (
    <ul className={`logos-grille ${classe}`} style={style} data-reste-m={logos.length % cols.m}>
      {logos.map((l) => (
        <li key={l.nom} className={l.gris ? "logo-gris" : undefined}>
          <Image src={l.src} alt={l.nom} fill loading="lazy" sizes="(max-width: 600px) 33vw, 220px" />
        </li>
      ))}
    </ul>
  );
}
