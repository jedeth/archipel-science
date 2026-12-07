/*
  LE MOTEUR DE RECHERCHE DU JEU
  =============================
  Demandé par Jérôme le 12 décembre 2026 : « il faut un moteur de recherche interne à cette
  appli ». On tape quelques lettres, le jeu propose ce qui y ressemble, et un geste y mène.
  Tout se passe dans l'application : pas de serveur, pas d'IA, rien ne part sur le réseau.

  CE QU'ON CHERCHE (l'index, fabriqué une fois à l'ouverture)
    une étape     son titre, son résumé, les notions qu'elle touche, le nom de son île ;
    une île       son nom, son sous-titre, son idée, ce qu'on y fera ;
    une notion    son nom (la carte des notions, src/notions/) ; elle mène à la première
                  étape de la carte qui la touche ;
    une carte     son titre, sa compétence, sa règle, sa phrase ;
    un archipel   son nom.
  Chaque résultat sait où mener : l'île (« ile ») et l'étape (« etape ») à montrer.

  COMMENT ON CHERCHE
    Les accents, les majuscules et la ponctuation ne comptent pas (« equation » trouve
    « équation », « ohm » trouve « d'Ohm »). Chaque mot tapé doit être le début d'un mot du
    document. Les résultats sont classés : un mot trouvé dans le titre pèse plus que dans le
    texte ; une étape trouvée par la notion qu'elle touche passe avant la notion elle-même
    (« ohm » donne « Le frein » avant « La loi d'Ohm ») ; une étape ou une île passe avant
    une carte ; une étape qui se joue passe avant une étape en construction.

  Logique pure : rien ici ne touche à l'écran. Vérifié par recherche.test.js.
*/
import { LIGNES, EPISODE } from "../carte/episodes.js";
import { estEnConstruction } from "../carte/chantiers.js";
import { ILES as ILES_DU_CATALOGUE, ARCHIPELS } from "../ocean/catalogue.js";
import { CARTES } from "../ocean/cartes.js";
import { NIVEAUX } from "../ocean/ocean.js";
import { ETAPES } from "../notions/etapes.js";
import { NOTIONS, LISTE, etapesDeLaNotion } from "../notions/notions.js";
import { DISCIPLINES } from "../notions/vocabulaire.js";

// Les mots qui nomment chaque sorte de résultat, à l'écran.
export const SORTES = { etape: "étape", ile: "île", notion: "notion", carte: "carte", archipel: "archipel" };

