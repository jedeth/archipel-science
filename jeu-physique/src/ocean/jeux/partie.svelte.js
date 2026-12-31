/*
  UNE PARTIE : UN JEU BRANCHÉ SUR UNE CARTE OUVERTE (31 décembre 2026)
  ====================================================================
  C'est ICI, et nulle part ailleurs, qu'un jeu (outils.js) rencontre l'écran : son état, ce qu'un
  bouton lui fait, ce que le doigt lui fait, le temps qui passe. DessinQuiSeJoue.svelte montre le dessin
  de la partie, CommandesDuDessin.svelte ses boutons et sa phrase : ils ne savent rien des jeux.

      const partie = new Partie("triangle-du-feu", moinsDAnimations);
      partie.prete            // faux tant que la famille du jeu n'est pas arrivée
      partie.vue              // { phrase, presses, poses } : ce que l'écran doit montrer
      partie.faire("chaleur") // un bouton
      partie.appuyer("doigt-3", "m") ; partie.lacher("doigt-3")   // une touche qu'on tient
      partie.glisser(0.1, 0)  // le doigt, ou une flèche du clavier
      partie.avancer(0.016)   // une image de plus (DessinQuiSeJoue tient la boucle, et l'arrête)

  JOUER AVEC UN DESSIN N'EST PAS JOUER UNE ÉTAPE : une partie n'écrit rien, ni au journal du jeu, ni sur
  l'appareil. La carte reste grise, rien n'entre en révision. Refermée, la carte oublie la partie.

  MOINS D'ANIMATIONS : à qui l'a demandé à son appareil, rien ne tourne tout seul. Un bouton qui lance
  un mouvement en montre le résultat, d'un coup (jouer.js, sauter).
*/
import { chargerLeJeu } from "./index.js";
import { sauter } from "./jouer.js";

export class Partie {
  jeu = $state.raw(null);
  etat = $state.raw(null);
  /** Vrai si la famille du jeu n'est pas arrivée : la carte garde son dessin fixe. */
  echec = $state(false);
  vue = $derived(this.jeu !== null && this.etat !== null ? this.jeu.voir(this.etat) : null);
  enMarche = $derived(this.etat?.enMarche === true && typeof this.jeu?.avancer === "function");
  #tenues = new Map();   // d'où vient l'appui (un doigt, le clavier) → la touche tenue

  /** Reçoit : la clé de la notion ; vrai si l'appareil demande moins d'animations ; le hasard (pour les essais). */
  constructor(notion, moinsDAnimations = false, { charger = chargerLeJeu, hasard = Math.random } = {}) {
    this.notion = notion;
    this.moins = moinsDAnimations;
    this.hasard = hasard;
    this.arrivee = charger(notion).then(
      (jeu) => {
        if (jeu === null) { this.echec = true; return; }
        const depart = jeu.depart(notion);
        this.etat = this.moins ? { ...depart, enMarche: false } : depart;
        this.jeu = jeu;
      },
      () => { this.echec = true; },
    );
  }

  get prete() { return this.vue !== null; }
  /** Ce que le dessin est, pour un lecteur d'écran. */
  get titre() { return this.jeu === null ? "" : typeof this.jeu.titre === "function" ? this.jeu.titre(this.notion) : this.jeu.titre; }

  #poser(etat) { this.etat = this.moins && etat.enMarche ? sauter(this.jeu, etat) : etat; }

  /** Un bouton touché. */
  faire(choix) { if (this.prete && this.jeu.faire) this.#poser(this.jeu.faire(this.etat, choix, this.hasard)); }
  /** Une touche qu'on enfonce, et qu'on tient. « source » : ce qui appuie (un doigt, le clavier). */
  appuyer(source, cle) { if (!this.prete || !this.jeu.tenir) return; this.#tenues.set(source, cle); this.#poser(this.jeu.tenir(this.etat, [...new Set(this.#tenues.values())])); }
  /** Cette source relâche sa touche. */
  lacher(source) { if (this.prete && this.jeu.tenir && this.#tenues.delete(source)) this.#poser(this.jeu.tenir(this.etat, [...new Set(this.#tenues.values())])); }
  /** Le doigt glisse, ou une flèche du clavier : des radians. */
  glisser(dTour, dPenche) { if (this.prete && this.jeu.glisser) this.etat = this.jeu.glisser(this.etat, dTour, dPenche); }
  /** Le temps passe, en secondes. */
  avancer(secondes) { if (this.enMarche) this.etat = this.jeu.avancer(this.etat, secondes); }
}
