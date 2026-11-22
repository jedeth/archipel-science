<!--
  ÉPISODE M4 — ÉTAPE 8 : « DÉFI »
  ===============================
  LIGNE-MESURE.md, 6.1, étape 8 : « où placer l'ampoule dans un réflecteur parabolique de
  20 cm de large et 5 cm de profondeur ? f = 10² ÷ (4 × 5) = 5 cm. Une antenne de 60 cm de
  diamètre et 6 cm de creux : f = 37,5 cm. »

  La scène a cinq temps :
    1. "regler"   : le réflecteur d'un phare, vu en coupe. Le joueur déplace l'ampoule le
       long de l'axe et regarde les rayons rebondir. À un seul endroit, ils repartent tous
       parallèles : le phare éclaire droit devant. C'EST LA CONSÉQUENCE MONTRÉE : ailleurs,
       les rayons s'écartent ou se croisent ;
    2. "isoler"   : trouver cet endroit sans tâtonner. Un geste algébrique, vérifié par
       Giac, donne f quand on connaît un point de la courbe ;
    3. "calcul"   : quel point ? Le bord du réflecteur. Giac calcule avec ses unités ;
    4. "antenne"  : la même formule pour une antenne ;
    5. "chez soi" : la lampe de poche et le mur, pour de vrai.

  L'endroit cherché est celui de la punaise de la courbe à la ficelle : la trouvaille lui
  donnera son nom.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { hauteurDeLaCourbe, distanceDeLaPunaise, rayonRenvoye } from "../../lib/coniques.js";
  import {
    REFLECTEUR, ANTENNE, AMPOULE_MIN, AMPOULE_MAX, PAS_DE_L_AMPOULE, AMPOULE_DE_DEPART, RAYONS_DESSINES,
    DEPART_POUR_F, GESTE_POUR_ISOLER_F, QUESTION_DE_LA_LARGEUR, ADMIS_DU_DEFI,
    creerPlaceDeLAmpoule, creerLargeur, creerProfondeur, creerDemiLargeur, creerPlaceCalculee
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  let phase = $state("regler");              // "regler", "isoler", "calcul", "antenne" ou "chez soi"
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // ---- Le réflecteur -------------------------------------------------------------------------
  // L'endroit d'où les rayons repartent parallèles, calculé par la bibliothèque : 5 cm du fond.
  const BON_ENDROIT = distanceDeLaPunaise(REFLECTEUR.largeur, REFLECTEUR.profondeur);
  const DEMI = REFLECTEUR.largeur / 2;       // la distance du bord à l'axe : 10 cm

  // Le dessin : un centimètre vaut 12 unités ; le fond du réflecteur est en (170, 244).
  const CM = 12;
  function px(x) { return 170 + x * CM; }
  function py(y) { return 244 - y * CM; }    // le signe moins : y monte, l'écran descend
  // Le miroir, écrit pour une balise <polyline> : un point tous les demi-centimètres.
  const MIROIR = (() => {
    const points = [];
    for (let x = -DEMI; x <= DEMI; x = x + 0.5) {
      points.push(px(x).toFixed(1) + "," + py(hauteurDeLaCourbe(x, BON_ENDROIT)).toFixed(1));
    }
    return points.join(" ");
  })();

  // ---- "regler" ------------------------------------------------------------------------------
  let ampoule = $state(AMPOULE_DE_DEPART);   // la distance du fond à l'ampoule, en centimètres
  let trouve = $derived(ampoule === BON_ENDROIT);
  let valeurDeLAmpoule = $derived(creerPlaceDeLAmpoule(ampoule));

  // Les rayons : pour chacun, le point du miroir touché, et le bout du rayon renvoyé.
  let rayons = $derived(RAYONS_DESSINES.map((x) => {
    const rayon = rayonRenvoye(x, BON_ENDROIT, ampoule);
    // On prolonge le rayon renvoyé de 40 cm : il sort du dessin, qui le coupe à son cadre.
    return {
      x: x,
      depart: rayon.depart,
      bout: { x: rayon.depart.x + 40 * rayon.direction.x, y: rayon.depart.y + 40 * rayon.direction.y }
    };
  }));

  // Place l'ampoule, sans sortir des bornes. On arrondit au demi-centimètre.
  function placer(centimetres) {
    const arrondi = Math.round(centimetres / PAS_DE_L_AMPOULE) * PAS_DE_L_AMPOULE;
    ampoule = Math.min(AMPOULE_MAX, Math.max(AMPOULE_MIN, arrondi));
  }

  // ---- "isoler" ------------------------------------------------------------------------------
  let gesteFini = $state(false);

  // ---- "calcul" et "antenne" -----------------------------------------------------------------
  let reponse = $state(null);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DE_LA_LARGEUR.bonne);
  // Les valeurs du réflecteur et de l'antenne, avec leur origine.
  const largeurDuReflecteur = creerLargeur("réflecteur", REFLECTEUR.largeur);
  const profondeurDuReflecteur = creerProfondeur("réflecteur", REFLECTEUR.profondeur);
  const demiReflecteur = creerDemiLargeur(largeurDuReflecteur);
  const largeurDeLAntenne = creerLargeur("antenne", ANTENNE.largeur);
  const profondeurDeLAntenne = creerProfondeur("antenne", ANTENNE.profondeur);
  const demiAntenne = creerDemiLargeur(largeurDeLAntenne);
  // Les deux résultats de Giac. $state.raw : on remplace la valeur entière.
  let resultatDuReflecteur = $state.raw(null);
  let resultatDeLAntenne = $state.raw(null);

  // Demande à Giac f = x² ÷ (4y), avec les unités : des centimètres partout.
  // « async » : la fonction attend la réponse de Giac sans bloquer l'écran.
  async function calculer(demiLargeur, profondeur) {
    occupe = true;
    erreur = "";
    let resultat = null;
    try {
      const reponseDeGiac = await calculerEnUnite("((" + demiLargeur.nombre + "_cm)^2)/(4*(" + profondeur.nombre + "_cm))", "cm");
      resultat = creerPlaceCalculee(reponseDeGiac.nombre, demiLargeur, profondeur);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
    return resultat;
  }
  async function calculerLeReflecteur() { resultatDuReflecteur = await calculer(demiReflecteur, profondeurDuReflecteur); }
  async function calculerLAntenne() { resultatDeLAntenne = await calculer(demiAntenne, profondeurDeLAntenne); }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "regler"}
      Le phare d'un vélo, vu en coupe : un miroir creux, qui a la forme de ta courbe, et une
      ampoule sur son axe. Les rayons rebondissent sur le miroir.
      <strong>Place l'ampoule pour que le phare éclaire droit devant.</strong>
    {:else if phase === "isoler"}
      Tu as trouvé l'endroit en tâtonnant. La formule peut le donner d'un coup : cet endroit
      est celui de la punaise.
      <strong>Isole f : choisis le geste qui le laisse seul.</strong>
    {:else if phase === "calcul"}
      <strong>{QUESTION_DE_LA_LARGEUR.demande}</strong>
    {:else if phase === "antenne"}
      Une antenne en creux a la même forme : 60 cm d'un bord à l'autre, 6 cm de profondeur.
      <strong>À quelle distance du fond les ondes se rassemblent-elles ?</strong>
    {:else}
      <strong>Chez toi : la lampe et le mur, pour de vrai.</strong>
    {/if}
  </div>

  {#if phase === "regler"}
    <svg viewBox="0 0 340 260" class="dessin" role="img"
         aria-label="Un miroir creux vu en coupe, une ampoule sur son axe à {String(ampoule).replace('.', ',')} centimètres du fond, et six rayons qui rebondissent sur le miroir.">
      <!-- L'axe du miroir, en pointillés. -->
      <line x1={px(0)} y1={py(0) + 8} x2={px(0)} y2="0" class="axe" />
      <!-- Les rayons : de l'ampoule au miroir, puis du miroir vers le dehors. -->
      {#each rayons as rayon (rayon.x)}
        <line x1={px(0)} y1={py(ampoule)} x2={px(rayon.depart.x)} y2={py(rayon.depart.y)} class="aller" />
        <line x1={px(rayon.depart.x)} y1={py(rayon.depart.y)} x2={px(rayon.bout.x)} y2={py(rayon.bout.y)} class="retour" class:droit={trouve} />
      {/each}
      <!-- Le miroir, puis l'ampoule. -->
      <polyline points={MIROIR} class="miroir" />
      <circle cx={px(0)} cy={py(ampoule)} r="14" class="halo" />
      <circle cx={px(0)} cy={py(ampoule)} r="7" class="ampoule" />
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "regler"}
      <!-- Le curseur du navigateur, puis deux boutons pour un réglage fin. -->
      <label class="curseur">
        <span>Place de l'ampoule</span>
        <input type="range" min={AMPOULE_MIN} max={AMPOULE_MAX} step={PAS_DE_L_AMPOULE} value={ampoule}
               oninput={(evenement) => placer(Number(evenement.target.value))} />
      </label>
      <div class="boutons">
        <button class="bouton-secondaire" disabled={ampoule <= AMPOULE_MIN} onclick={() => placer(ampoule - PAS_DE_L_AMPOULE)}>Vers le fond</button>
        <button class="bouton-secondaire" disabled={ampoule >= AMPOULE_MAX} onclick={() => placer(ampoule + PAS_DE_L_AMPOULE)}>Vers le dehors</button>
      </div>
      <div class="valeurs"><ValeurAffichee valeur={valeurDeLAmpoule} /></div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-note constat" aria-live="polite">
        {#if trouve}
          Tous les rayons repartent parallèles à l'axe : le phare éclaire droit devant.
        {:else if ampoule < BON_ENDROIT}
          Ampoule trop près du fond : les rayons s'écartent. Le phare éclaire large, mais pas loin.
        {:else}
          Ampoule trop loin du fond : les rayons se croisent devant le phare, puis s'écartent.
        {/if}
      </p>
      {#if trouve}
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-principal" onclick={() => { phase = "isoler"; }}>Trouver cet endroit par le calcul</button>
      {/if}

    {:else if phase === "isoler"}
      <GestesGuides depart={DEPART_POUR_F} etapes={GESTE_POUR_ISOLER_F} auFinir={() => { gesteFini = true; }} />
      {#if gesteFini}
        <button class="bouton-principal" onclick={() => { phase = "calcul"; }}>Remplacer les lettres</button>
      {/if}

    {:else if phase === "calcul"}
      <Choix reponses={QUESTION_DE_LA_LARGEUR.reponses} choisie={reponse} bloque={juste} auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste}
        <Formule latex={"f = \\dfrac{x^{2}}{4y}"} bloc />
        <div class="valeurs">
          <ValeurAffichee valeur={largeurDuReflecteur} /><ValeurAffichee valeur={demiReflecteur} /><ValeurAffichee valeur={profondeurDuReflecteur} />
        </div>
        {#if resultatDuReflecteur === null}
          <button class="bouton-principal" disabled={occupe} onclick={calculerLeReflecteur}>Calculer avec Giac</button>
        {:else}
          <div class="valeurs"><ValeurAffichee valeur={resultatDuReflecteur} grande /></div>
          <p class="ecran-encadre" aria-live="polite">
            5 cm du fond : l'endroit que tu avais trouvé en déplaçant l'ampoule. Le calcul
            le donne sans allumer le phare.
          </p>
          <button class="bouton-principal" onclick={() => { phase = "antenne"; }}>Une antenne</button>
        {/if}
      {/if}

    {:else if phase === "antenne"}
      <Formule latex={"f = \\dfrac{x^{2}}{4y}"} bloc />
      <div class="valeurs">
        <ValeurAffichee valeur={largeurDeLAntenne} /><ValeurAffichee valeur={demiAntenne} /><ValeurAffichee valeur={profondeurDeLAntenne} />
      </div>
      {#if resultatDeLAntenne === null}
        <button class="bouton-principal" disabled={occupe} onclick={calculerLAntenne}>Calculer avec Giac</button>
      {:else}
        <div class="valeurs"><ValeurAffichee valeur={resultatDeLAntenne} grande /></div>
        <p class="ecran-encadre" aria-live="polite">
          37,5 cm : bien en avant de l'antenne, dont le creux n'a que 6 cm. Le chemin de la
          lumière se parcourt dans les deux sens : des ondes qui arrivent parallèles à l'axe
          se rassemblent toutes à cet endroit.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "chez soi"; }}>Et chez toi ?</button>
      {/if}

    {:else}
      <p class="materiel">Il te faut : une lampe de poche, un mur clair, une pièce sombre.</p>
      <ol class="etapes">
        <li>Tiens la lampe à un pas du mur, bien en face : la tache est ronde.</li>
        <li>Penche la lampe vers le haut, sans la déplacer : la tache s'allonge en ovale.</li>
        <li>Penche encore, jusqu'à ce que le bord du faisceau longe le mur : la tache ne se referme plus.</li>
        <li>Colle presque la lampe contre le mur, parallèle à lui : la tache s'ouvre grand.</li>
      </ol>
      <p class="materiel">
        Le bord de ta tache sera flou, et tu ne verras pas l'instant exact où elle s'ouvre :
        c'est ce que le jeu avait négligé. Les trois sortes de courbes, elles, sont bien là.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}

    {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #20242f; border-radius: 12px; }
  .axe { stroke: #7d8799; stroke-width: 1.5; stroke-dasharray: 5 5; }
  .miroir { fill: none; stroke: #d5dbe7; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
  /* Les rayons : fins à l'aller, plus épais au retour. Verts quand ils repartent parallèles. */
  .aller { stroke: #ffe98a; stroke-width: 1; stroke-opacity: 0.6; }
  .retour { stroke: #ffb347; stroke-width: 2; }
  .retour.droit { stroke: #7be0a2; stroke-width: 2.5; }
  .halo { fill: rgba(255, 233, 138, 0.3); }
  .ampoule { fill: #ffe98a; stroke: #ffffff; stroke-width: 2; }

  .curseur { display: flex; flex-direction: column; gap: 6px; align-self: stretch; font-size: 14px; font-weight: 700; }
  .curseur input { width: 100%; height: 34px; }
  .boutons { display: flex; gap: 10px; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : la phrase change de longueur ; on lui réserve deux lignes. */
  .constat { min-height: 2.8em; }
  .materiel { margin: 0; font-size: 15px; }
  .etapes { margin: 0; padding-left: 22px; font-size: 15px; }
  .etapes li { margin-bottom: 6px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
