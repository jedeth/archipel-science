/*
  LE CONFÉRENCIER : LE FILM D'UN CHAPITRE
  =======================================
  Le mode « film » du troisième brief (CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md, § 4.2), retenu par
  Jérôme le 10 décembre 2026. Prototype du 14 décembre 2026, sur le parcours de la seconde en
  mathématiques. Le conférencier suit un chapitre d'île en île, dans l'ordre du parcours, et
  raconte l'histoire des idées qu'on y rencontre. Il ne pose aucune question et ne passe par
  aucune IA : il ne lit que des textes déjà écrits dans le dépôt. Jérôme a vu le prototype et
  validé ses quatre choix le 14 décembre 2026 : l'histoire seule, les textes de « Réviser » sauf
  ceux « à vérifier », l'ordre du parcours, et pas encore de bateau sur l'océan ni de voix.

  CE QU'IL LIT, ET RIEN D'AUTRE
    - l'ouverture du chapitre : son anecdote « histoire » (src/parcours/) ;
    - une escale par île visitée : le nom de l'île et les titres des étapes qu'on y joue ;
    - pour chaque étape dont la carte porte une pastille datée : la carte (son recto, avec sa
      figure) et la pastille ;
    - en aparté : la phrase d'une route du parcours qui part d'une de ses étapes.
  Ses seuls mots à lui sont les intitulés (« Chapitre 7 sur 11 », « Escale », « Aparté »). Le
  champ « texte » d'un plan est toujours une copie exacte d'une donnée : film.test.js le vérifie.

  CE QU'IL NE MONTRE PAS : ni la règle ni la phrase drôle des cartes. Le conférencier raconte
  l'histoire, l'île enseigne, la carte se gagne en jouant. La zone « Réviser » donne les règles.

  CE QU'IL NE DIT JAMAIS : un texte marqué « à vérifier ». Le brief promet un conférencier qui
  ne se trompe jamais sur une date ; tant que Jérôme n'a pas validé une date, celles qui sont
  encore douteuses restent muettes. Le plan reste (l'intitulé, le titre), sans son texte.

    PARCOURS_DU_CONFERENCIER   les parcours qui ont un film (la seconde en maths, pour l'instant) ;
    filmDuChapitre(cle)        le film d'un chapitre, ou null ;
    dureeDuPlan(plan)          le temps d'un plan à l'écran, en secondes ;
    dureeDuFilm(film)          le temps du film entier, en secondes.

  Logique pure : rien ici ne touche à l'écran (voir Conferencier.svelte).
*/
import { PARCOURS, etapesDuParcours } from "../parcours/parcours.js";
import { trouverChapitre, PARCOURS_ET_CHAPITRES } from "../portes/chapitres.js";
import { ILE_DE } from "../carte/monde.js";
import { EPISODE } from "../carte/episodes.js";

// Le prototype se limite au parcours demandé par Jérôme le 14 décembre 2026. La logique vaut
// pour tout parcours : en ajouter un, c'est ajouter sa clé ici.
export const PARCOURS_DU_CONFERENCIER = ["seconde-maths"];

// La vitesse du défilement : un élève de seconde lit sans se presser autour de quinze signes
// par seconde. Un plan court reste au moins cinq secondes.
export const SIGNES_PAR_SECONDE = 14;
export const DUREE_MINIMALE = 5;

export function estAVerifier(texte) {
  return typeof texte === "string" && /à vérifier/i.test(texte);
}
// Le texte qu'on a le droit de dire, ou null.
function dicible(texte) {
  return typeof texte === "string" && texte.length > 0 && !estAVerifier(texte) ? texte : null;
}

/*
  Les apartés d'un parcours, rangés par l'étape où ils se disent.
  Une route relie deux étapes ; son aparté se dit à la première des deux que le parcours
  rencontre, et il mène vers l'autre. Renvoie : { etape: [{ vers, texte }] }.
*/
function apartesDuParcours(parcours) {
  const ordre = etapesDuParcours(parcours);
  const rang = (etape) => { const i = ordre.indexOf(etape); return i === -1 ? Infinity : i; };
  const apartes = {};
  for (const route of parcours.routes ?? []) {
    const [a, b] = route.entre;
    const [ici, vers] = rang(a) <= rang(b) ? [a, b] : [b, a];
    if (rang(ici) === Infinity) continue;
    (apartes[ici] ??= []).push({ vers, texte: route.phrase });
  }
  return apartes;
}

