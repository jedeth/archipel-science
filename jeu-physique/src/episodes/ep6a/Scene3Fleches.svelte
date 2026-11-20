<!--
  ÉPISODE 6a — SCÈNE 3, « LE RESSORT DÉGUISÉ »
  ============================================
  EPISODE-6-PENDULE.md : « le poids et la tension du fil. La part du poids qui ramène la
  bille vers sa position de repos se lit sur deux triangles semblables : pour un petit écart
  x, elle vaut m g x / L. C'est la loi du ressort, F = −k x, avec k = m g / L. »

  Décision de Jérôme (20 novembre 2026) : au niveau « voir », les deux triangles se
  SUPERPOSENT en s'animant (même forme), et l'on donne k = m g / L ; la proportion écrite
  F / (m g) = x / L passe au niveau « prouver », facultatif. Saul (4e) n'a pas encore vu
  Thalès : le mot n'est pas prononcé dans la scène, seulement dans « ce qu'on admet ».

  LES PHASES :
    1. « poids »      : toucher la flèche du poids (deux flèches proposées) ;
    2. « partage »    : le poids se partage : une part le long du fil, que le fil compense,
                        et une part PERPENDICULAIRE au fil, qui ramène la bille le long de
                        son chemin ; elle vaut m g sin θ ;
    3. « triangles »  : le triangle des longueurs (fil L, verticale, écart horizontal x) et
                        celui des forces (poids m g, part le long du fil, part qui ramène F).
                        Le second s'agrandit et se retourne jusqu'à recouvrir le premier : le
                        poids se pose sur le fil, F sur l'écart. Même forme, donc
                        F / (m g) = x / L EXACTEMENT (correction de la relecture du 20/11 : une
                        première version découpait le poids à l'horizontale, ce qui donnait
                        F / (m g) = x / OH, et non x / L) ;
    4. « raideur »    : donc la part qui ramène est proportionnelle à l'écart, comme un
                        ressort de raideur k = m g / L ; Giac calcule 3,92 N/m ;
    5. (facultatif)   : « prouver » : écrire la proportion et isoler F (gestes guidés) ;
    6. « soixante »   : à 60°, l'arc et l'écart horizontal ne se confondent plus.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { REPONSES_DU_POIDS, ADMIS_DES_FLECHES, creerRaideurEquivalente } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("poids");
  let reponse = $state(null);
  let superpose = $state(false);
  let raideur = $state.raw(null);
  let prouver = $state(false);
  let preuveFaite = $state(false);
  let occupe = $state(false);
  let erreur = $state("");

  let juste = $derived(reponse !== null && reponse.id === "verticale");

  // ---- La géométrie du dessin --------------------------------------------------------
  // Le pendule est écarté de 15° pour que les triangles soient lisibles (la scène le dit).
  const THETA = (15 * Math.PI) / 180;
  const O = { x: 90, y: 14 };                     // le point d'attache
  const LONGUEUR = 170;                           // le fil, en points de dessin
  const B = { x: O.x + LONGUEUR * Math.sin(THETA), y: O.y + LONGUEUR * Math.cos(THETA) };   // la bille
  const H = { x: O.x, y: B.y };                   // le pied de la verticale, à la hauteur de la bille
  const P = 56;                                   // la longueur de la flèche du poids
  const U = { x: Math.sin(THETA), y: Math.cos(THETA) };    // le long du fil, en s'éloignant du point d'attache
  const N = { x: -Math.cos(THETA), y: Math.sin(THETA) };   // perpendiculaire au fil, vers la position de repos
  const LE_LONG = P * Math.cos(THETA);            // la part du poids le long du fil (compensée par le fil)
  const F = P * Math.sin(THETA);                  // la part qui ramène, perpendiculaire au fil
  // Le triangle des forces, dessiné à droite : le poids (vertical) en est l'hypoténuse ; ses
  // deux côtés de l'angle droit sont la part le long du fil (de A à C) et la part qui ramène
  // (de C au bout du poids, W).
  const A = { x: 232, y: 50 };
  const C = { x: A.x + LE_LONG * U.x, y: A.y + LE_LONG * U.y };
  const W = { x: A.x, y: A.y + P };
  // Pour le poser sur le triangle des longueurs : A va en O, W en B, C en H. C'est un
  // agrandissement de L / P, avec un retournement (une symétrie d'axe la bissectrice de
  // l'angle θ) : la matrice k × [[−cos θ, sin θ], [sin θ, cos θ]].
  const K = LONGUEUR / P;
  const MATRICE = [-K * Math.cos(THETA), K * Math.sin(THETA), K * Math.sin(THETA), K * Math.cos(THETA)].join(", ");
  let transformation = $derived(superpose
    ? "translate(" + O.x + "px, " + O.y + "px) matrix(" + MATRICE + ", 0, 0) translate(" + (-A.x) + "px, " + (-A.y) + "px)"
    : "none");

  async function calculerRaideur() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("100_g*9.81_(N/kg)/(25_cm)", "N/m");
      raideur = creerRaideurEquivalente(r.nombre);
      phase = "raideur";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // Les gestes du niveau « prouver » (vérifiés avec le Giac embarqué le 20 novembre 2026).
  const DEPART = "\\dfrac{F}{m\\,g} = \\dfrac{x}{L}";
  const GESTES = [
    {
      latex: "F = \\dfrac{m\\,g\\,x}{L}",
      question: "On cherche la part qui ramène, F. Quel geste ?",
      gestes: [
        { texte: "Multiplier les deux membres par m g", bon: true,
          verifications: [["(F)-(m*g*x/L)", "m*g*((F/(m*g))-(x/L))"]],
          explication: "m g multiplie et divise à la fois, à gauche : F est seul." },
        { texte: "Multiplier les deux membres par L", consequence: "F resterait divisé par m g : c'est m g qui l'accompagne." },
        { texte: "Diviser les deux membres par x", consequence: "On s'éloignerait : c'est F qu'on veut seul, pas x." }
      ]
    },
    {
      latex: "F = \\dfrac{m\\,g}{L}\\,x",
      question: "Compare avec la loi du ressort, F = k x. Quel geste ?",
      gestes: [
        { texte: "Écrire m g x / L comme (m g / L) fois x", bon: true,
          verifications: [["m*g/L*x", "m*g*x/L"]],
          explication: "C'est la même écriture, rangée autrement : le nombre m g / L joue le rôle de k." },
        { texte: "Simplifier par m", consequence: "m n'est pas des deux côtés : il n'y a rien à simplifier." },
        { texte: "Remplacer x par L", consequence: "x est l'écart, L la longueur du fil : ce ne sont pas les mêmes longueurs." }
      ]
    }
  ];
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "poids"}
      La bille vient d'être lâchée, écartée de 15° (pour que le dessin soit lisible) : à cet
      instant, elle est encore immobile. Deux forces agissent sur elle : son poids, et le fil
      qui la tire. Laquelle est le poids ?
    {:else if phase === "partage"}
      Le poids se partage en deux : une part le long du fil, que le fil compense, et une part
      perpendiculaire au fil, qui pousse la bille le long de son chemin, vers la position de repos.
    {:else if phase === "triangles"}
      Regarde deux triangles : celui des longueurs (le fil, la verticale, l'écart) et celui
      des forces (le poids, sa part le long du fil, la part qui ramène).
    {:else if phase === "soixante"}
      Le ressort déguisé repose sur un pas de côté : il confond le chemin de la bille, un arc,
      avec son écart horizontal. De très loin, ça ne va plus.
    {:else}
      La part qui ramène est proportionnelle à l'écart, et tournée vers la position de repos :
      c'est exactement ce que fait un ressort.
    {/if}
  </div>

  {#if phase !== "soixante"}
    <svg viewBox="0 0 300 250" class="dessin" role="img" aria-label="Le pendule écarté, son poids, la tension du fil, et deux triangles">
      <line x1={O.x - 30} y1={O.y - 6} x2={O.x + 30} y2={O.y - 6} class="support" />
      <line x1={O.x} y1={O.y} x2={O.x} y2={B.y + 20} class="verticale" />
      <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} class="fil" />
      <circle cx={B.x} cy={B.y} r="7" class="bille" />

      {#if phase === "poids"}
        <!-- Les deux flèches proposées, nommées en toutes lettres. -->
        <line x1={B.x} y1={B.y} x2={B.x} y2={B.y + P} class="f-poids" />
        <text x={B.x + 4} y={B.y + P} class="t-f">flèche verticale</text>
        <line x1={B.x} y1={B.y} x2={B.x - 30 * Math.sin(THETA) * 2} y2={B.y - 30 * Math.cos(THETA) * 2} class="f-tension" />
        <text x={B.x - 70} y={B.y - 50} class="t-f">flèche le long du fil</text>
      {/if}

      {#if phase !== "poids"}
        <!-- Le poids, la tension du fil, la part qui ramène. -->
        <line x1={B.x} y1={B.y} x2={B.x} y2={B.y + P} class="f-poids" />
        <text x={B.x + 4} y={B.y + P - 2} class="t-f">poids m g</text>
        <line x1={B.x} y1={B.y} x2={B.x + LE_LONG * U.x} y2={B.y + LE_LONG * U.y} class="f-le-long" />
        <line x1={B.x} y1={B.y} x2={B.x + F * N.x} y2={B.y + F * N.y} class="f-ramene" />
        <text x={B.x + F * N.x - 4} y={B.y + F * N.y + 22} class="t-f fin">part qui ramène</text>
      {/if}

      {#if phase === "triangles" || phase === "raideur"}
        <!-- Le triangle des longueurs : O, H, B. -->
        <polygon points={O.x + "," + O.y + " " + H.x + "," + H.y + " " + B.x + "," + B.y} class="tri-longueurs" />
        <text x={(H.x + B.x) / 2} y={H.y - 4} class="t-tri milieu">écart x</text>
        <text x={(O.x + B.x) / 2 + 8} y={(O.y + B.y) / 2} class="t-tri">fil L</text>
        <!-- Le triangle des forces, qui s'agrandit et se pose sur le premier. -->
        <g class="tri-forces-g" style={"transform: " + transformation}>
          <polygon points={A.x + "," + A.y + " " + C.x + "," + C.y + " " + W.x + "," + W.y} class="tri-forces" />
        </g>
        {#if !superpose}
          <text x={A.x - 4} y={A.y + P / 2} class="t-tri fin">m g</text>
          <text x={(C.x + W.x) / 2 + 5} y={(C.y + W.y) / 2 + 8} class="t-tri">F</text>
        {/if}
      {/if}
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "poids"}
      <Choix reponses={REPONSES_DU_POIDS} choisie={reponse} bloque={juste} enColonne auChoisir={(r) => { reponse = r; }} />
      {#if reponse !== null && !juste}
        <p class="ecran-encadre detour">Cette flèche suit le fil : c'est le fil qui tire. Le poids, lui, tire toujours vers le sol, tout droit.</p>
      {/if}
      {#if juste}
        <button class="bouton-principal" onclick={() => { phase = "partage"; }}>Partager le poids</button>
      {/if}
    {:else if phase === "partage"}
      <p class="ecran-encadre">
        La part le long du fil (en pointillés) est compensée par le fil, qui ne s'allonge pas. Il
        reste une part perpendiculaire au fil, tournée vers la position de repos : c'est elle
        qui ramène la bille, le long de son chemin.
      </p>
      <button class="bouton-principal" onclick={() => { phase = "triangles"; }}>Comparer deux triangles</button>
    {:else if phase === "triangles"}
      {#if !superpose}
        <button class="bouton-principal" onclick={() => { superpose = true; }}>Agrandir le triangle des forces</button>
      {:else}
        <p class="ecran-encadre">
          Agrandi et retourné, le triangle des forces recouvre exactement celui des longueurs :
          le poids se pose sur le fil, la part qui ramène sur l'écart. Même forme, donc mêmes
          rapports : la part qui ramène est au poids ce que l'écart est au fil. Deux fois plus
          d'écart, deux fois plus de force qui ramène.
        </p>
        <button class="bouton-principal" disabled={occupe} onclick={calculerRaideur}>Comme un ressort ?</button>
      {/if}
    {:else if phase === "raideur"}
      <Formule latex={"F = k\\,x \\qquad \\text{avec} \\qquad k = \\dfrac{m\\,g}{L}"} bloc />
      <p class="mesure">Avec 100 g et un fil de 25 cm : <ValeurAffichee valeur={raideur} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Presque le ressort souple des épisodes 2 à 5 (4 N/m) ! Le pendule de 25 cm de
        l'épisode 2 et ce ressort battaient presque ensemble : 1,003 s et 0,994 s. Le pendule
        est un ressort déguisé.
      </p>
      {#if !prouver && !preuveFaite}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : écrire la proportion</button>
      {/if}
      {#if prouver}
        <GestesGuides depart={DEPART} etapes={GESTES} auFinir={() => { preuveFaite = true; prouver = false; }} />
      {/if}
      {#if !prouver}
        <button class="bouton-principal" onclick={() => { phase = "soixante"; }}>Et de très loin ?</button>
      {/if}
    {:else}
      <svg viewBox="0 0 300 150" class="dessin" role="img" aria-label="Le pendule écarté de 60 degrés : l'arc parcouru et l'écart horizontal sont nettement différents">
        <line x1="150" y1="10" x2="150" y2="140" class="verticale" />
        <path d={"M 150 130 A 120 120 0 0 0 " + (150 + 120 * Math.sin(Math.PI / 3)) + " " + (10 + 120 * Math.cos(Math.PI / 3))} class="arc" />
        <line x1="150" y1="10" x2={150 + 120 * Math.sin(Math.PI / 3)} y2={10 + 120 * Math.cos(Math.PI / 3)} class="fil" />
        <line x1="150" y1={10 + 120 * Math.cos(Math.PI / 3)} x2={150 + 120 * Math.sin(Math.PI / 3)} y2={10 + 120 * Math.cos(Math.PI / 3)} class="f-ramene" />
        <text x="252" y="120" class="t-f">arc parcouru</text>
        <text x="190" y="64" class="t-f">écart horizontal</text>
      </svg>
      <p class="ecran-encadre">
        À 60°, l'écart horizontal est 17 % plus court que l'arc que parcourt la bille. Or la
        force suit l'écart, et la bille suit l'arc : le ressort déguisé ne marche plus. C'est
        pour cela que le pendule de l'épisode 2 prenait du retard de loin. Pour un petit écart,
        moins de 10°, la différence reste sous 1 %.
      </p>
      <Admis phrases={ADMIS_DES_FLECHES} />
      <button class="bouton-principal" onclick={() => auContinuer({ raideur, preuveFaite })}>La formule de la période</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 400px; margin: 6px auto; }
  .support { stroke: #6b5b4b; stroke-width: 4; }
  .verticale { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .fil { stroke: #55606e; stroke-width: 1.4; }
  .bille { fill: #8a929c; stroke: #2b3440; stroke-width: 1.2; }
  .f-poids { stroke: var(--fleche-poids); stroke-width: 2.6; }
  .f-tension { stroke: var(--fleche-ressort); stroke-width: 2.6; }
  .f-ramene { stroke: var(--fleche-somme); stroke-width: 2.6; }
  .f-le-long { stroke: var(--fleche-poids); stroke-width: 1.6; stroke-dasharray: 3 2; opacity: 0.7; }
  .t-f { font-size: 8px; font-weight: 700; fill: var(--encre); }
  .t-f.fin { text-anchor: end; }
  .tri-longueurs { fill: var(--action); opacity: 0.15; stroke: var(--action); stroke-width: 1.2; }
  .tri-forces { fill: var(--fleche-somme); opacity: 0.25; stroke: var(--fleche-somme); stroke-width: 1.2; }
  /* L'agrandissement est animé : le triangle glisse et grandit en une seconde et demie. */
  .tri-forces-g { transform-origin: 0 0; transition: transform 1.5s ease-in-out; }
  @media (prefers-reduced-motion: reduce) { .tri-forces-g { transition: none; } }
  .t-tri { font-size: 8px; fill: var(--encre); }
  .t-tri.fin { text-anchor: end; }
  .t-tri.milieu { text-anchor: middle; }
  .arc { fill: none; stroke: var(--fleche-vitesse); stroke-width: 2; }
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
