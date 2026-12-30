/*
  LA PORTE « UNE VISITE AU CHOIX »
  ===============================
  Tranche T3 de la visite guidée (30/12/2026).

  Le serveur tranche, le jeu obéit : /api/compte porte « visiteAuChoix: true » pour la famille de
  démonstration, et RIEN du tout sinon (olympiade/outils/visite.js dit pourquoi la famille, et pas
  le rôle). Ce fichier ne fait que poser la question, une seule fois par ouverture du jeu, et garder
  la réponse.

  POURQUOI UNE SEULE FOIS, ET POURQUOI LE JEU NE S'INQUIÈTE PAS D'UN DROIT RETIRÉ : c'est la règle
  déjà écrite dans src/relecture/depot-de-relecture.svelte.js. Redemander à chaque écran ferait
  payer à TOUS LES ENFANTS une requête de plus par écran, pour une porte qu'ils ne voient jamais.
  Ce qu'on garde ici n'ouvre rien : la porte ne donne accès à aucune donnée, seulement à un menu
  de visites dont le contenu est déjà dans le bundle du jeu.

  À RAPPROCHER UN JOUR (point mineur consigné le 30/12/2026) : le rail de relecture pose la même
  question « qui joue ? » à la même adresse, au même moment. Deux requêtes là où une suffirait. Les
  réunir demande un module « qui joue » partagé, et de remanier le rail qui vient d'être mis en
  ligne — à faire à froid, pas dans la tranche qui construit la visite.

  LE JEU SE TAIT QUOI QU'IL ARRIVE : sans hôte, sans réseau, sur un 404, la porte reste fermée.
*/

import { adresseDeRetour, estUnCheminDuSite } from "../lib/retour.js";
import { demander, DELAI_DU_RESEAU_MS } from "../lib/depot.js";

let ouverte = $state(false);   // le compte courant peut-il lancer une visite quand il veut ?
let parent = $state(false);    // reçoit-il la page du parent ? (le dernier arrêt du tour y conduit)
let demande = false;           // a-t-on déjà posé la question depuis l'ouverture du jeu ?

/** L'adresse d'un service chez l'hôte, à côté de l'adresse de retour (comme depot.js). */
function adresseChezLHote(retour, service) {
  if (!estUnCheminDuSite(retour)) return null;
  const chemin = new URL(retour, "https://un-site-qui-n-existe-pas.invalid").pathname;
  return chemin.slice(0, chemin.lastIndexOf("/") + 1) + service;
}

/**
 * Demande au serveur si la porte est ouverte. À appeler une fois, au montage de l'application.
 * Renvoie : rien. Ne lève jamais.
 */
export async function demanderLaPorte() {
  if (demande) return;
  const ouEstLeCompte = adresseChezLHote(adresseDeRetour(window.location.search), "api/compte");
  if (ouEstLeCompte === null) return; // pas d'hôte : le jeu tourne seul, aucune visite au choix
  try {
    const reponse = await demander(fetch, ouEstLeCompte, { cache: "no-store", headers: { Accept: "application/json" } }, DELAI_DU_RESEAU_MS);
    if (!reponse.ok) { demande = true; return; }
    ouverte = reponse.corps?.visiteAuChoix === true;
    parent = reponse.corps?.role === "parent";
    demande = true;
  } catch {
    /* Pas de réseau : on ne retient rien, et la porte reste fermée pour cette ouverture. */
  }
}

/** La porte est-elle ouverte pour ce compte ? */
export function laPorteEstOuverte() { return ouverte; }

/** Le compte courant reçoit-il la page du parent ? */
export function cEstUnParent() { return parent; }
