/*
  LES MONDES À CURSEUR, BRANCHÉS PAR UNE SEULE PORTE (10 décembre 2026)
  =====================================================================
  La pression et la chaleur (8 et 9 décembre) sont écrites dans atelier.js et Atelier.svelte.
  Les mondes suivants (le circuit, l'aimant, l'optique, la matière, puis les nombres et les puissances, et la balance le 11, puis le 8 décembre les fonctions, le premier monde du lycée, suivi le même jour des réels et de la logique, puis le 9 décembre du repère, du hasard et du python) ont chacun leur fichier, qui dit tout ce que l'atelier doit savoir :

    monde, nom           : la clé (figure.monde, et la donnée figure[monde] = { mode, … }) ;
    modes                : les modes du monde ;
    reglages             : par mode, les clés de réglage permises ;
    defauts, bornes      : les nombres de chaque mode, et leurs bornes ;
    valeurs              : les valeurs proposées par un réglage qui ne donne pas les siennes ;
    mesurables           : par mode, ce qu'un objectif peut exiger (objectif.mesure) ;
    regler(donnee, choisis)             : les nombres une fois réglés ;
    mesures(r, mode, s, etat)           : les lignes du compteur et les nombres du dessin ;
    geometrie(r, mode)                  : l'axe du curseur, { depart, fin } ou { chemin } ;
    ajuster(r, mode, s)        (option) : les crans du curseur ;
    etatDeDepart(r, mode)      (option) : ce qui vit entre deux images ;
    avancer(etat, dt, contexte)(option) : le faire vivre ;
    positionDuCurseur(g, s, mode) (option) : où se prend le curseur, s'il n'est pas sur l'axe ;
    refaire                    (option) : les réglages qui remettent tout à neuf (un autre mélange) ;
    dessiner(ctx, g, m, o)              : le dessin, avec les outils d'Atelier.svelte.

  Le curseur est toujours le premier corps, un disque ; les autres corps ne servent pas.
*/
import { CIRCUIT } from "./circuit.js";
import { AIMANT } from "./aimant.js";
import { OPTIQUE } from "./optique.js";
import { MATIERE } from "./matiere.js";
import { NOMBRES } from "./nombres.js";
import { PUISSANCES } from "./puissances.js";
import { BALANCE } from "./balance.js";
import { FONCTIONS } from "./fonctions.js";
import { REELS } from "./reels.js";
import { LOGIQUE } from "./logique.js";
import { REPERE } from "./repere.js";
import { HASARD } from "./hasard.js";
import { PYTHON } from "./python.js";
// Le 14 décembre 2026, pour la physique de seconde : le mouvement (la chronophotographie, chute11).
import { MOUVEMENT } from "./mouvement.js";
// Et le son (l'île « Le tambour », tambour2 à 5 et tambour7).
import { SON } from "./son.js";
// Et l'atome (l'île « Le grand tableau », tableau7 à tableau10).
import { ATOME } from "./atome.js";
// Et la mole (l'île « La douzaine du chimiste », douzaine2 à 6 et douzaine9).
import { MOLE } from "./mole.js";
// Et l'ardoise (six étapes neuves de seconde en maths : balance10, balance11, geants10, sondage10, robot13, tresor13).
// Et la pente (17 décembre 2026, la première, P1 : pente3 à pente6 et chute6, la dérivation).
import { PENTE } from "./pente.js";
// Et la roue (17 décembre 2026, la première, P2 : roue2 à roue7, la trigonométrie).
import { ROUE } from "./roue.js";
import { ARDOISE } from "./ardoise.js";
// Et le champ (19 décembre 2026, P5 : l'île neuve « Les charges », charges1, le champ électrique).
import { CHAMP } from "./champ.js";
// Et la sinusoïde (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md : l'île « Le courant qui tourne », alternatif1 à 5), dérivée de la roue.
import { SINUSOIDE } from "./sinusoide.js";
import { pointDuChemin, projeterSurLeChemin } from "./commun.js";

export const MONDES_A_CURSEUR = { circuit: CIRCUIT, aimant: AIMANT, optique: OPTIQUE, matiere: MATIERE, nombres: NOMBRES, puissances: PUISSANCES, balance: BALANCE, fonctions: FONCTIONS, reels: REELS, logique: LOGIQUE, repere: REPERE, hasard: HASARD, python: PYTHON, mouvement: MOUVEMENT, son: SON, atome: ATOME, mole: MOLE, ardoise: ARDOISE, pente: PENTE, roue: ROUE, champ: CHAMP, sinusoide: SINUSOIDE };

// Le point de l'axe (ou du chemin) à la fraction s.
export function pointDeLAxe(g, s) {
  if (g.chemin) return pointDuChemin(g.chemin, s);
  return { x: g.depart.x + s * (g.fin.x - g.depart.x), y: g.depart.y + s * (g.fin.y - g.depart.y) };
}
// La fraction s du point de l'axe (ou du chemin) le plus proche de (x, y).
export function projeterSurLAxe(g, x, y) {
  if (g.chemin) return projeterSurLeChemin(g.chemin, x, y);
  const ax = g.fin.x - g.depart.x, ay = g.fin.y - g.depart.y, L2 = ax * ax + ay * ay;
  return L2 > 0 ? Math.min(1, Math.max(0, ((x - g.depart.x) * ax + (y - g.depart.y) * ay) / L2)) : 0;
}
