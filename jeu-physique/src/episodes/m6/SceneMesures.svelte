<!--
  ÉPISODE M6 — ÉTAPE 5 : « MANIPULATION » — MESURER, PUIS REDRESSER
  =================================================================
  LIGNE-MESURE.md, 8.2, étape 5 : « le joueur déplace le chevalet, l'application mesure.
  Points de la fréquence en fonction de la longueur : une courbe. Le joueur redresse (geste
  de O3a) : la fréquence en fonction de 1/L donne une droite. Moitié de corde : octave ;
  deux tiers : quinte ; trois quarts : quarte. »

  La scène a trois temps :
    1. "mesurer" : le joueur déplace le chevalet et pince la corde. Chaque pincement ajoute
       une ligne à son tableau : la longueur, et la fréquence mesurée pour lui. Il lui faut
       au moins quatre mesures, dont la corde entière et la moitié de la corde ;
    2. "courbe"  : les points de la fréquence en face de la longueur. Ils descendent en
       courbe ;
    3. "droite"  : le joueur met 1 ÷ L en bas, à la place de L. Les points s'alignent avec
       zéro : la fréquence est proportionnelle à 1 ÷ L.

  C'est le même geste que dans l'épisode M4 (y en face de x × x) : changer ce qu'on met en
  bas du graphique, jusqu'à ce qu'une courbe devienne une droite.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt déplace le chevalet.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Monocorde from "./Monocorde.svelte";
  import { jouerNote } from "./son.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    LONGUEUR_A_VIDE, VITESSE, MESURES_DEMANDEES, RAPPEL_DU_PARI, QUESTION_DE_LA_DROITE, ADMIS_DES_MESURES,
    placerLeChevalet, repereDe, mesurerLaFrequence, creerLongueur, creerFrequence
  } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari).
  // auContinuer : appelée à la fin de la scène.
  let { carnet, auContinuer } = $props();

  // Combien de temps la corde est dessinée en train de vibrer, en millisecondes.
  const DUREE_DE_LA_VIBRATION = 700;
  const MOITIE = LONGUEUR_A_VIDE / 2;

  let phase = $state("mesurer");                 // "mesurer", "courbe" ou "droite"

  // ---- "mesurer" -----------------------------------------------------------------------------
  let longueur = $state(LONGUEUR_A_VIDE);        // la longueur qui vibre, en centimètres
  let vibre = $state(false);
  // Les mesures faites : une liste d'objets { longueur, frequence }, de la plus longue corde
  // à la plus courte. $state.raw : on remplace la liste entière à chaque ajout.
  let mesures = $state.raw([]);

  // La mesure déjà faite pour la longueur actuelle, ou null. "find" rend la première qui convient.
  let mesureActuelle = $derived(mesures.find((mesure) => mesure.longueur === longueur) ?? null);
  let valeurDeLaLongueur = $derived(creerLongueur(longueur));
  let valeurDeLaFrequence = $derived(mesureActuelle === null ? null : creerFrequence(mesureActuelle.frequence));
  // Le repère sur lequel le chevalet est posé (la moitié, les deux tiers…), ou null.
  let repere = $derived(repereDe(longueur));

  // Les mesures demandées sont-elles faites ? "some" : y en a-t-il au moins une qui convient ?
  let aVideMesuree = $derived(mesures.some((mesure) => mesure.longueur === LONGUEUR_A_VIDE));
  let moitieMesuree = $derived(mesures.some((mesure) => mesure.longueur === MOITIE));
  let assezDeMesures = $derived(mesures.length >= MESURES_DEMANDEES && aVideMesuree && moitieMesuree);

  function glisser(centimetres) {
    longueur = placerLeChevalet(centimetres);
  }

  // Le joueur pince la corde : le téléphone joue la note, et la mesure entre dans le tableau.
  function pincer() {
    const frequence = mesurerLaFrequence(longueur);
    jouerNote(frequence);
    if (mesureActuelle === null) {
      // "sort" range la liste ; (a, b) => b.longueur - a.longueur : de la plus longue à la plus courte.
      mesures = [...mesures, { longueur: longueur, frequence: frequence }].sort((a, b) => b.longueur - a.longueur);
    }
    vibre = true;
    // setTimeout : « dans tant de millisecondes, fais ceci ».
    setTimeout(() => { vibre = false; }, DUREE_DE_LA_VIBRATION);
  }

  // Ce qu'il reste à mesurer, dit en une phrase.
  let resteAFaire = $derived.by(() => {
    if (!aVideMesuree) { return "Mesure d'abord la corde entière : chevalet tout à droite, à 65 cm."; }
    if (!moitieMesuree) { return "Mesure la moitié de la corde : pose le chevalet sur le repère 1/2."; }
    return "Encore " + (MESURES_DEMANDEES - mesures.length) + " mesure(s), où tu veux : essaie les repères 2/3 et 3/4.";
  });

  // Écrit un nombre avec un chiffre après la virgule.
  function ecrire(nombre, decimales = 1) { return formaterNombre(nombre, decimales); }

  // ---- "courbe" et "droite" : le graphique ---------------------------------------------------
  const G_LARGEUR = 320;
  const G_HAUTEUR = 190;
  const G_GAUCHE = 40;
  const G_BAS = 28;
  const F_MAX = 600;                             // le haut de l'axe des fréquences, en hertz
  // Le bout de l'axe du bas dépend de ce qu'on y met : la longueur (jusqu'à 70 cm) ou 1 ÷ L (jusqu'à 8 par mètre).
  let xMax = $derived(phase === "droite" ? 8 : 70);
  function gx(valeur) { return G_GAUCHE + (valeur / xMax) * (G_LARGEUR - G_GAUCHE - 22); }
  function gy(valeur) { return G_HAUTEUR - G_BAS - (valeur / F_MAX) * (G_HAUTEUR - G_BAS - 10); }
  // Ce que vaut l'abscisse d'une mesure : sa longueur en centimètres, ou 1 ÷ L avec L en mètres.
  function enBas(mesure) { return phase === "droite" ? 1 / (mesure.longueur / 100) : mesure.longueur; }
  // Les chiffres de l'axe du bas.
  let chiffresDuBas = $derived(phase === "droite" ? [2, 4, 6, 8] : [20, 40, 60]);

  let reponse = $state(null);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DE_LA_DROITE.bonne);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "mesurer"}
      Déplace le chevalet, puis pince la corde : chaque pincement ajoute une mesure à ton tableau.
      <strong>Fais au moins {MESURES_DEMANDEES} mesures, dont la corde entière et la moitié de la corde.</strong>
    {:else if phase === "courbe"}
      En bas du graphique, la longueur L de la corde ; à gauche, la fréquence f.
      <strong>Regarde comment les points descendent.</strong>
    {:else}
      En bas, 1 ÷ L a pris la place de L. Le trait gris part de zéro.
      <strong>{QUESTION_DE_LA_DROITE.demande}</strong>
    {/if}
  </div>

  {#if phase === "mesurer"}
    <Monocorde {longueur} {vibre} auGlisser={glisser}
               description="Un monocorde. La partie de la corde qui vibre mesure {String(longueur).replace('.', ',')} centimètres." />
  {:else}
    <svg viewBox="0 0 {G_LARGEUR} {G_HAUTEUR}" class="dessin" role="img"
         aria-label={phase === "droite" ? "Graphique : la fréquence en face de un divisé par la longueur. Les points sont alignés avec zéro." : "Graphique : la fréquence en face de la longueur. Les points descendent en courbe."}>
      <!-- Les deux axes et leurs noms. -->
      <line x1={gx(0)} y1={gy(0)} x2={gx(xMax)} y2={gy(0)} class="axe" />
      <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(F_MAX)} class="axe" />
      <text x={gx(xMax) + 16} y={gy(0) - 7} class="nom fin">{phase === "droite" ? "1 ÷ L (par m)" : "L (cm)"}</text>
      <text x={gx(0) + 6} y={gy(F_MAX) + 6} class="nom">f (Hz)</text>
      <text x={gx(0) - 6} y={gy(0) + 14} class="chiffre fin">0</text>
      {#each chiffresDuBas as valeur (valeur)}
        <line x1={gx(valeur)} y1={gy(0)} x2={gx(valeur)} y2={gy(0) + 5} class="axe" />
        <text x={gx(valeur)} y={gy(0) + 17} class="chiffre milieu">{valeur}</text>
      {/each}
      {#each [110, 220, 440] as hertz (hertz)}
        <line x1={gx(0) - 5} y1={gy(hertz)} x2={gx(0)} y2={gy(hertz)} class="axe" />
        <text x={gx(0) - 8} y={gy(hertz) + 4} class="chiffre fin">{hertz}</text>
      {/each}
      <!-- Le trait gris (seulement dans le second graphique) : de zéro, par le premier point. -->
      {#if phase === "droite"}
        <line x1={gx(0)} y1={gy(0)} x2={gx(xMax)} y2={gy((VITESSE / 2) * xMax)} class="reference" />
      {/if}
      <!-- Les mesures du joueur. -->
      {#each mesures as mesure (mesure.longueur)}
        <circle cx={gx(enBas(mesure))} cy={gy(mesure.frequence)} r="5" class="point" />
      {/each}
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "mesurer"}
      <button class="bouton-principal" onclick={pincer}>Pincer la corde</button>
      <div class="valeurs">
        <ValeurAffichee valeur={valeurDeLaLongueur} />
        {#if valeurDeLaFrequence !== null}<ValeurAffichee valeur={valeurDeLaFrequence} />{/if}
      </div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-note constat" aria-live="polite">
        {#if repere !== null}Le chevalet est sur le repère {repere.ecrit} : {repere.nom} de la corde vibrent.
        {:else if longueur === LONGUEUR_A_VIDE}Le chevalet est tout à droite : la corde entière vibre.
        {:else}Le chevalet est entre deux repères.{/if}
      </p>
    {/if}

    <!-- Le tableau des mesures. Dans le second graphique, il gagne la colonne 1 ÷ L. -->
    {#if mesures.length > 0}
      <table class="mesures" aria-live="polite">
        <thead>
          <tr><th>L (cm)</th>{#if phase === "droite"}<th>1 ÷ L (par m)</th>{/if}<th>f (Hz)</th></tr>
        </thead>
        <tbody>
          {#each mesures as mesure (mesure.longueur)}
            <tr>
              <td>{ecrire(mesure.longueur)}</td>
              {#if phase === "droite"}<td class="inverse">{ecrire(1 / (mesure.longueur / 100), 2)}</td>{/if}
              <td>{ecrire(mesure.frequence)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}

    {#if phase === "mesurer"}
      {#if moitieMesuree && aVideMesuree}
        <p class="ecran-encadre" aria-live="polite">
          Moitié de corde : 220 Hz, le double de 110. La note monte d'une octave.
          {RAPPEL_DU_PARI[carnet.pari.id]}
        </p>
      {/if}
      {#if !assezDeMesures}
        <p class="ecran-note">{resteAFaire}</p>
      {:else}
        <button class="bouton-principal" onclick={() => { phase = "courbe"; }}>Placer les mesures sur un graphique</button>
      {/if}

    {:else if phase === "courbe"}
      <p class="ecran-encadre" aria-live="polite">
        Plus la corde est longue, plus la fréquence est basse : les points descendent. Mais
        ils ne descendent pas en ligne droite : ils se courbent. Une courbe se lit mal ;
        essayons de la redresser.
      </p>
      <button class="bouton-principal" onclick={() => { phase = "droite"; }}>Mettre 1 ÷ L en bas</button>

    {:else}
      <Choix reponses={QUESTION_DE_LA_DROITE.reponses} choisie={reponse} bloque={juste} enColonne auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste}
        <p class="ecran-encadre">
          Les musiciens connaissent ces rapports depuis l'Antiquité. La moitié de la corde :
          la fréquence double, c'est l'octave. Les deux tiers : elle est multipliée par 3/2,
          c'est la quinte. Les trois quarts : par 4/3, c'est la quarte.
        </p>
        <Admis phrases={ADMIS_DES_MESURES} />
        <button class="bouton-principal" onclick={auContinuer}>Regarder la corde de plus près</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; min-height: 44px; }
  /* min-height : la phrase change de longueur ; on lui réserve sa place. */
  .constat { min-height: 1.5em; }

  .mesures { align-self: center; border-collapse: collapse; font-size: 14px; }
  .mesures th { padding: 3px 10px; font-weight: 700; color: var(--encre-douce); font-size: 12px; }
  .mesures td { padding: 3px 10px; text-align: right; }
  /* La colonne calculée : en violet, la couleur des valeurs calculées. */
  .mesures td.inverse { color: var(--calculee); font-weight: 700; }

  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; }
  .axe { stroke: var(--encre); stroke-width: 1.5; }
  .reference { stroke: #9aa0aa; stroke-width: 2; stroke-dasharray: 6 4; }
  .point { fill: var(--lue); stroke: #ffffff; stroke-width: 1.5; }
  .chiffre { font-size: 11px; fill: var(--encre); }
  .nom { font-size: 12px; font-weight: 700; fill: var(--encre); }
  /* text-anchor : où le texte s'accroche au point donné (par sa fin, ou par son milieu). */
  .fin { text-anchor: end; }
  .milieu { text-anchor: middle; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
