<!--
  COMPOSANT « BRIQUE » : LA CARTE AU NOUVEAU MOULE
  ================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md, tranche M0.) Une notion est une brique de
  construction : elle RÉCLAME d'autres notions et elle en FOURNIT une. Cette carte le montre
  sur ses bords, comme une brique de Lego montre ses tenons :

      la bande du haut   ce que la brique fournit ;
      la bande du bas    ce qu'elle réclame (un ✓ marque ce qu'on possède déjà).

      <Brique {carte} {figure} />                       (le recto, comme une image)
      <Brique {carte} {figure} retournee />             (le verso, comme une image)
      <Brique {carte} {figure} retournable />           (les deux faces, et de quoi la retourner)
      <Brique {carte} taille="petite" />                (le petit format, 70 × 98 mm)
      <Brique {carte} etat="a-gagner" />                (étoiles vides)
      <Brique {carte} etat="silhouette" />              (le titre seul)
      <Brique etat="talon" talon={briqueDUnTalon(cle, 3)} ile="boite" />

  ELLE NE REMPLACE PAS CarteDeLOcean.svelte : le primaire et le collège gardent l'ancienne
  carte (décision de Jérôme du 16 décembre). Seules les cartes dont la source dit
  « moule: "brique" » sortent ici.

  CE QUE LA BRIQUE DIT vient de deux endroits :
    - la carte elle-même (src/ocean/cartes.js) : titre, règle, phrase, pastille, résumé, adresse ;
    - ce que brique.js DÉDUIT de la carte des notions : la nature, les tenons, les filières,
      le pont. Rien de cela n'est écrit dans les cartes.

  LE GABARIT est celui des autres cartes du jeu : toutes les tailles sont comptées dans une
  unité, « --u », qui vaut un huit-centième de la largeur de la carte. La carte rapetisse ou
  grandit d'un bloc, comme une photo. Ses proportions sont celles d'une feuille A6 : 105 sur
  148 mm, soit 800 sur 1127 unités.

  DEUX TAILLES, UNE SEULE SOURCE. La grande (A6) montre tout. La petite (70 × 98 mm, la
  taille de l'ancienne carte) coupe : sa pastille s'arrête à 180 signes, et son verso n'a ni
  l'adresse ni les filières. C'est la piste pour enrichir un jour les anciennes cartes.

  QUATRE ÉTATS (§ 3 du moule) :
      gagnee      la brique entière, étoiles pleines ;
      a-gagner    la brique entière, étoiles vides ;
      silhouette  le titre seul, la carte existe mais ne se joue pas encore ;
      talon       gris, en pointillé : personne ne l'a encore dessinée.
  LES ÉTOILES COMPTENT LE NIVEAU (primaire 1, collège 2, lycée 3, après le bac 4), jamais la
  réussite. Une brique ne porte ni score ni verrou.

  QUATRE COULEURS PAR BRIQUE, pas plus : l'encre, le papier, la couleur de l'île (et sa
  version pâle), la couleur de la nature. Tout texte se lit à 4,5 pour 1 au moins : les
  couleurs sont assombries par le calcul quand il le faut (lisibleSur, encreSur, brique.js).
  LA BRIQUE GARDE SES COULEURS quel que soit le thème de l'appareil : c'est un objet.

  UNE BRIQUE NON RETOURNABLE EST UNE IMAGE. Elle est cachée aux lecteurs d'écran : c'est à
  celui qui la pose de dire ce qu'elle est. UNE BRIQUE RETOURNABLE a un vrai bouton, dessous.
  Dans cette tranche, la face change d'un coup : le geste de retourner (un demi-tour), le
  glissement par les tenons et l'emboîtement viennent avec la tranche M1.

  LE DESSIN vient de src/ocean/figures.js, comme pour l'ancienne carte : c'est le seul
  endroit où du code est posé tel quel dans la page ({@html}) ; il vient du programme
  lui-même, jamais du réseau ni du joueur. Il est repeint ici en deux couleurs, l'encre et
  celle de l'île, sans dégradé (le « cran 3 » du moule) ; les dessins seront refaits en M4.
-->
<script>
  import "../polices/polices-brique.css";
  import Formule from "./Formule.svelte";
  import { ILE, formeDeLaCarte } from "../ocean/ocean.js";
  import {
    ENCRE, PAPIER, GRIS_DU_TALON, ETOILES_AU_PLUS, LONGUEURS,
    briqueDeLaCarte, couper, meler, lisibleSur, encreSur,
  } from "../ocean/brique.js";

  let {
    carte = null,                  // une carte de CARTES (src/ocean/cartes.js) ; null pour un talon
    figure = null,                 // l'intérieur de son dessin, ou null s'il n'est pas encore chargé
    taille = "grande",             // "grande" (A6) ou "petite" (70 × 98 mm)
    etat = "gagnee",               // "gagnee", "a-gagner", "silhouette" ou "talon"
    retournable = false,           // true : les deux faces, et de quoi la retourner
    retournee = $bindable(false),  // true : c'est le verso qu'on voit
    possedees = [],                // les clés des notions que le joueur possède déjà (leur tenon reçoit un ✓)
    talon = null,                  // pour l'état « talon » : ce que rend briqueDUnTalon (brique.js)
    ile: cleDeLIle = null,         // pour un talon : la clé de son île, s'il en a une
  } = $props();

  let estUnTalon = $derived(etat === "talon");
  let enSilhouette = $derived(etat === "silhouette");
  let petite = $derived(taille === "petite");
  let brique = $derived(carte ? briqueDeLaCarte(carte) : null);
  let ile = $derived(ILE[carte?.ile ?? cleDeLIle] ?? null);
  let forme = $derived(carte ? formeDeLaCarte(carte) : null);

  // Ce que les deux bords et le cartouche montrent, pour une carte ou pour un talon.
  let titre = $derived(estUnTalon ? (talon?.titre ?? "") : carte.titre);
  let nature = $derived(estUnTalon ? talon?.nature : brique.nature);
  let fournit = $derived(estUnTalon || enSilhouette ? [] : brique.fournit);
  let reclame = $derived(estUnTalon ? (talon?.reclame ?? []) : enSilhouette ? [] : brique.reclame);

  // ---- Les couleurs -------------------------------------------------------------------
  // Un talon est gris ; une silhouette garde la couleur de son île, sans rien dire d'autre.
  let k = $derived(estUnTalon || ile === null ? GRIS_DU_TALON.trait : ile.couleur);
  let fond = $derived(estUnTalon ? GRIS_DU_TALON.fond : PAPIER);
  let kPale = $derived(estUnTalon ? "#dfe2e4" : meler(k, PAPIER, 0.14));
  let kTexte = $derived(lisibleSur(k, fond));            // la couleur de l'île, pour un texte sur le papier
  let kTextePale = $derived(lisibleSur(k, kPale));       // la même, pour un texte sur le fond pâle
  let motDeLaBande = $derived(encreSur(k));              // « fournit », « réclame », sur la bande
  let couleurDeNature = $derived(lisibleSur(nature?.couleur ?? GRIS_DU_TALON.trait, fond));
  let gris = $derived(lisibleSur("#6b6156", fond));      // le gris du pied

  let etoiles = $derived(brique?.etoiles ?? 0);
  // Le dessin, écrit en entier pour être posé d'un bloc.
  let dessin = $derived(figure === null ? "" : `<svg viewBox="0 0 320 200">${figure}</svg>`);
  // La pastille : entière sur la grande brique, coupée sur la petite.
  let pastille = $derived(carte?.pastille ? couper(carte.pastille, petite ? LONGUEURS.pastilleEnPetit : LONGUEURS.pastille) : null);
  // Sa date est écrite en couleur : on la sépare du reste du texte quand il commence par elle.
  let debutDeLaPastille = $derived(pastille ? (/^(Vers )?-?\d{3,4}/u.exec(pastille)?.[0] ?? "") : "");
  let suiteDeLaPastille = $derived(pastille ? pastille.slice(debutDeLaPastille.length) : "");
  let avecVerso = $derived(!estUnTalon && !enSilhouette && (retournable || retournee));
  let montreLeVerso = $derived(avecVerso && retournee);

  function retourner() {
    if (retournable) retournee = !retournee;
  }

  // ---- Un verso bavard ------------------------------------------------------------------
  // Le texte du verso est écrit le plus gros possible, puis réduit cran par cran tant qu'il
  // dépasse de la brique (la même règle que l'ancienne carte, CarteDeLOcean.svelte).
  // La petite brique a moins de cases (ni adresse ni filières) et s'imprime plus petit : son
  // texte part de plus gros.
  const CORPS_LE_PLUS_GROS = { grande: 36, petite: 46 };   // en unités de la carte
  const CORPS_LE_PLUS_PETIT = 20;
  let boiteDuVerso = $state();

  function ajusterLeVerso(boite) {
    let corps = CORPS_LE_PLUS_GROS[petite ? "petite" : "grande"];
    boite.style.setProperty("--corps", corps);
    while (corps > CORPS_LE_PLUS_PETIT && boite.scrollHeight > boite.clientHeight + 1) {
      corps -= 1;
      boite.style.setProperty("--corps", corps);
    }
  }

  $effect(() => {
    const boite = boiteDuVerso;
    if (!boite) return;
    carte?.etape; taille;   // lus pour que ce bloc se relance quand la carte ou la taille change
    const ajuster = () => { if (boite.clientHeight > 0) ajusterLeVerso(boite); };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(boite);
    document.fonts?.ready.then(ajuster);
    return () => observateur.disconnect();
  });
</script>

<!-- Une bande et ses tenons. « sens » : "haut" (fournit) ou "bas" (réclame). -->
{#snippet bande(sens, mot, tenons)}
  <div class="bande {sens}">
    <span class="mot">{mot}</span>
    <!-- data-nombre : plus il y a de tenons, plus ils sont écrits petit, pour tenir sur la ligne. -->
    <div class="tenons" data-nombre={tenons.length}>
      {#each tenons as tenon (tenon.cle ?? tenon)}
        <span class="tenon">
          {#if sens === "bas" && possedees.includes(tenon.cle)}<span class="coche" aria-hidden="true">✓</span>{/if}{tenon.nom ?? tenon}
        </span>
      {:else}
        <!-- Rien à montrer (un talon, une silhouette) : un tenon vide, en pointillé. -->
        <span class="tenon vide"></span>
      {/each}
    </div>
  </div>
{/snippet}

<div
  class="brique"
  class:petite
  class:talon={estUnTalon}
  class:silhouette={enSilhouette}
  style="--k: {k}; --k-pale: {kPale}; --k-texte: {kTexte}; --k-texte-pale: {kTextePale}; --mot-bande: {motDeLaBande}; --nature: {couleurDeNature}; --fond: {fond}; --gris: {gris};"
>
  <div class="scene" aria-hidden={retournable ? undefined : "true"}>
    <!-- Le clic sur la brique est un raccourci pour le doigt et la souris. Le clavier et les
         lecteurs d'écran passent par le vrai bouton, juste en dessous. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="carte" class:se-retourne={retournable} onclick={retourner}>
      {#if !montreLeVerso}
        <!-- ================= LE RECTO ================= -->
        <article class="face recto" aria-label={"Brique « " + titre + " », recto"}>
          {@render bande("haut", "fournit", fournit)}

          <div class="milieu">
            <!-- L'en-tête : l'île, le niveau, les étoiles. -->
            <div class="entete">
              <span class="ile">{ile?.nom ?? "Sur la carte"}</span>
              {#if brique && !enSilhouette}
                <span class="niveau">{brique.niveau}</span>
                <!-- Les étoiles disent le niveau. Pleines : la brique est gagnée ; vides : à gagner. -->
                <span class="etoiles">{#each { length: ETOILES_AU_PLUS } as _, i}<span class:eteinte={i >= etoiles}>{etat === "gagnee" && i < etoiles ? "★" : "☆"}</span>{/each}</span>
              {/if}
            </div>

            <!-- Le dessin, un tiers de la hauteur. Les lecteurs d'écran lisent le titre et le résumé. -->
            <div class="dessin" aria-hidden="true">
              {#if estUnTalon || enSilhouette}<span class="inconnue">?</span>{:else}{@html dessin}{/if}
            </div>

            <!-- Le cartouche de nature et le titre vont ensemble. -->
            <div class="texte">
              {#if nature}
                <div class="cartouche"><span class="icone" aria-hidden="true">{nature.icone}</span>{nature.nom}</div>
              {/if}
              <div class="titre">{titre}</div>
              {#if estUnTalon}
                <p class="resume">{talon?.phrase}</p>
              {:else if !enSilhouette}
                <p class="resume">{brique.resume}</p>
              {/if}
            </div>

            {#if brique && !enSilhouette}
              <div class="pied">
                <span>{[nature?.nom, brique.date].filter(Boolean).join(" · ")}</span>
                <span class="pied-droite">étape {carte.numero}</span>
              </div>
            {/if}
          </div>

          {@render bande("bas", "réclame", reclame)}
        </article>
      {:else}
        <!-- ================= LE VERSO ================= -->
        <article class="face verso" aria-label={"Brique « " + titre + " », verso : la règle"}>
          <div class="dos" bind:this={boiteDuVerso}>
            <div class="titre-du-verso">{titre}</div>

            <!-- 1. La règle, et sa formule quand elle en a une. -->
            <div class="case">
              <div class="etiquette">La règle</div>
              {#if carte.formule}<div class="formule"><Formule latex={carte.formule} bloc /></div>{/if}
              <div class="regle">{carte.regle}</div>
            </div>

            <!-- 2. La phrase, sur son fond jaune pâle, sous le nom de sa forme. -->
            <div class="case phrase-du-verso">
              <div class="etiquette">{forme.rubrique}</div>
              <div class="phrase">{carte.phrase}</div>
            </div>

            <!-- 3. La pastille : l'anecdote d'histoire, sa date en couleur de nature. -->
            {#if pastille}
              <div class="case">
                <div class="etiquette">Pastille</div>
                <div class="petit"><span class="date">{debutDeLaPastille}</span>{suiteDeLaPastille}</div>
              </div>
            {/if}

            <!-- 4. Le pont, sur le fond pâle de l'île : le lien avec une autre île. -->
            {#if brique.pont}
              <div class="case pont">
                <div class="etiquette">Pont</div>
                <div class="petit">{brique.pont}</div>
              </div>
            {/if}

            <!-- 5 et 6. Sur la grande brique seulement : l'adresse réelle, puis le pied. -->
            {#if !petite}
              {#if brique.adresse}
                <div class="case adresse">
                  <div class="etiquette">Où ça sert aujourd'hui</div>
                  <div class="petit">{brique.adresse}</div>
                </div>
              {/if}
              <div class="pied-du-verso">
                {#if brique.filieres.length > 0}<div>On la retrouve en : {brique.filieres.map((f) => f.nom).join(", ")}.</div>{/if}
                <div>
                  réclame : {brique.reclame.length > 0 ? brique.reclame.map((t) => t.nom).join(", ") : "rien"}
                  · fournit : {brique.fournit.join(", ")}
                </div>
              </div>
            {/if}
          </div>
        </article>
      {/if}
    </div>
  </div>

  {#if retournable && !estUnTalon && !enSilhouette}
    <button type="button" class="retourner" onclick={retourner}>
      <span aria-hidden="true">↻</span> {retournee ? "Revoir le recto" : "Retourner la brique"}
    </button>
  {/if}
</div>

<style>
  /* Les couleurs de la brique. Elles ne suivent pas le thème de l'appareil. */
  .brique {
    --encre-brique: #1f1d1a;
    --papier: #fbfaf6;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
  }

  /* LA SCÈNE. « container-type » fait de cette boîte la règle de mesure de tout ce qu'elle
     contient : à l'intérieur, 100cqw veut dire « toute la largeur de la scène ». */
  .scene {
    container-type: inline-size;
    width: 100%;
  }

  .carte {
    --u: calc(100cqw / 800);      /* un huit-centième de la largeur : l'unité du gabarit */
    width: 100%;
    aspect-ratio: 800 / 1127;     /* une feuille A6 : 105 × 148 mm */
    color: var(--encre-brique);
    font-family: "Literata", Georgia, "DejaVu Serif", serif;
    font-size: calc(28 * var(--u));
    line-height: 1.3;
    text-align: left;
  }
  .carte.se-retourne { cursor: pointer; }

  .face {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--fond);
    border: max(1.2px, calc(4 * var(--u))) solid var(--encre-brique);
    border-radius: calc(34 * var(--u));
    box-shadow: 0 1px 2px rgb(20 18 16 / 0.3), 0 calc(6 * var(--u)) calc(18 * var(--u)) rgb(20 18 16 / 0.18);
    overflow: hidden;
  }
  /* Un talon : personne ne l'a encore dessiné. Son bord est en pointillé. */
  .talon .face { border-style: dashed; border-color: #6b6f73; box-shadow: none; }

  /* ---- Les bandes et leurs tenons --------------------------------------------------------
     La bande est à la couleur de l'île. Les tenons sont des onglets blancs au bord d'encre,
     qui DÉPASSENT de la bande : vers le haut pour ce que la brique fournit, vers le bas pour
     ce qu'elle réclame. La bande laisse pour cela une marge de papier de son côté extérieur. */
  .bande {
    --depasse: calc(24 * var(--u));
    flex: none;
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
    min-height: calc(74 * var(--u));
    padding: 0 calc(26 * var(--u));
    background: var(--k);
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
  }
  .bande.haut { margin-top: var(--depasse); }
  .bande.bas { margin-bottom: var(--depasse); }
  .mot {
    flex: none;
    font-size: calc(21 * var(--u));
    font-weight: 600;
    letter-spacing: calc(1.5 * var(--u));
    text-transform: uppercase;
    color: var(--mot-bande);
  }
  .tenons {
    flex: 1;
    min-width: 0;
    display: flex;
    justify-content: flex-end;
    gap: calc(12 * var(--u));
  }
  .tenon {
    min-width: 0;
    display: inline-flex;
    align-items: center;
    gap: calc(8 * var(--u));
    height: calc(70 * var(--u));
    padding: 0 calc(20 * var(--u));
    background: #ffffff;
    border: max(1px, calc(3.5 * var(--u))) solid var(--encre-brique);
    font-size: calc(25 * var(--u));
    font-weight: 600;
    line-height: 1.1;
    /* Un tenon tient sur une ligne : un nom trop long est coupé par « … ». */
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* Deux ou trois tenons se partagent la ligne : ils sont écrits plus petit et plus serrés.
     Si trois noms très longs ne tenaient toujours pas, le dernier recours est « … ». */
  .tenons[data-nombre="2"] .tenon { font-size: calc(20 * var(--u)); padding: 0 calc(13 * var(--u)); }
  .tenons[data-nombre="3"] .tenon { font-size: calc(17 * var(--u)); padding: 0 calc(10 * var(--u)); }
  .tenons[data-nombre="2"], .tenons[data-nombre="3"] { gap: calc(8 * var(--u)); }
  /* Les coins sont arrondis du côté qui dépasse. */
  .bande.haut .tenon { margin-top: calc(-1 * var(--depasse)); align-self: flex-start; border-radius: calc(16 * var(--u)) calc(16 * var(--u)) calc(4 * var(--u)) calc(4 * var(--u)); }
  .bande.bas .tenon { margin-bottom: calc(-1 * var(--depasse)); align-self: flex-end; border-radius: calc(4 * var(--u)) calc(4 * var(--u)) calc(16 * var(--u)) calc(16 * var(--u)); }
  .tenon.vide { width: calc(150 * var(--u)); border-style: dashed; border-color: #6b6f73; background: var(--fond); }
  .coche { color: var(--k-texte); font-weight: 800; }

  /* ---- Le milieu du recto ---- */
  .milieu {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: calc(14 * var(--u));
    padding: calc(20 * var(--u)) calc(34 * var(--u)) calc(16 * var(--u));
  }
  .entete {
    display: flex;
    align-items: baseline;
    gap: calc(14 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(23 * var(--u));
    line-height: 1.2;
  }
  .ile { font-weight: 800; color: var(--k-texte); text-transform: uppercase; letter-spacing: calc(1.2 * var(--u)); }
  .niveau { flex: 1; color: var(--gris); }
  .etoiles { flex: none; font-size: calc(30 * var(--u)); letter-spacing: calc(2 * var(--u)); color: var(--encre-brique); }
  .etoiles .eteinte { visibility: hidden; }   /* une brique de collège a deux étoiles, pas quatre dont deux vides */

  /* Le dessin : un tiers de la hauteur, sur le fond pâle de l'île. */
  .dessin {
    flex: none;
    height: calc(372 * var(--u));
    display: grid;
    place-items: center;
    border-radius: calc(22 * var(--u));
    background: var(--k-pale);
    overflow: hidden;
  }
  .inconnue {
    font-family: "Bricolage Grotesque", Verdana, sans-serif;
    font-weight: 800;
    font-size: calc(200 * var(--u));
    line-height: 1;
    color: var(--k-texte-pale);
    opacity: 0.55;
  }
  .texte { display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
  .cartouche {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(23 * var(--u));
    font-weight: 600;
    letter-spacing: calc(1 * var(--u));
    text-transform: uppercase;
    color: var(--nature);
  }
  .icone { font-size: calc(26 * var(--u)); line-height: 1; }
  .titre {
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-weight: 800;
    font-size: calc(54 * var(--u));
    line-height: 1.05;
    text-wrap: balance;
  }
  .resume { margin: 0; font-size: calc(29 * var(--u)); line-height: 1.32; }
  .pied {
    display: flex;
    justify-content: space-between;
    gap: calc(12 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(21 * var(--u));
    color: var(--gris);
  }
  .pied-droite { font-weight: 600; color: var(--encre-brique); }

  /* ---- Le verso ---- */
  .dos {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: calc(12 * var(--u));
    padding: calc(28 * var(--u)) calc(30 * var(--u)) calc(22 * var(--u));
    border-top: calc(22 * var(--u)) solid var(--k);     /* un rappel de la bande, à la couleur de l'île */
    overflow: hidden;
  }
  .titre-du-verso {
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-weight: 800;
    font-size: calc(40 * var(--u));
    line-height: 1.05;
  }
  .case {
    display: flex;
    flex-direction: column;
    gap: calc(4 * var(--u));
    padding: calc(10 * var(--u)) calc(18 * var(--u)) calc(13 * var(--u));
    border: max(1px, calc(2.5 * var(--u))) solid var(--encre-brique);
    border-radius: calc(14 * var(--u));
  }
  .phrase-du-verso { background: #fbf1c7; }
  .pont { background: var(--k-pale); }
  .adresse { border-style: dashed; }
  .etiquette {
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(19 * var(--u));
    font-weight: 600;
    letter-spacing: calc(1.6 * var(--u));
    text-transform: uppercase;
    color: var(--gris);
  }
  .pont .etiquette { color: var(--k-texte-pale); }
  /* --corps : la taille du texte, choisie par ajusterLeVerso. */
  .regle { font-size: calc(var(--corps, 30) * var(--u)); font-weight: 600; line-height: 1.28; }
  .formule { font-size: calc(var(--corps, 30) * 1.1 * var(--u)); }
  .phrase { font-size: calc(var(--corps, 30) * 0.96 * var(--u)); font-style: italic; line-height: 1.3; }
  .petit { font-size: calc(var(--corps, 30) * 0.86 * var(--u)); line-height: 1.26; }
  .date { font-family: "Bricolage Grotesque", Verdana, sans-serif; font-weight: 800; color: var(--nature); }
  .pied-du-verso {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: calc(3 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(19 * var(--u));
    line-height: 1.25;
    color: var(--gris);
  }

  /* ---- La petite brique (70 × 98 mm) : les mêmes zones, écrites un peu plus gros, parce
     qu'elle est imprimée plus petit. Le dessin cède de la place au texte. ---- */
  .petite .dessin { height: calc(330 * var(--u)); }
  .petite .titre { font-size: calc(60 * var(--u)); }
  .petite .resume { font-size: calc(33 * var(--u)); }
  .petite .entete, .petite .cartouche { font-size: calc(26 * var(--u)); }
  .petite .tenons[data-nombre="1"] .tenon, .petite .tenons[data-nombre="0"] .tenon { font-size: calc(28 * var(--u)); }
  .petite .pied { font-size: calc(24 * var(--u)); }

  /* ---- Le bouton sous la brique ---- */
  .retourner {
    min-height: 44px;
    padding: 6px 14px;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--action);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .retourner:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }

  /*
    LE DESSIN, AU CRAN 3 DU MOULE
    =============================
    Les dessins sont posés par {@html} : Svelte ne les « voit » pas dans ce fichier. Il faut
    donc écrire :global(…) pour que ces règles les atteignent. Chaque trait d'un dessin porte
    une lettre (voir CarteDeLOcean.svelte) ; ici, ces lettres sont repeintes avec DEUX couleurs
    seulement, l'encre et celle de l'île, des traits plus fins, sans dégradé ni ombre.
  */
  .dessin :global(svg) { display: block; width: 100%; height: 100%; }
  /* Pas de dégradé ni d'ombre : ce qui était peint avec un dégradé (fill="url(#…)") ne l'est plus. */
  .dessin :global([fill^="url("]) { fill: none; }
  .dessin :global([stroke^="url("]) { stroke: none; }
  .dessin :global(ellipse[opacity]) { display: none; }   /* l'ombre portée des anciens dessins */
  .dessin :global(.e) { fill: none; stroke: #1f1d1a; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
  .dessin :global(.t) { fill: none; stroke: #1f1d1a; stroke-width: 2; stroke-linecap: round; }
  .dessin :global(.d) { fill: none; stroke: #1f1d1a; stroke-width: 2.5; stroke-dasharray: 6 7; stroke-linecap: round; }
  .dessin :global(.q) { fill: none; stroke: var(--k); stroke-width: 1; opacity: 0.35; }
  .dessin :global(.a) { fill: none; stroke: var(--k); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
  .dessin :global(.f) { fill: var(--k); stroke: #1f1d1a; stroke-width: 3; stroke-linejoin: round; }
  .dessin :global(.o), .dessin :global(.b), .dessin :global(.g) { fill: var(--k-pale); stroke: #1f1d1a; stroke-width: 3; stroke-linejoin: round; }
  .dessin :global(.w) { fill: #fbfaf6; stroke: #1f1d1a; stroke-width: 3; stroke-linejoin: round; }
  .dessin :global(.n) { fill: #1f1d1a; }
  .dessin :global(.h) { fill: var(--k); stroke: var(--k); stroke-width: 2.5; stroke-linejoin: round; }
  .dessin :global(text) { font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif; font-weight: 600; font-size: 20px; fill: #1f1d1a; text-anchor: middle; }
  .dessin :global(text.X) { font-weight: 800; font-size: 32px; }
  .dessin :global(text.G) { font-size: 28px; }
  .dessin :global(text.W) { fill: #ffffff; }
  .dessin :global(text.s) { font-size: 16px; }
</style>
