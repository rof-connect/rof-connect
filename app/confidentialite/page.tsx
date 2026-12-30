import type { Metadata } from "next";
import Link from "next/link";
import { getDictionnaire } from "@/lib/i18n/server";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";

export const metadata: Metadata = {
  title: "Politique de confidentialité | Royal On Field",
  description: "Comment Royal On Field recueille, utilise et protège les renseignements personnels.",
};

const COURRIEL = "info@royalonfield.ca";

type Section = { titre: string; texte?: string[]; liste?: string[] };

const FR: { titre: string; maj: string; retour: string; intro: string; sections: Section[] } = {
  titre: "Politique de confidentialité",
  maj: "Dernière mise à jour : 15 décembre 2026",
  retour: "← Retour au site",
  intro:
    "Royal On Field (Repentigny, Québec) exploite le site royalonfield.ca et l'application ROF Connect. Cette politique explique quels renseignements personnels nous recueillons, pourquoi, qui peut les voir et quels sont vos droits.",
  sections: [
    {
      titre: "Responsable de la protection des renseignements personnels",
      texte: [`Nicholas Di Peco, Directeur Excellence : ${COURRIEL}. Écrivez-lui pour toute question, demande ou plainte.`],
    },
    {
      titre: "Les renseignements que nous recueillons",
      liste: [
        "Compte : nom, courriel et mot de passe. Le mot de passe est conservé sous forme chiffrée : personne ne peut le lire.",
        "Athlète : date de naissance, sport, sexe (baseball, choisi par le parent), équipe, positions, lance et frappe, numéro de chandail et, si saisis, taille, école, ville, année de graduation, photo et liens GameChanger ou FieldLevel.",
        "Parent ou tuteur : nom, téléphone et courriel.",
        "Santé : allergies et notes médicales. Ce champ est facultatif et n'est pas demandé à l'inscription.",
        "Utilisation de ROF Connect : présences, messages, réponses aux sondages et documents.",
        "Questionnaire de parcours : date de naissance, études, niveau d'anglais, projets sportifs et scolaires, coordonnées du parent.",
        "Infolettre : courriel et sport choisi.",
        "Demande d'évaluation : prénom de l'athlète, mois et année de naissance, niveau actuel, nom, courriel et téléphone du parent, message. La demande est envoyée par courriel à la Direction et n'est pas inscrite dans ROF Connect.",
      ],
    },
    {
      titre: "Pourquoi nous les utilisons",
      liste: [
        "Traiter les inscriptions et gérer les équipes, les horaires et les présences.",
        "Joindre la famille en cas de changement, d'annulation ou d'urgence.",
        "Assurer la sécurité de l'athlète pendant les activités.",
        "Préparer le parcours sportif et scolaire et produire le bilan demandé.",
        "Envoyer les avis, les rappels, les bilans et l'infolettre.",
        "Présenter les équipes et les réussites du programme sur le site public.",
      ],
      texte: ["Nous ne vendons aucun renseignement personnel."],
    },
    {
      titre: "Enfants et consentement",
      texte: [
        "Pour un enfant de moins de 14 ans, le compte et les renseignements doivent être fournis par un parent ou un tuteur, qui consent en son nom.",
        "L'autorisation d'utiliser les photos et les vidéos est demandée séparément. Elle est facultative et peut être retirée en tout temps.",
      ],
    },
    {
      titre: "Ce qui peut apparaître sur le site public",
      liste: [
        "Les alignements ne nomment aucun athlète de moins de 14 ans.",
        "Pour les 14 ans et plus : nom, positions, lance et frappe, numéro et, s'ils sont saisis, taille et année de graduation.",
        "L'école et la ville seulement si la famille le coche. La photo de profil seulement avec l'autorisation de photo.",
        "La famille peut masquer le profil du site public dans ROF Connect.",
        "Des photos d'équipes et d'activités ainsi que les engagements collégiaux et universitaires peuvent être publiés. Vous pouvez demander leur retrait.",
        "Un lien de présentation destiné aux recruteurs n'est actif que si la famille l'active. Elle choisit ce qu'il montre, y compris le contact du parent.",
      ],
    },
    {
      titre: "Qui a accès aux renseignements",
      texte: [
        "La Direction du Royal. Les entraîneurs ont accès aux renseignements des athlètes de leurs équipes, y compris les notes médicales et les coordonnées du parent. Les membres d'une équipe voient les messages et les noms nécessaires à la vie de l'équipe.",
        "Lorsque l'inscription à une ligue ou à un tournoi l'exige, les renseignements nécessaires peuvent être transmis à l'organisation responsable.",
      ],
    },
    {
      titre: "Fournisseurs et lieu de conservation",
      liste: [
        "Supabase : base de données, comptes et fichiers, conservés au Canada.",
        "Vercel : hébergement du site et de l'application, traitement aux États-Unis.",
        "Resend : envoi des courriels, à partir des États-Unis.",
        "GameChanger, FieldLevel, YouTube et Vimeo : contenus intégrés à certaines pages, soumis à leurs propres politiques.",
      ],
      texte: ["Certains renseignements peuvent donc être traités à l'extérieur du Québec."],
    },
    {
      titre: "Témoins (cookies)",
      texte: [
        "Le site utilise les témoins nécessaires à l'inscription, à la connexion et au choix de la langue. Il n'utilise pas de témoins publicitaires. Les contenus intégrés de services externes peuvent en déposer.",
      ],
    },
    {
      titre: "Conservation et sécurité",
      texte: [
        "Nous conservons les renseignements aussi longtemps qu'ils sont nécessaires aux fins décrites ci-dessus, puis nous les détruisons ou les rendons anonymes, sauf si la loi exige de les garder.",
        "Les échanges avec le site sont chiffrés et l'accès aux renseignements dépend du rôle de chaque personne.",
      ],
    },
    {
      titre: "Vos droits",
      texte: [
        `Vous pouvez demander à consulter vos renseignements ou ceux de votre enfant, à les corriger, à les obtenir dans un format informatique courant, à les faire supprimer ou à retirer votre consentement. Écrivez à ${COURRIEL}. Nous répondons dans les 30 jours.`,
        "Si la réponse ne vous satisfait pas, vous pouvez vous adresser à la Commission d'accès à l'information du Québec (cai.gouv.qc.ca).",
      ],
    },
    {
      titre: "Modifications",
      texte: ["Nous mettons cette page à jour lorsque nos pratiques changent. La date en haut de la page indique la dernière version."],
    },
  ],
};

