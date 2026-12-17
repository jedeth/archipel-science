<!--
  COMPOSANT « TRANCHE DE BRIQUE » : UNE BRIQUE VUE PAR LA TRANCHE
  ===============================================================
  (16 décembre 2026, PROCHAINE-TRANCHE.md de 20 h 15, réponse 3 et § 2.1, tranche M4b.) Dans
  l'album, une rangée repliée montre sa brique de tête entière et, dessous, ses ancêtres vus
  par la tranche : une tranche par brique, empilées comme des briques posées les unes sur les
  autres. Ce composant dessine UNE de ces tranches :

      <TrancheDeBrique {carte} etat="gagnee" />        (la couleur de l'île, étoiles pleines)
      <TrancheDeBrique {carte} etat="a-gagner" />      (pâle, étoiles vides)
      <TrancheDeBrique {carte} etat="silhouette" />    (grise, le titre seul)
      <TrancheDeBrique {carte} cachee />               (pâle, « ? » : une carte encore retournée,
                                                        dans une île qui mêle les deux moules)
      <TrancheDeBrique etat="talon" talon={…} ile="boite" />  (grise, en pointillé)

  C'est la tranche du haut de Brique.svelte, seule, aux mêmes mesures (RELIEF, brique.js) : le
  dessus clair, le devant à la couleur de l'île, le côté à l'ombre, et sur le dessus le tenon de
  ce qu'elle fournit, au même endroit que sur la brique entière, pour que les tenons des tranches
  s'alignent sous la tête. Le nom de sa notion (nom court, M4d) est écrit à droite du tenon, dans une étiquette blanche comme
  les noms des tenons ; les étoiles à droite du titre. Le titre n'est JAMAIS coupé : trop long,
  il est écrit plus petit (ajuster, plus bas).

  Une image : cachée aux lecteurs d'écran ; c'est à la rangée de dire ce qu'elle est.
-->
<script>
  import "../polices/polices-brique.css";
  import { ILE } from "../ocean/ocean.js";
  import { ENCRE, PAPIER, GRIS_DU_TALON, ETOILES_AU_PLUS, RELIEF, briqueDeLaCarte, meler, encreSur, placeDuTenon } from "../ocean/brique.js";

  let {
    carte = null,         // une carte de CARTES ; null pour un talon
    etat = "gagnee",      // "gagnee", "a-gagner", "silhouette" ou "talon"
    cachee = false,       // true : une carte encore retournée (île mêlée) : ni titre ni étoiles
    talon = null,         // pour l'état « talon » : ce que rend briqueDUnTalon (brique.js)
    ile: cleDeLIle = null,
  } = $props();

  let estUnTalon = $derived(etat === "talon");
  let grise = $derived(estUnTalon || etat === "silhouette");
  let pale = $derived(!grise && (cachee || etat === "a-gagner"));
  let brique = $derived(carte ? briqueDeLaCarte(carte) : null);
  let ile = $derived(ILE[carte?.ile ?? cleDeLIle] ?? null);
  // Le nom écrit sur la tranche : celui de la NOTION, par son nom court, comme sur un tenon, pas le titre de la carte
  // (PROCHAINE-TRANCHE.md du 17/12, 11 h 15, réponse 3 : « Le portrait de la machine » se lit « La courbe d'une fonction »).
  let titre = $derived(cachee ? "?" : estUnTalon ? (talon?.titre ?? "") : (brique?.fournit[0] ?? carte.titre));
  // Le tenon du haut : ce que la brique fournit. Une silhouette, une carte cachée ou un talon
  // déclaré n'en disent rien : un creux vide, en pointillé, comme sur la brique entière.
  let avecTenon = $derived(!grise && !cachee ? (brique?.fournit.length ?? 0) > 0 : estUnTalon && (talon?.fournit?.length ?? 0) > 0);
  let etoiles = $derived(cachee || grise ? 0 : (brique?.etoiles ?? 0));
  // Un talon dit, à la place des étoiles, à combien de briques on est de lui (briqueDUnTalon).
  let distance = $derived(!estUnTalon || talon?.aCombien == null ? "" : talon.aCombien === 0 ? "la prochaine" : `à ${talon.aCombien} ${talon.aCombien > 1 ? "briques" : "brique"}`);

  // Les couleurs : celles de la brique entière (Brique.svelte), pâlies pour une brique à gagner.
  let k = $derived(grise || ile === null ? GRIS_DU_TALON.trait : pale ? meler(ile.couleur, PAPIER, 0.45) : ile.couleur);
  let kClair = $derived(meler(k, "#ffffff", 0.5));
  let kSombre = $derived(meler(k, ENCRE, 0.7));
  let kPale = $derived(grise ? "#dfe2e4" : meler(k, PAPIER, 0.14));
  let encreDesEtoiles = $derived(encreSur(k));

  const { hauteur: HAUTEUR, devant: DEVANT, biais: BIAIS, ciel: CIEL, aplati: A, hauteurDuTenon: MONTE, base: BASE } = RELIEF;
  const R = RELIEF.diametre / 2;
  const Y = CIEL, H = CIEL + HAUTEUR, ARETE = CIEL + HAUTEUR - DEVANT;
  const X = placeDuTenon(0);

  // Le titre n'est jamais coupé : écrit à 30 unités, jamais moins de 12 px à l'écran (M4c) ; trop
  // long, il passe à la ligne, et la tranche grandit un peu avec lui (son dessin s'étire).
</script>

<div class="tranche-de-brique" class:talon={estUnTalon} class:grise class:pale data-etat={cachee ? "cachee" : etat}
  style="--k: {k}; --k-clair: {kClair}; --k-sombre: {kSombre}; --k-pale: {kPale}; --encre-des-etoiles: {encreDesEtoiles};" aria-hidden="true">
  <svg class="relief" viewBox="0 0 800 {H}" preserveAspectRatio="none">
    <g class="dalle">
      <polygon class="dessus" points="{BIAIS},{Y} 800,{Y} {800 - BIAIS},{ARETE} 0,{ARETE}" />
      <rect class="devant" x="0" y={ARETE} width={800 - BIAIS} height={DEVANT} />
      <polygon class="cote" points="{800 - BIAIS},{ARETE} 800,{Y} 800,{H} {800 - BIAIS},{H}" />
    </g>
    {#if avecTenon}
      <g class="tenon">
        <path class="corps" d="M{X - R} {Y + BASE - MONTE} V{Y + BASE} A{R} {A} 0 0 0 {X + R} {Y + BASE} V{Y + BASE - MONTE} Z" />
        <ellipse class="sommet" cx={X} cy={Y + BASE - MONTE} rx={R} ry={A} />
      </g>
    {:else}
      <g class="tenon creux"><ellipse class="sommet" cx={X} cy={Y + BASE} rx={R} ry={A} /></g>
    {/if}
  </svg>
  <div class="ecriture" style="--debut: {X + R + 18};">
    <span class="titre">{titre}</span>
    {#if distance}<span class="distance">{distance}</span>{/if}
    {#if etoiles > 0}
      <span class="etoiles">{#each { length: Math.min(etoiles, ETOILES_AU_PLUS) } as _, i (i)}{etat === "gagnee" ? "★" : "☆"}{/each}</span>
    {/if}
  </div>
</div>

<style>
  /* Une tranche fait 800 unités de large et 120 de haut (le ciel du tenon, puis la tranche de
     90) : « --u » est un huit-centième de sa largeur, comme sur la brique entière. */
  .tranche-de-brique {
    --encre-brique: #1f1d1a;
    container-type: inline-size;
    position: relative;
    width: 100%;
    min-height: calc(100cqw * 120 / 800);
    display: flex;
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
  }
  .relief { position: absolute; inset: 0; display: block; width: 100%; height: 100%; overflow: visible; }
  .dessus { fill: var(--k-clair); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .devant { fill: var(--k); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .cote { fill: var(--k-sombre); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .tenon .corps { fill: var(--k); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .tenon .sommet { fill: var(--k-clair); stroke: var(--encre-brique); stroke-width: 3; }
  .tenon.creux .sommet { fill: var(--k-pale); stroke-dasharray: 9 7; }
  /* Un talon : personne ne l'a encore dessiné ; ses bords sont en pointillé. */
  .talon .dalle > * { stroke-dasharray: 10 8; stroke: #5b5f63; }

  /* L'écriture : à droite du tenon, sur toute la hauteur de la tranche. */
  .ecriture {
    --u: calc(100cqw / 800);
    position: relative;
    flex: 1;
    min-width: 0;
    box-sizing: border-box;
    padding: calc(34 * var(--u)) calc(30 * var(--u)) calc(8 * var(--u)) calc(var(--debut) * var(--u));
    display: flex;
    /* M4c : quand le titre, la distance d'un talon et les étoiles ne tiennent pas sur une ligne, la
       distance et les étoiles passent dessous ; le titre ne se serre jamais au point de couper ses mots
       (vu sur l'album du Trésor : « Le vecte / ur / norm / al »). */
    flex-wrap: wrap;
    align-items: center;
    align-content: center;
    gap: calc(6 * var(--u)) calc(12 * var(--u));
  }
  .titre {
    flex: 0 1 auto;
    min-width: min-content;   /* jamais plus étroit que son plus long mot */
    max-width: 100%;
    padding: max(1px, calc(4 * var(--u))) max(4px, calc(12 * var(--u)));
    background: #ffffff;
    border: max(1px, calc(3 * var(--u))) solid var(--encre-brique);
    border-radius: calc(12 * var(--u));
    color: var(--encre-brique);
    font-size: max(12px, calc(30 * var(--u)));   /* 12 px au moins : aucun texte de l'album sous 12 px (M4c) */
    font-weight: 600;
    line-height: 1.1;
    /* À la ligne entre deux mots ; un mot n'est coupé que s'il ne tient pas seul sur sa ligne
       (M4b coupait n'importe où : « hyperboliq / ues »). */
    overflow-wrap: break-word;
  }
  .grise .titre { color: #3d4145; }
  /* La distance d'un talon : en petit, à l'encre grise du talon, sur le papier. */
  .distance { flex: none; padding: 0 calc(6 * var(--u)); background: #ffffff; border-radius: calc(8 * var(--u)); color: #3d4145; font-size: max(12px, calc(24 * var(--u))); font-weight: 600; white-space: nowrap; }
  /* Les étoiles, sur le devant de la tranche : à l'encre que ce devant demande. */
  .etoiles {
    flex: none;
    padding: calc(2 * var(--u)) calc(8 * var(--u));
    border-radius: calc(10 * var(--u));
    background: var(--k);
    color: var(--encre-des-etoiles);
    font-size: max(12px, calc(26 * var(--u)));
    letter-spacing: calc(2 * var(--u));
    line-height: 1;
  }
</style>
