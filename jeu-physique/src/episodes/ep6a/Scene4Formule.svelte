<!--
  ÉPISODE 6a — SCÈNE 4, « LA FORMULE », ET LA PESANTEUR QUI CHANGE D'ORIGINE
  ==========================================================================
  EPISODE-6-PENDULE.md : « le joueur remplace k par m g / L dans T = 2π √(m/k). La masse se
  simplifie : T = 2π √(L/g). » Puis (EPISODES-6-7.md, phases 4.5 à 4.8) : élever au carré,
  isoler g, la calculer avec la mesure à 1 m, et METTRE EN SCÈNE LE CHANGEMENT D'ORIGINE de g
  (décision ouverte n° 7 de PARCOURS-OSCILLATEUR.md ; décision D1 recommandée par le scénario).

  LES PHASES :
    1. « gestes » : cinq gestes guidés (composant GestesGuides de l'épisode 5b), chacun
                    vérifié par Giac : remplacer k, simplifier par m, élever au carré,
                    multiplier par g, diviser par T² ;
    2. « g »      : Giac calcule g avec le fil de 1 m et la durée lue à la scène 2 ;
    3. « fiche »  : la fiche de g de l'épisode 1 (ADMISE) réapparaît ; le joueur touche sa
                    nouvelle valeur : elle est CALCULÉE, à partir de deux lectures.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { creerPesanteurAdmise, creerPesanteurMesuree } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  let phase = $state("gestes");
  let gestesFinis = $state(false);
  let mesuree = $state.raw(null);
  let retournee = $state(false);
  let occupe = $state(false);
  let erreur = $state("");
  const admise = creerPesanteurAdmise();

  // La mesure à 1 m, gardée dans le carnet par la scène 2.
  let mesureA1m = $derived(carnet.mesures.find((m) => m.longueur.nombre === 100) ?? null);

  const DEPART = "T = 2\\pi\\,\\sqrt{\\dfrac{m}{k}}";
  const GESTES = [
    {
      latex: "T = 2\\pi\\,\\sqrt{\\dfrac{m}{m\\,g/L}}",
      question: "Pour le pendule, la raideur est k = m g / L. Quel geste ?",
      gestes: [
        { texte: "Remplacer k par m g / L", bon: true,
          verifications: [["(T)-(2*pi*sqrt(m/(m*g/L)))", "subst((T)-(2*pi*sqrt(m/k)),k=m*g/L)"]],
          explication: "Le ressort déguisé a pour raideur m g / L : on la met à la place de k." },
        { texte: "Remplacer m par m g / L", consequence: "m g / L est une raideur (des N/m), pas une masse : les unités ne seraient plus les bonnes." },
        { texte: "Remplacer k par L", consequence: "L est une longueur, pas une raideur. La raideur du pendule est m g / L." }
      ]
    },
    {
      latex: "T = 2\\pi\\,\\sqrt{\\dfrac{L}{g}}",
      question: "Il y a m en haut et en bas. Quel geste ?",
      gestes: [
        { texte: "Simplifier par m", bon: true,
          verifications: [["(2*pi*sqrt(L/g))^2", "(2*pi*sqrt(m/(m*g/L)))^2"]],
          explication: "Permis, parce que m n'est pas nulle. La masse s'en va : une bille lourde est tirée plus fort, mais elle est plus difficile à mettre en mouvement, et les deux effets se compensent exactement, comme dans la chute de l'échauffement." },
        { texte: "Simplifier par g", consequence: "g n'est qu'en bas : il n'y a rien à simplifier avec lui." },
        { texte: "Simplifier par L", consequence: "L n'est qu'en bas, dans m g / L : il n'y a rien à simplifier avec lui." }
      ]
    },
    {
      latex: "T^{2} = \\dfrac{4\\pi^{2}\\,L}{g}",
      question: "On veut mesurer g avec la scène 2. Il est sous une racine. Quel geste ?",
      gestes: [
        { texte: "Élever les deux membres au carré", bon: true,
          verifications: [["(T^2)-(4*pi^2*L/g)", "(T-2*pi*sqrt(L/g))*(T+2*pi*sqrt(L/g))"]],
          explication: "La racine s'en va. Et voilà la droite de la scène 2 : T² proportionnel à L." },
        { texte: "Diviser les deux membres par 2π", consequence: "g resterait sous la racine." },
        { texte: "Multiplier les deux membres par g", consequence: "g est sous la racine : multiplier par g ne l'en sort pas." }
      ]
    },
    {
      latex: "g\\,T^{2} = 4\\pi^{2}\\,L",
      question: "g est au bas d'une fraction. Quel geste ?",
      gestes: [
        { texte: "Multiplier les deux membres par g", bon: true,
          verifications: [["(g*T^2)-(4*pi^2*L)", "g*((T^2)-(4*pi^2*L/g))"]],
          explication: "g multiplie et divise à la fois, à droite : il passe à gauche." },
        { texte: "Diviser les deux membres par g", consequence: "On aurait g² en bas : g s'enfoncerait." },
        { texte: "Multiplier les deux membres par L", consequence: "Ce n'est pas L qu'on cherche." }
      ]
    },
    {
      latex: "g = \\dfrac{4\\pi^{2}\\,L}{T^{2}}",
      question: "g est multiplié par T². Quel geste ?",
      gestes: [
        { texte: "Diviser les deux membres par T²", bon: true,
          verifications: [["(g)-(4*pi^2*L/T^2)", "((g*T^2)-(4*pi^2*L))/T^2"]],
          explication: "Permis : une durée n'est pas nulle. g est seul." },
        { texte: "Diviser les deux membres par 4π²", consequence: "g resterait multiplié par T²." },
        { texte: "Prendre la racine des deux membres", consequence: "On aurait √g : g ne serait pas seul." }
      ]
    }
  ];

  async function calculer() {
    if (mesureA1m === null) { erreur = "La mesure à 1 m manque."; return; }
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("4*pi^2*1_m/(" + mesureA1m.periode.nombre + "_s)^2", "N/kg");
      mesuree = creerPesanteurMesuree(mesureA1m.longueur, mesureA1m.periode, r.nombre);
      phase = "fiche";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "gestes"}
      La période du ressort dépend de la masse et de la raideur. Pour le pendule, remplace la
      raideur par ce qu'elle vaut.
    {:else}
      Avec ta formule, le pendule devient un instrument : il mesure la pesanteur.
    {/if}
  </div>

  {#if phase === "gestes"}
    <GestesGuides depart={DEPART} etapes={GESTES} auFinir={() => { gestesFinis = true; calculer(); }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer g avec le fil de 1 m</button>
      </div>
    {/if}
  {:else}
    <Formule latex={"g = \\dfrac{4\\pi^{2}\\,L}{T^{2}}"} bloc />
    <div class="ecran-panneau">
      <p class="mesure">Avec le fil de 1 m : <ValeurAffichee valeur={mesuree} avecSymbole={false} /></p>

      <!-- La même grandeur, deux origines : la fiche de l'épisode 1, puis la nouvelle. -->
      <div class="fiches">
        <div class="fiche admise">
          <p class="titre-fiche">Épisode 1</p>
          <ValeurAffichee valeur={admise} />
          <p>Valeur <strong>admise</strong>, tirée d'une table : nous ne l'avions pas mesurée.</p>
        </div>
        {#if retournee}
          <div class="fiche calculee">
            <p class="titre-fiche">Épisode 6a</p>
            <ValeurAffichee valeur={mesuree} />
            <p>
              Valeur <strong>calculée</strong>, à partir d'une longueur <strong>lue</strong> sur
              la règle (1 m) et d'une durée <strong>lue</strong> au chronomètre, par deux lois :
              T = t / 5, puis g = 4π² L / T². Touche-la pour voir sa généalogie.
            </p>
          </div>
        {/if}
      </div>

      {#if !retournee}
        <button class="bouton-principal" onclick={() => { retournee = true; }}>Retourner la fiche</button>
      {:else}
        <p class="ecran-encadre">
          La même grandeur, deux origines. Dans l'épisode 1, on a cru la table. Ici, c'est ta
          mesure qui parle, et elle est d'accord avec la table. Si tu avais pris g = 10 dans
          l'épisode 1, ton pendule te montre maintenant l'arrondi : il dit 9,81.
        </p>
        <button class="bouton-principal" onclick={() => auContinuer({ pesanteur: mesuree })}>Vers Cayenne</button>
      {/if}
    </div>
  {/if}
  {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .fiches { display: grid; gap: 8px; width: 100%; }
  .fiche { padding: 8px 10px; border-radius: 10px; background: var(--carte); font-size: 14px; }
  .fiche p { margin: 4px 0 0 0; }
  .fiche.admise { border: 2px solid var(--admise); }
  .fiche.calculee { border: 2px solid var(--calculee); animation: retourner 0.6s ease-out; }
  .titre-fiche { margin: 0 !important; font-size: 12px; font-weight: 700; color: var(--encre-douce); }
  /* La fiche « se retourne » : elle apparaît en pivotant. */
  @keyframes retourner { from { transform: rotateY(90deg); } to { transform: rotateY(0deg); } }
  @media (prefers-reduced-motion: reduce) { .fiche.calculee { animation: none; } }
</style>