const EN: typeof FR = {
  titre: "Privacy Policy",
  maj: "Last updated: December 15, 2026",
  retour: "← Back to the site",
  intro:
    "Royal On Field (Repentigny, Québec) runs the royalonfield.ca website and the ROF Connect app. This policy explains what personal information we collect, why, who can see it and what your rights are.",
  sections: [
    {
      titre: "Person in charge of the protection of personal information",
      texte: [`Nicholas Di Peco, Director of Excellence: ${COURRIEL}. Write to them with any question, request or complaint.`],
    },
    {
      titre: "Information we collect",
      liste: [
        "Account: name, email and password. The password is stored encrypted: nobody can read it.",
        "Athlete: date of birth, sport, sex (baseball, chosen by the parent), team, positions, throwing and batting hand, jersey number and, if entered, height, school, city, graduation year, photo and GameChanger or FieldLevel links.",
        "Parent or guardian: name, phone and email.",
        "Health: allergies and medical notes. This field is optional and is not requested at sign-up.",
        "Use of ROF Connect: attendance, messages, poll answers and documents.",
        "Pathway questionnaire: date of birth, studies, English level, athletic and academic plans, parent contact details.",
        "Newsletter: email and chosen sport.",
        "Evaluation request: athlete's first name, birth month and year, current level, parent's name, email and phone, message. The request is sent by email to the Direction and is not recorded in ROF Connect.",
      ],
    },
    {
      titre: "Why we use it",
      liste: [
        "To process registrations and manage teams, schedules and attendance.",
        "To reach the family about changes, cancellations or emergencies.",
        "To keep athletes safe during activities.",
        "To plan the athletic and academic pathway and produce the requested report.",
        "To send notices, reminders, reports and the newsletter.",
        "To present the program's teams and achievements on the public website.",
      ],
      texte: ["We do not sell personal information."],
    },
    {
      titre: "Children and consent",
      texte: [
        "For a child under 14, the account and the information must be provided by a parent or guardian, who consents on the child's behalf.",
        "Permission to use photos and videos is requested separately. It is optional and can be withdrawn at any time.",
      ],
    },
    {
      titre: "What may appear on the public website",
      liste: [
        "Rosters never name athletes under 14.",
        "For athletes 14 and over: name, positions, throwing and batting hand, number and, if entered, height and graduation year.",
        "School and city only if the family ticks the box. Profile photo only with photo permission.",
        "The family can hide the profile from the public website in ROF Connect.",
        "Team and activity photos, as well as college and university commitments, may be published. You can ask for their removal.",
        "A presentation link for recruiters is active only if the family turns it on. The family chooses what it shows, including the parent's contact details.",
      ],
    },
    {
      titre: "Who has access",
      texte: [
        "The Royal management. Coaches can see the information of athletes on their teams, including medical notes and parent contact details. Team members see the messages and names needed for team life.",
        "When registering for a league or tournament requires it, the necessary information may be shared with the organization in charge.",
      ],
    },
    {
      titre: "Service providers and storage location",
      liste: [
        "Supabase: database, accounts and files, stored in Canada.",
        "Vercel: website and app hosting, processing in the United States.",
        "Resend: email delivery, from the United States.",
        "GameChanger, FieldLevel, YouTube and Vimeo: content embedded in some pages, subject to their own policies.",
      ],
      texte: ["Some information may therefore be processed outside Québec."],
    },
    {
      titre: "Cookies",
      texte: [
        "The site uses the cookies needed to sign up, to sign in and to remember your language. It does not use advertising cookies. Embedded content from external services may set its own.",
      ],
    },
    {
      titre: "Retention and security",
      texte: [
        "We keep information as long as it is needed for the purposes above, then destroy or anonymize it, unless the law requires us to keep it.",
        "Connections to the site are encrypted and access to information depends on each person's role.",
      ],
    },
    {
      titre: "Your rights",
      texte: [
        `You may ask to see your information or your child's, correct it, receive it in a common electronic format, have it deleted or withdraw your consent. Write to ${COURRIEL}. We answer within 30 days.`,
        "If you are not satisfied with the answer, you may contact the Commission d'accès à l'information du Québec (cai.gouv.qc.ca).",
      ],
    },
    {
      titre: "Changes",
      texte: ["We update this page when our practices change. The date at the top shows the latest version."],
    },
  ],
};

export default async function ConfidentialitePage() {
  const { locale } = await getDictionnaire();
  const c = locale === "en" ? EN : FR;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link href="/" className="text-sm text-rof-gris underline">
          {c.retour}
        </Link>
        <LanguageToggle locale={locale} />
      </div>
      <p className="font-condensed text-sm uppercase tracking-[0.3em] text-rof-poudre">Royal On Field</p>
      <h1 className="mt-1 font-condensed text-3xl font-bold uppercase text-rof-texte">{c.titre}</h1>
      <p className="mt-1 text-sm text-rof-gris">{c.maj}</p>
      <p className="mt-4 text-rof-texte">{c.intro}</p>
      {c.sections.map((s) => (
        <section key={s.titre} className="mt-8">
          <h2 className="font-condensed text-xl font-bold uppercase text-rof-texte">{s.titre}</h2>
          {s.liste && (
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-rof-texte">
              {s.liste.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
          {s.texte?.map((t) => (
            <p key={t} className="mt-2 text-sm leading-relaxed text-rof-texte">
              {t}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
