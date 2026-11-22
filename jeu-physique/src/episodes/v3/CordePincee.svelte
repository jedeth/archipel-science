<!--
  ÉPISODE V3 — LA CORDE QU'ON PINCE
  =================================
  La corde de l'épisode, avec ce qu'il faut pour la pincer : une horloge qui fait avancer le
  temps, le calcul de sa forme à chaque image, et le son.

  LE RALENTI. La corde fait 50 allers-retours par seconde (ou plus) : on la montre RALENTIE
  cinquante fois. Le temps de l'horloge est le temps de l'ÉCRAN ; le temps de la corde est
  cinquante fois plus court.

  Le parent pince la corde en appelant la fonction « pincer » de ce composant :
      <CordePincee bind:this={corde} tension={10} />
      …
      corde.pincer(5);      // la corde est écartée de 5 mm, puis lâchée
  (bind:this range le composant dans une variable ; ses fonctions « export » deviennent
  alors appelables depuis le parent.)
-->
<script>
  import { onDestroy } from "svelte";
  import Corde from "./Corde.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { cordePincee } from "../../lib/corde.js";
  import { jouerNote } from "../m6/son.js";
  import { LONGUEUR, RALENTI, PINCE, DUREE_D_UN_PINCEMENT, EXTINCTION, frequenceDeLaCorde } from "./donnees.js";

  let {
    tension,                    // le poids qui tend la corde, en newtons
    longueur = LONGUEUR,        // la longueur qui vibre, en mètres (0,5 : un chevalet au milieu)
    auBout = null,              // appelée quand la corde a fini de vibrer
    description = "Une corde tendue par un poids, que l'on peut pincer."
  } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // La hauteur donnée à la corde au moment du pincement, en millimètres. 0 : elle est au repos.
  let ecart = $state(0);
  // Le nombre d'allers-retours par seconde de cette corde.
  let frequence = $derived(frequenceDeLaCorde(tension, longueur));

  // Pince la corde : on l'écarte de « millimetres », et on la lâche.
  export function pincer(millimetres) {
    ecart = millimetres;
    jouerNote(frequence);       // le téléphone joue la note (s'il le peut : sinon, rien ne se passe)
    horloge.demarrer({
      jusqua: DUREE_D_UN_PINCEMENT,
      auBout: () => {
        ecart = 0;
        if (auBout !== null) { auBout(); }
      }
    });
  }

  // La fonction qui donne la hauteur de la corde à chaque endroit, à l'instant présent.
  // $derived.by : on la refabrique à chaque image, parce que le temps a changé.
  let hauteur = $derived.by(() => {
    const tempsDEcran = horloge.etat.temps;
    if (ecart === 0) { return () => 0; }                         // au repos : une corde droite
    // La corde s'éteint peu à peu : sa hauteur diminue avec le temps d'écran.
    const hauteurRestante = ecart * Math.exp(-tempsDEcran / EXTINCTION);
    // Le temps de la corde : cinquante fois plus court que celui de l'écran.
    const tempsDeLaCorde = tempsDEcran / RALENTI;
    const cadence = frequence;
    return (part) => hauteurRestante * cordePincee(part, tempsDeLaCorde, PINCE, cadence);
  });
</script>

<!-- fin : la part de la corde qui vibre (1 : toute la corde ; 0,5 : jusqu'au chevalet). -->
<Corde {hauteur} fin={longueur / LONGUEUR} poids={tension} {description} />
