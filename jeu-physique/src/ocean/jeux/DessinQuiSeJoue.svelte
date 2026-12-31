<!--
  LE DESSIN D'UNE CARTE, QUAND IL SE JOUE (31 décembre 2026)
  ==========================================================
      <DessinQuiSeJoue {partie} contenu={…} degrades={…} pose="b12" visible />

  Pose le dessin de la carte, puis y fait ce que la partie demande (partie.vue.poses). Il tient la
  boucle de ce qui tourne tout seul, et L'ARRÊTE quand la carte se ferme, quand elle montre son verso
  (« visible » faux), ou quand le jeu s'arrête. Le doigt qui glisse et les flèches du clavier font
  tourner les figures qui se tournent ; les touches dessinées dans le dessin (Marche, Arrêt) répondent
  au doigt. Les BOUTONS, eux, sont sous la brique (CommandesDuDessin.svelte) : dessinés dans le cadre,
  ils feraient 24 px de haut sur un téléphone.

  Ce composant ne sait rien d'aucun jeu : tout passe par la partie (partie.svelte.js).
-->
<script>
  import { dessinAutonome, mettreALaPose } from "../dessin-de-notion.js";
  import { cadreDuJeu, changements, FLECHES } from "./jouer.js";

  let {
    partie,              // la partie (partie.svelte.js), prête
    contenu,             // l'intérieur du SVG de la carte
    degrades,            // le bloc des dégradés communs
    pose,                // le mot propre à cette pose du dessin
    visible = true,      // faux : la carte montre son verso, rien ne tourne
  } = $props();

  let cadre = $state();
  let jeu = $derived(partie.jeu);
  // Le dessin, posé une fois : c'est la partie qui le change ensuite, élément par élément.
  let dessin = $derived(dessinAutonome(contenu, degrades, pose, { sansAnimation: partie.moins, avec: jeu.degrades ?? [], cadre: cadreDuJeu(contenu) }));
  let seTourne = $derived(typeof jeu.glisser === "function");

  // Ce que la vue demande, fait dans le dessin. Relancé quand la vue change, ou le dessin lui-même.
  $effect(() => {
    dessin;
    const svg = cadre?.querySelector("svg");
    if (!svg) return;
    for (const [element, quoi] of changements(partie.vue.poses, (selecteur) => [...svg.querySelectorAll(selecteur)])) {
      for (const [nom, valeur] of Object.entries(quoi.attr ?? {})) { if (valeur === null) element.removeAttribute(nom); else if (element.getAttribute(nom) !== String(valeur)) element.setAttribute(nom, valeur); }
      for (const [nom, valeur] of Object.entries(quoi.style ?? {})) element.style.setProperty(nom, valeur);
      for (const [nom, oui] of Object.entries(quoi.classe ?? {})) element.classList.toggle(nom, oui);
      if (quoi.texte !== undefined && element.textContent !== quoi.texte) element.textContent = quoi.texte;
      if (quoi.html !== undefined) element.innerHTML = mettreALaPose(quoi.html, pose, { sansAnimation: partie.moins });
    }
  });

  // Ce qui tourne tout seul. La boucle s'arrête d'elle-même dès que ce bloc est défait.
  $effect(() => {
    if (!partie.enMarche || !visible || partie.moins) return;
    let avant = 0, image = requestAnimationFrame(function pas(t) {
      if (avant) partie.avancer(Math.min(60, t - avant) / 1000);
      avant = t;
      image = requestAnimationFrame(pas);
    });
    return () => cancelAnimationFrame(image);
  });

  // Les touches dessinées (<g data-touche="m">) : on appuie, on tient, on relâche.
  const toucheDe = (evenement) => evenement.target.closest?.("[data-touche]")?.dataset.touche ?? null;
  let prise = null;
  function appuyer(evenement) {
    const touche = toucheDe(evenement), sorte = jeu.touches?.find((t) => t.cle === touche);
    if (sorte) {
      evenement.preventDefault();
      if (sorte.bascule) partie.faire(touche);
      else { cadre.setPointerCapture(evenement.pointerId); partie.appuyer("doigt-" + evenement.pointerId, touche); }
    } else if (seTourne) {
      cadre.setPointerCapture(evenement.pointerId);
      prise = [evenement.clientX, evenement.clientY];
    }
  }
  function bouger(evenement) {
    if (prise === null) return;
    partie.glisser((evenement.clientX - prise[0]) / jeu.pixels, (evenement.clientY - prise[1]) / jeu.pixels);
    prise = [evenement.clientX, evenement.clientY];
  }
  function relacher(evenement) {
    prise = null;
    partie.lacher("doigt-" + evenement.pointerId);
  }
  function auClavier(evenement) {
    const pas = seTourne ? FLECHES[evenement.key] : undefined;
    if (!pas) return;
    evenement.preventDefault();
    evenement.stopPropagation();
    partie.glisser(...pas);
  }
  // Toucher un dessin qu'on manipule ne retourne pas la brique.
  const garder = (evenement) => { if (seTourne || jeu.touches) evenement.stopPropagation(); };
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  class="dessin-qui-se-joue"
  class:se-tourne={seTourne}
  bind:this={cadre}
  role="group"
  aria-label={partie.titre + (seTourne ? " Les flèches le font tourner." : "")}
  tabindex={seTourne ? 0 : undefined}
  data-jeu={partie.notion}
  onpointerdown={appuyer}
  onpointermove={bouger}
  onpointerup={relacher}
  onpointercancel={relacher}
  onlostpointercapture={relacher}
  onkeydown={auClavier}
  onclick={garder}
  oncontextmenu={(evenement) => { if (jeu.touches) evenement.preventDefault(); }}
>{@html dessin}</div>

<style>
  .dessin-qui-se-joue { width: 100%; height: 100%; display: grid; place-items: center; min-height: 0; }
  /* Le doigt qui monte ou descend fait toujours défiler la page ; de côté, il tourne la figure. */
  .dessin-qui-se-joue.se-tourne { touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: grab; }
  .dessin-qui-se-joue:focus-visible { outline: 3px solid var(--action, #1d5fbf); outline-offset: -3px; }
  .dessin-qui-se-joue :global([data-touche]) { cursor: pointer; touch-action: none; }
  /* Le rotor du montage qui se maintient : il tourne tant que le moteur est alimenté. */
  .dessin-qui-se-joue :global([data-rotor]) { transform-box: view-box; transform-origin: 272px 98px; }
  .dessin-qui-se-joue :global([data-rotor].en-marche) { animation: rotor 0.9s linear infinite; }
  @keyframes -global-rotor { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) {
    .dessin-qui-se-joue :global([data-rotor].en-marche) { animation: none; }
  }
</style>