/*
  Le film d'un chapitre.
  Reçoit : la clé d'un chapitre (« seconde-maths/les-fonctions »).
  Renvoie : null si le chapitre n'existe pas ou si son parcours n'a pas de film ; sinon
    { cle, parcours, titre, numero, total, escales: [{ ile, nom }], plans, suivant }
  où « suivant » est le chapitre d'après dans le parcours ({ cle, titre }) ou null, et chaque
  plan a la forme :
    { genre: "ouverture", intitule, titre, texte }
    { genre: "escale",    intitule, titre, ile, escale, etapes: [titres] }
    { genre: "histoire",  intitule, titre, ile, escale, etape, carte, texte }
    { genre: "aparte",    intitule, titre, ile, escale, depuis, vers, versIle, texte }
  « escale » est le rang de l'escale où l'on se trouve dans « escales ».
*/
export function filmDuChapitre(cle) {
  const chapitre = trouverChapitre(cle);
  if (chapitre === null || !PARCOURS_DU_CONFERENCIER.includes(chapitre.parcours)) return null;
  const parcours = PARCOURS.find((p) => p.cle === chapitre.parcours);
  const chapitres = PARCOURS_ET_CHAPITRES.find((p) => p.cle === chapitre.parcours).chapitres;
  const numero = chapitres.findIndex((c) => c.cle === cle) + 1;
  const apartes = apartesDuParcours(parcours);

  const plans = [{ genre: "ouverture", intitule: `Chapitre ${numero} sur ${chapitres.length}`, titre: chapitre.titre, texte: dicible(chapitre.histoire) }];

  // Les escales : les étapes du chapitre, regroupées tant qu'elles restent sur la même île.
  const escales = [];
  for (const e of chapitre.etapes) {
    const derniere = escales[escales.length - 1];
    if (derniere && derniere.ile === e.ile) derniere.etapes.push(e);
    else escales.push({ ile: e.ile, nom: e.ileNom, etapes: [e] });
  }

  escales.forEach((escale, rang) => {
    plans.push({
      genre: "escale",
      intitule: escales.length > 1 ? `Escale ${rang + 1} sur ${escales.length}` : "Escale",
      titre: escale.nom,
      ile: escale.ile,
      escale: rang,
      etapes: escale.etapes.map((e) => e.titre),
    });
    for (const e of escale.etapes) {
      const pastille = dicible(e.carte?.pastille);
      if (pastille !== null) {
        plans.push({ genre: "histoire", intitule: `${escale.nom} · étape ${e.carte.numero}`, titre: e.titre, ile: escale.ile, escale: rang, etape: e.nom, carte: e.carte, texte: pastille });
      }
      for (const aparte of apartes[e.nom] ?? []) {
        const texte = dicible(aparte.texte);
        if (texte === null) continue;
        const versIle = ILE_DE[aparte.vers];
        plans.push({
          genre: "aparte",
          intitule: "Aparté",
          titre: `${EPISODE[e.nom]?.titre ?? e.titre} → ${EPISODE[aparte.vers]?.titre ?? aparte.vers}`,
          ile: escale.ile,
          escale: rang,
          depuis: e.nom,
          vers: aparte.vers,
          versIle: versIle ? { ile: versIle.cle, nom: versIle.nom } : null,
          texte,
        });
      }
    }
  });

  const apres = chapitres[numero] ?? null;
  return {
    cle,
    parcours: chapitre.parcours,
    titre: chapitre.titre,
    numero,
    total: chapitres.length,
    escales: escales.map((e) => ({ ile: e.ile, nom: e.nom })),
    plans,
    suivant: apres ? { cle: apres.cle, titre: apres.titre } : null,
  };
}

// Tout ce qu'un plan donne à lire, mis bout à bout.
function signesDuPlan(plan) {
  return [plan.intitule, plan.titre, plan.texte ?? "", ...(plan.etapes ?? [])].join(" ").length;
}

export function dureeDuPlan(plan) {
  return Math.max(DUREE_MINIMALE, Math.ceil(signesDuPlan(plan) / SIGNES_PAR_SECONDE));
}

export function dureeDuFilm(film) {
  return film.plans.reduce((total, plan) => total + dureeDuPlan(plan), 0);
}
