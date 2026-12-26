/*
  LES CARTES DE NOTION LUES : LA PARTIE VIVANTE (26 décembre 2026)
  ================================================================
  Un seul objet, partagé par « Mon album » et la fiche d'une île. Il réunit ce que les règles de
  ocean/carte-de-notion.js attendent : les notions lues (le journal), et le droit de voir les cartes
  en relecture (le rôle du compte, le réglage du parent). Il note une lecture.

  EN APERÇU (« voir son écran »), rien ne s'écrit : le parent regarde, il ne lit pas à la place de l'enfant.
*/
import { journal } from "../lib/journal.svelte.js";
import { hote } from "../lib/hote.svelte.js";
import { depot } from "../lib/depot.svelte.js";
import { adresseDeRetour, estUnApercu } from "../lib/retour.js";
import { voitLesCartesEnRelecture } from "../ocean/carte-de-notion.js";

const apercu = estUnApercu(adresseDeRetour(window.location.search));

export const lectures = {
  // Ce que reçoivent briqueDeLaNotion, rangeesDeLIle, monAlbum et aLire.
  get lecture() {
    return {
      lues: journal.lues,
      enRelecture: voitLesCartesEnRelecture({ present: hote.present, reglages: hote.lecture, role: depot.vue.role, apercu }),
    };
  },
  // La carte de cette notion vient d'être refermée : elle est lue.
  noter(cle) {
    if (apercu || journal.lues.includes(cle)) return;
    journal.noterUneCarteLue(cle);
    // Elle part tout de suite dans le compte, comme une carte revue (revision/Revision.svelte). Sans réseau,
    // elle attend sur l'appareil et part au retour.
    depot.deposer();
  },
};
