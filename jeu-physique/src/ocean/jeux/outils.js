/*
  LES DESSINS QUI SE JOUENT : LE MOULE D'UN JEU (31 décembre 2026)
  ================================================================
  Un jeu est un objet de fonctions PURES : il ne touche ni à la page, ni à l'horloge, ni au hasard.
  Un seul composant, DessinQuiSeJoue.svelte, les branche tous.

      {
        titre,                       ce que le dessin est, pour un lecteur d'écran (un texte, ou notion → texte)
        depart(notion) → état        l'état de départ
        faire(état, choix, hasard)   un bouton touché → l'état suivant (« hasard » : Math.random, ou un faux)
        tenir(état, tenues)          des touches qu'on garde enfoncées (leurs clés) → l'état suivant
        touches                      ces touches : [{ cle, nom, tenue } ou { cle, nom, bascule }]
        glisser(état, dTour, dPenche)  le doigt glisse sur le dessin, ou une flèche du clavier → l'état suivant
        pixels                       combien de points d'écran font un radian quand le doigt glisse
        avancer(état, secondes)      le temps passe (seulement tant que état.enMarche est vrai) → l'état suivant
        saut                         à qui a demandé moins d'animations : la durée jouée d'un coup, en secondes
        degrades                     les dégradés communs que ses scènes appellent (« p-boule »…)
        voir(état) → { phrase, presses, poses }
      }

  « voir » dit TOUT ce que l'écran doit montrer :
    phrase   la phrase sous le dessin, qui dit ce qui vient de changer ;
    presses  { choix: vrai ou faux } : les boutons enfoncés ;
    poses    [[sélecteur, changements]] à faire dans le dessin, dans l'ordre. Les changements :
               { attr: { nom: valeur, ou null pour l'enlever }, style: { nom: valeur }, texte, html, classe: { nom: vrai ou faux } }
             ou une fonction (les « data-… » de l'élément) → ces changements, quand ils dépendent de l'élément.

  Les éléments se trouvent par leurs attributs « data-… », ceux que la relecture de Jérôme a vus.
*/

/** v, ramené entre a et b. */
export const borne = (v, a, b) => Math.max(a, Math.min(b, v));

/** Un nombre à la française : la virgule, et le vrai signe moins. */
export const fr = (v) => String(v).replace(".", ",").replace("-", "−");

/**
 * Un jeu « à choix » : chaque bouton montre une scène, et la phrase qui va avec.
 * Reçoit : { titre, depart, scene(choix) → l'intérieur de [data-scene], dit: { choix: phrase } }.
 */
export function jeuAChoix({ titre, depart, scene, dit, degrades }) {
  return {
    titre, degrades,
    choix: Object.keys(dit),
    depart: () => ({ q: depart }),
    faire: (etat, q) => (q in dit ? { q } : etat),
    voir: ({ q }) => ({ phrase: dit[q], presses: Object.fromEntries(Object.keys(dit).map((n) => [n, n === q])), poses: [["[data-scene]", { html: scene(q) }]] }),
  };
}

/** Un jeu « à crans » : deux boutons, « moins » et « plus », entre 0 et max. */
export function jeuACrans({ titre, depart, max, scene, phrase, degrades }) {
  return {
    titre, degrades,
    choix: ["moins", "plus"],
    depart: (notion) => ({ k: typeof depart === "function" ? depart(notion) : depart, notion }),
    faire: (etat, q) => (q === "plus" || q === "moins" ? { ...etat, k: borne(etat.k + (q === "plus" ? 1 : -1), 0, max) } : etat),
    voir: (etat) => ({ phrase: phrase(etat.k, etat.notion), presses: {}, poses: [["[data-scene]", { html: scene(etat.k, etat.notion) }]] }),
  };
}

/** Le bouton « marche » : il lance ou arrête ce qui tourne. */
export const basculer = (etat) => ({ ...etat, enMarche: !etat.enMarche });