// Ramène un texte à des minuscules sans accent ni ponctuation : « L'équation d'Ohm » → « l equation d ohm ».
export function normaliser(texte) {
  return String(texte ?? "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const mots = (texte) => normaliser(texte).split(" ").filter(Boolean);

// ---- L'index ----
const ILE_DU_CATALOGUE = Object.fromEntries(ILES_DU_CATALOGUE.map((ile) => [ile.cle, ile]));
const ARCHIPEL = Object.fromEntries(ARCHIPELS.map((a) => [a.cle, a]));
const POIDS_DE_LA_SORTE = { etape: 3, ile: 3, notion: 1, carte: 1, archipel: 1 };

function fiche(type, cle, titre, sous, textes, ile, etape, bonus = 0, notions = []) {
  return { type, cle, titre, sous, ile, etape, bonus, titreMots: mots(titre), sousMots: mots(sous), notionsMots: mots(notions.join(" ")), texteMots: mots(textes.filter(Boolean).join(" ")) };
}

function fabriquerLIndex() {
  const index = [];
  // Les étapes, île par île, dans l'ordre du sentier.
  for (const ligne of LIGNES) {
    const prevues = ILE_DU_CATALOGUE[ligne.cle]?.etapes ?? null;
    ligne.episodes.forEach((episode, i) => {
      const niveau = prevues?.[i]?.niveau ? NIVEAUX[prevues[i].niveau] ?? prevues[i].niveau : null;
      const notions = (ETAPES[episode.id] ?? []).map((n) => NOTIONS[n]?.nom ?? "");
      const construite = !estEnConstruction(episode.id);
      const sous = [ligne.nom, episode.numero, niveau, construite ? null : "en construction"].filter(Boolean).join(" · ");
      index.push(fiche("etape", episode.id, episode.titre, sous, [episode.resume, prevues?.[i]?.notion], ligne.cle, episode.id, construite ? 1 : 0, notions));
    });
  }
  // Les îles de la carte, avec ce que l'océan en dit.
  for (const ligne of LIGNES) {
    const ile = ILE_DU_CATALOGUE[ligne.cle];
    const premiere = ligne.episodes[0]?.id ?? null;
    if (!ile || premiere === null) continue;
    const sous = [ARCHIPEL[ile.archipel]?.nom, ile.sous].filter(Boolean).join(" · ");
    index.push(fiche("ile", ile.cle, ile.nom, sous, [ile.sous, ile.idee, ile.jeu, ile.symbole], ile.cle, premiere));
  }
  // Les notions qu'une étape de la carte touche.
  for (const notion of LISTE) {
    const etape = etapesDeLaNotion(notion.cle)[0];
    if (!etape || !EPISODE[etape]) continue;
    const sous = ["notion", DISCIPLINES[notion.discipline], notion.cycle].filter(Boolean).join(" · ");
    index.push(fiche("notion", notion.cle, notion.nom, sous, [notion.domaine], EPISODE[etape].ligne, etape));
  }
  // Les cartes à collectionner.
  for (const carte of CARTES) {
    if (!EPISODE[carte.etape]) continue;
    const sous = ["carte", ILE_DU_CATALOGUE[carte.ile]?.nom, carte.competence].filter(Boolean).join(" · ");
    index.push(fiche("carte", carte.etape, carte.titre, sous, [carte.competence, carte.regle, carte.phrase, carte.ref], carte.ile, carte.etape));
  }
  // Les archipels : ils mènent à leur première île sur la carte.
  for (const archipel of ARCHIPELS) {
    const ile = archipel.iles.map((cle) => LIGNES.find((l) => l.cle === cle)).find((l) => l && l.episodes.length > 0);
    if (!ile) continue;
    index.push(fiche("archipel", archipel.cle, archipel.nom, "archipel", [archipel.champ], ile.cle, ile.episodes[0].id));
  }
  return index;
}

export const INDEX = fabriquerLIndex();

// Un mot tapé est-il le début d'un des mots de la liste ?
const commence = (liste, mot) => liste.some((m) => m.startsWith(mot));

/*
  Cherche dans le jeu.
    texte  : ce que le joueur a tapé ;
    limite : le nombre de résultats au plus.
  Renvoie : [{ type, cle, titre, sous, ile, etape, score }], les meilleurs d'abord ; vide
  quand le texte fait moins de deux lettres ou que rien ne correspond.
*/
export function chercher(texte, limite = 40) {
  const demande = mots(texte);
  if (demande.length === 0 || demande.join("").length < 2) return [];
  const trouves = [];
  INDEX.forEach((doc, rang) => {
    let score = 0;
    for (const mot of demande) {
      if (doc.titreMots.includes(mot)) score += 9;
      else if (commence(doc.titreMots, mot)) score += 6;
      else if (commence(doc.notionsMots, mot)) score += 6;      // une étape, par la notion qu'elle touche
      else if (commence(doc.sousMots, mot)) score += 2;
      else if (commence(doc.texteMots, mot)) score += 1;
      else return;                                  // un mot manque : le document est écarté
    }
    score += POIDS_DE_LA_SORTE[doc.type] + doc.bonus;
    trouves.push({ type: doc.type, cle: doc.cle, titre: doc.titre, sous: doc.sous, ile: doc.ile, etape: doc.etape, score, rang });
  });
  return trouves
    .sort((a, b) => b.score - a.score || a.rang - b.rang)
    .slice(0, limite)
    .map(({ rang, ...resultat }) => resultat);
}
