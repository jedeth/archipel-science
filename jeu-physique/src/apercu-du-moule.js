/*
  L'APERÇU DU MOULE (page de travail, jamais livrée)
  ==================================================
  Le point de départ de la page apercu-du-moule.html : il installe, seul, l'écran qui joue
  une étape du moule. Le nom de l'étape est lu après le « # » de l'adresse.
*/
import "katex/dist/katex.min.css";
import "./app.css";
import { mount } from "svelte";
import EtapeDuMoule from "./episodes/moule/EtapeDuMoule.svelte";

const nom = window.location.hash.slice(1);

mount(EtapeDuMoule, {
  target: document.getElementById("app"),
  props: {
    nom,
    etapeDeDepart: null,
    // Dans le jeu, « quitter » ramène à la carte. Ici, il n'y a pas de carte : rien à faire.
    auQuitter() {},
    // La porte ouvre l'étape suivante : on change le nom dans l'adresse et on recharge.
    auOuvrir(suivante) {
      window.location.hash = suivante;
      window.location.reload();
    },
  },
});
