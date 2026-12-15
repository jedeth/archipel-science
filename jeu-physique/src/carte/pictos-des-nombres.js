/*
  LES PICTOGRAMMES DE L'ARCHIPEL « LES NOMBRES »
  ==============================================
  Quarante-sept petits dessins, un par étape des six îles de l'archipel (2 décembre 2026).
  Mêmes règles que dans pictos.js, qui les ajoute aux siens :
    - un carré de 24 sur 24 ;
    - quatre classes d'une lettre : t (trait), p (plein, couleur de l'île), e (plein, à
      l'encre), c (blanc cerné) ;
    - le dessin montre l'OBJET qu'on a entre les mains (la pizza, le thermomètre, la
      tablette de chocolat), jamais la notion, et jamais un chiffre écrit.

  Quelques dessins sont comptés, pas seulement jolis : la tablette a bien douze carrés, la
  barre des « têtus » en a sept, la corde a douze intervalles rangés en 3, 4 et 5, le
  carrelage a trois rangées de quatre carreaux, le carré penché couvre deux carreaux.
*/

export const PICTOS_DES_NOMBRES = {
  // ---- les parts du gâteau ----
  // La dernière part : une part de gâteau sur son plat.
  parts1: '<path class="p" d="M3 12.5 19.5 5.5q2.2 3.4 1.5 7Z"/><path class="c" d="M3 12.5h18v4.5H3Z"/><path class="t" d="M1.5 20.5h21"/>',
  // Deux pizzas, la même faim : une pizza coupée en quatre, une autre en huit.
  parts2: '<circle class="p" cx="6.3" cy="12" r="5.3"/><circle class="p" cx="17.7" cy="12" r="5.3"/><path class="t" d="M6.3 6.7v10.6M1 12h10.6M17.7 6.7v10.6M12.4 12H23M14 8.3l7.4 7.4M21.4 8.3 14 15.7"/>',
  // Le plus gros morceau : deux parts de tarte, l'une plus ouverte que l'autre.
  parts3: '<path class="c" d="M2 11h9A9 9 0 0 0 2 2Z"/><path class="p" d="M13 21.5h9a9 9 0 0 0-13.5-7.8Z"/>',
  // Entre zéro et un : une bande graduée et un repère posé dessus.
  parts4: '<path class="t" d="M2 14h20M2 9.5v9M22 9.5v9M7 12v4M12 12v4M17 12v4"/><circle class="p" cx="14.5" cy="7" r="2.8"/><path class="t" d="M14.5 9.8V14"/>',
  // Trois quarts de la classe : un dossard.
  parts5: '<path class="p" d="M7 2.5q5 4.5 10 0l3.5 3.5-2.5 3.5v12H6v-12L3.5 6Z"/><circle class="c" cx="12" cy="14.5" r="3.2"/>',
  // Les restes du frigo : un réfrigérateur à deux portes.
  parts6: '<rect class="p" x="6" y="1.5" width="12" height="21" rx="1.6"/><rect class="c" x="6" y="1.5" width="12" height="7.5" rx="1.6"/><path class="t" d="M9 4v2.5M9 12v4.5"/>',
  // La moitié du tiers : un gâteau rond, une grosse part, et le trait du couteau au milieu.
  parts7: '<circle class="c" cx="12" cy="12" r="9.5"/><path class="p" d="M12 12V2.5a9.5 9.5 0 0 1 8.23 14.25Z"/><path class="t" d="M12 12 21.6 6.5"/>',
  // Combien de verres dans la bouteille ? : une bouteille et un verre.
  parts8: '<path class="p" d="M4.5 22V11.5q0-2 1.5-3.5V4.5h3V8q1.5 1.5 1.5 3.5V22Z"/><rect class="e" x="5.5" y="1.5" width="4" height="3" rx=".7"/><path class="c" d="M14 12.5h7.5l-1 9.5h-5.5Z"/><path class="t" d="M14.6 17h6.4"/>',
  // Une grille de cent cases, trois colonnes coloriées.
  parts9: '<rect class="c" x="3" y="3" width="18" height="18"/><rect class="p" x="3" y="3" width="5.4" height="18"/><path class="t" d="M8.4 3v18M13.8 3v18M3 8.4h18M3 13.8h18"/>',
  // Une droite graduée de 0 à 3, un point entre 2 et 3.
  parts10: '<path class="t" d="M2 14h20M2 11v6M8.7 11v6M15.3 11v6M22 11v6"/><circle class="p" cx="17.5" cy="14" r="2.5"/><path class="t" d="M17.5 4v6"/>',
  // ---- sous zéro ----
  // Le parking du sous-sol : le niveau de la rue, et une voiture garée en dessous.
  zero1: '<path class="t" d="M1.5 7.5h21M22.5 7.5l-4 4"/><path class="p" d="M3 20v-3.5l2.5-.5 2-3.5h6l2.5 3.5 2.5.5V20Z"/><circle class="c" cx="7" cy="20" r="2"/><circle class="c" cx="15" cy="20" r="2"/>',
  // Plus froid que froid : un thermomètre et un flocon.
  zero2: '<rect class="c" x="5.5" y="1.5" width="5" height="15" rx="2.5"/><rect class="p" x="7" y="10.5" width="2" height="6"/><circle class="p" cx="8" cy="18.5" r="3.8"/><path class="t" d="M18 3.5v9M14.1 5.7l7.8 4.6M14.1 10.3l7.8-4.6"/>',
  // L'ascenseur : une cabine, son câble, les deux flèches.
  zero3: '<path class="t" d="M9.5 1.5V5"/><rect class="p" x="4" y="5" width="11" height="15.5" rx="1.2"/><path class="t" d="M9.5 5v15.5"/><path class="e" d="M20 4.5l2.8 4.5h-5.6ZM20 20.5l2.8-4.5h-5.6Z"/>',
  // La bataille navale : deux droites qui se croisent, un bateau, un tir dans l'eau.
  zero4: '<path class="t" d="M12 1.5v21M1.5 12h21"/><path class="p" d="M1.8 16.5h8l-1.6 4H3.4Z"/><path class="t" d="M5.8 16.5v-2.8"/><circle class="e" cx="17.5" cy="6.5" r="1.8"/><circle class="t" cx="17.5" cy="6.5" r="3.8"/>',
  // Rendre une dette : trois billes.
  zero5: '<circle class="p" cx="6.5" cy="15.5" r="4.5"/><circle class="c" cx="16.5" cy="16.5" r="5"/><circle class="p" cx="14" cy="6" r="3.8"/><path class="t" d="M4.5 14q.6-1.6 2.2-1.9M14 15q.8-1.8 2.6-2.1"/>',
  // Le miroir du zéro : un miroir debout, une bille et son reflet.
  zero6: '<rect class="c" x="10.8" y="2" width="2.4" height="19" rx="1"/><circle class="p" cx="19" cy="13" r="3.2"/><circle class="c" cx="5" cy="13" r="3.2"/><path class="t" d="M2 21.5h20"/>',
  // Moins par moins : un clap de cinéma.
  zero7: '<rect class="p" x="3" y="10.5" width="18" height="11" rx="1.2"/><path class="c" d="M2.5 6.7 20 2.5l.8 3.4L3.3 10.1Z"/><path class="t" d="M7 5.7l1.3 3.1M12 4.5l1.3 3.1M16.8 3.3l1.3 3.1"/>',
  // ---- la même recette ----
  // Des crêpes pour douze : une poêle et sa crêpe.
  recette1: '<path class="e" d="M16.2 8.2 21.4 3l1.6 1.6-5.2 5.2Z"/><circle class="c" cx="10" cy="14" r="8.3"/><circle class="p" cx="10" cy="14" r="5.8"/>',
  // Le nombre caché : une étiquette de prix, encore vide.
  recette2: '<path class="p" d="M2.5 12.5 12 3h9v9l-9.5 9.5Z"/><circle class="c" cx="17" cy="7" r="1.8"/>',
  // La carte au 1/25 000 : une carte pliée, un repère planté dessus.
  recette3: '<path class="c" d="M2.5 6 9 3.5l6 2.5 6.5-2.5V18L15 20.5 9 18l-6.5 2.5Z"/><path class="t" d="M9 3.5V18M15 6v14.5M5 15.5l2-2"/><circle class="p" cx="18" cy="10.5" r="2.3"/>',
  // La quatrième case : un tableau de quatre cases, dont une vide.
  recette4: '<rect class="c" x="3" y="3" width="18" height="18" rx="1.2"/><path class="p" d="M3 3h18v9h-9v9H3Z"/><path class="t" d="M12 3v18M3 12h18"/>',
  // Vingt pour cent de plus : un paquet de céréales, avec un morceau en plus au-dessus.
  recette5: '<rect class="p" x="6" y="7.5" width="12" height="14.5"/><rect class="c" x="6" y="2.5" width="12" height="5"/><circle class="c" cx="12" cy="14.5" r="3.2"/>',
  // Les soldes qui mentent : un vêtement et son étiquette.
  recette6: '<path class="p" d="M8 3q4 3 8 0l5.5 3.5-2.5 4-2-1V21H7V9.5l-2 1-2.5-4Z"/><path class="t" d="M16 12.5l2.5 1.5"/><rect class="c" x="16.5" y="13.5" width="5.5" height="7.5" rx=".8"/>',
  // Le lièvre et le chronomètre : un chronomètre.
  recette7: '<rect class="e" x="10.5" y="1.5" width="3" height="3.5" rx=".6"/><path class="t" d="M18.6 6.9l1.6-1.6"/><circle class="p" cx="12" cy="13.5" r="8.3"/><path class="t" d="M12 13.5 15.5 9"/><circle class="e" cx="12" cy="13.5" r="1.1"/>',
  // La droite qui passe par zéro : deux axes et quatre points.
  recette8: '<path class="t" d="M3.5 2v18.5H22"/><circle class="p" cx="7.5" cy="16.5" r="1.9"/><circle class="p" cx="11.5" cy="12.5" r="1.9"/><circle class="p" cx="15.5" cy="8.5" r="1.9"/><circle class="p" cx="19.5" cy="4.5" r="1.9"/>',
  // ---- les briques ----
  // Les tablettes de chocolat : une tablette de douze carrés.
  briques1: '<rect class="p" x="3" y="5.25" width="18" height="13.5" rx="1"/><path class="t" d="M7.5 5.25v13.5M12 5.25v13.5M16.5 5.25v13.5M3 9.75h18M3 14.25h18"/>',
  // Les nombres têtus : une seule longue barre de sept carrés.
  briques2: '<rect class="p" x="1.5" y="9.5" width="21" height="5" rx=".8"/><path class="t" d="M4.5 9.5v5M7.5 9.5v5M10.5 9.5v5M13.5 9.5v5M16.5 9.5v5M19.5 9.5v5"/>',
  // La passoire : une passoire et ses trous.
  briques3: '<path class="p" d="M2.5 8.5h19a9.5 9.5 0 0 1-19 0Z"/><path class="t" d="M1 8.5h22M9 20.5h6"/><circle class="e" cx="8" cy="11.5" r=".9"/><circle class="e" cx="12" cy="11.5" r=".9"/><circle class="e" cx="16" cy="11.5" r=".9"/><circle class="e" cx="10" cy="14.5" r=".9"/><circle class="e" cx="14" cy="14.5" r=".9"/>',
  // Coup d'œil : un œil.
  briques4: '<path class="c" d="M1.5 12q10.5-11 21 0-10.5 11-21 0Z"/><circle class="p" cx="12" cy="12" r="4.3"/><circle class="e" cx="12" cy="12" r="1.8"/>',
  // Casser jusqu'au bout : un bloc fendu sous un marteau.
  briques5: '<rect class="p" x="3" y="15.5" width="18" height="6.5" rx="1"/><path class="t" d="M12 15.5l-1.5 2.2 2.5 1.6-1 2.7M11.5 8 18 1.5"/><path class="e" d="M8.6 5.3 14.2 10.9 11.4 13.7 5.8 8.1Z"/>',
  // Le plus grand carreau : un sol carrelé, trois rangées de quatre, un carreau posé.
  briques6: '<rect class="c" x="2" y="4.5" width="20" height="15"/><rect class="p" x="2" y="4.5" width="5" height="5"/><path class="t" d="M7 4.5v15M12 4.5v15M17 4.5v15M2 9.5h20M2 14.5h20"/>',
  // Les deux phares : deux phares côte à côte, l'un allumé.
  briques7: '<path class="p" d="M3 21.5 4.3 10h3.4L9 21.5Z"/><rect class="c" x="4" y="6" width="4" height="4"/><path class="p" d="M14 21.5 15.3 10h3.4L20 21.5Z"/><rect class="c" x="15" y="6" width="4" height="4"/><path class="t" d="M4 6l2-2.5 2 2.5M15 6l2-2.5 2 2.5M10 5.5l2-1M10 8h2.2M10 10.5l2 1"/>',
  // Jamais deux sans trois : des jetons rangés par deux, et un jeton tout seul.
  briques8: '<circle class="p" cx="4" cy="7.5" r="2.5"/><circle class="p" cx="4" cy="16.5" r="2.5"/><circle class="p" cx="10.5" cy="7.5" r="2.5"/><circle class="p" cx="10.5" cy="16.5" r="2.5"/><circle class="p" cx="17" cy="7.5" r="2.5"/><circle class="p" cx="17" cy="16.5" r="2.5"/><circle class="e" cx="21.5" cy="12" r="1.9"/>',
  // Une horloge : 3 h 20.
  briques9: '<circle class="c" cx="12" cy="12" r="10"/><path class="t" d="M12 12V5M12 12l5.5 3"/><circle class="p" cx="12" cy="12" r="1.8"/>',
  // ---- géants et minuscules ----
  // L'échiquier du roi : un coin d'échiquier, et des grains qui doublent de case en case.
  geants1: '<rect class="c" x="3" y="3" width="18" height="18"/><path class="p" d="M3 3h6v6H3ZM15 3h6v6h-6ZM9 9h6v6H9ZM3 15h6v6H3ZM15 15h6v6h-6Z"/><circle class="e" cx="12" cy="6" r="1"/><circle class="e" cx="4.8" cy="12" r="1"/><circle class="e" cx="7.2" cy="12" r="1"/><circle class="e" cx="16.8" cy="10.8" r=".9"/><circle class="e" cx="19.2" cy="10.8" r=".9"/><circle class="e" cx="16.8" cy="13.2" r=".9"/><circle class="e" cx="19.2" cy="13.2" r=".9"/>',
  // Le petit chiffre en l'air : une grande case, et une petite case perchée à son coin.
  geants2: '<rect class="p" x="2.5" y="8" width="12.5" height="13.5" rx="1.5"/><rect class="c" x="16" y="2" width="6" height="6.5" rx="1"/>',
  // Compter les zéros : un bâton, puis des ronds en file.
  geants3: '<path class="t" d="M3 6.5v11"/><ellipse class="p" cx="8.5" cy="12" rx="2.3" ry="4.6"/><ellipse class="c" cx="14.3" cy="12" rx="2.3" ry="4.6"/><ellipse class="c" cx="20.1" cy="12" rx="2.3" ry="4.6"/>',
  // Le voyage du zoom : des cadres les uns dans les autres.
  geants4: '<rect class="c" x="2" y="2" width="20" height="20" rx="1"/><path class="t" d="M2 2l5.5 5.5M22 2l-5.5 5.5M2 22l5.5-5.5M22 22l-5.5-5.5"/><rect class="p" x="7.5" y="7.5" width="9" height="9"/><rect class="e" x="10.7" y="10.7" width="2.6" height="2.6"/>',
  // Les minuscules : un microscope.
  geants5: '<path class="t" d="M4.5 21.5h15M15 9q4.5 5 1 12.5M5.5 17h8"/><path class="p" d="M11.5 2l4.5 2.2-4.3 8.8-4.5-2.2Z"/><circle class="e" cx="8.6" cy="14" r="1.3"/>',
  // Empiler les exposants : des caisses empilées, de plus en plus petites.
  geants6: '<rect class="p" x="3.5" y="14" width="17" height="7.5" rx="1"/><rect class="c" x="7" y="8" width="10" height="6" rx="1"/><rect class="p" x="9.5" y="3" width="5" height="5" rx="1"/>',
  // Le nombre en valise : une valise.
  geants7: '<path class="t" d="M8.5 7.5V4.5h7v3"/><rect class="p" x="2.5" y="7.5" width="19" height="13.5" rx="2"/><path class="t" d="M7.5 7.5v13.5M16.5 7.5v13.5"/>',
  // À la louche : une louche.
  geants8: '<path class="p" d="M2.5 13h11a5.5 5.5 0 0 1-11 0Z"/><path class="t" d="M13.5 13 19.8 3.5q1.4-1.8 2.7-.3"/>',
  // Du nano au giga (14 décembre 2026) : une boîte de Petri, une bactérie en bâtonnet et un petit virus hérissé.
  geants9: '<circle class="c" cx="12" cy="12" r="10"/><circle class="t" cx="12" cy="12" r="8"/><rect class="p" x="4.5" y="7.8" width="10.5" height="4.6" rx="2.3"/><circle class="e" cx="15.6" cy="15.8" r="1.8"/><path class="t" d="M15.6 12.6v1.2M15.6 17.8V19M12.4 15.8h1.2M17.6 15.8h1.2"/>',
  // Trois cases de chiffres : deux comptent, la troisième non. (14 décembre 2026)
  geants10: '<rect class="p" x="1.5" y="7" width="6" height="9" rx="1"/><rect class="p" x="9" y="7" width="6" height="9" rx="1"/><rect class="c" x="16.5" y="7" width="6" height="9" rx="1"/><path class="t" d="M1.5 20h21"/>',
  // Quatre blocs de chiffres, le premier en couleur.
  geants11: '<rect class="p" x="1" y="8" width="4.5" height="8" rx="1"/><rect class="c" x="7" y="8" width="4.5" height="8" rx="1"/><rect class="c" x="13" y="8" width="4.5" height="8" rx="1"/><rect class="c" x="19" y="8" width="4" height="8" rx="1"/>',
  // ---- le côté du carré ----
  // La corde à treize nœuds : une corde tendue en triangle, ses nœuds.
  racine1: '<path class="t" d="M4 19h16L4 7Z"/><circle class="e" cx="4" cy="19" r="1.3"/><circle class="e" cx="8" cy="19" r="1.3"/><circle class="e" cx="12" cy="19" r="1.3"/><circle class="e" cx="16" cy="19" r="1.3"/><circle class="e" cx="20" cy="19" r="1.3"/><circle class="e" cx="4" cy="15" r="1.3"/><circle class="e" cx="4" cy="11" r="1.3"/><circle class="e" cx="4" cy="7" r="1.3"/><circle class="e" cx="7.2" cy="9.4" r="1.3"/><circle class="e" cx="10.4" cy="11.8" r="1.3"/><circle class="e" cx="13.6" cy="14.2" r="1.3"/><circle class="e" cx="16.8" cy="16.6" r="1.3"/>',
  // Le chemin à l'envers : un carré de carreaux, et une flèche qui revient.
  racine2: '<rect class="p" x="2.5" y="8.5" width="13.5" height="13.5"/><path class="t" d="M7 8.5v13.5M11.5 8.5v13.5M2.5 13h13.5M2.5 17.5h13.5M21.5 13.5q.5-9.5-9-10M15 1.5 12.5 3.5 15 5.8"/>',
  // Le carré penché : une planche à clous, et un élastique tendu en carré penché.
  racine3: '<path class="p" d="M12 4l8 8-8 8-8-8Z"/><circle class="e" cx="4" cy="4" r="1.3"/><circle class="e" cx="12" cy="4" r="1.3"/><circle class="e" cx="20" cy="4" r="1.3"/><circle class="e" cx="4" cy="12" r="1.3"/><circle class="e" cx="12" cy="12" r="1.3"/><circle class="e" cx="20" cy="12" r="1.3"/><circle class="e" cx="4" cy="20" r="1.3"/><circle class="e" cx="12" cy="20" r="1.3"/><circle class="e" cx="20" cy="20" r="1.3"/>',
  // Entre 1,4 et 1,5 : un étau qui se resserre sur une bille.
  racine4: '<rect class="p" x="2" y="5.5" width="6.5" height="13" rx="1"/><rect class="p" x="15.5" y="5.5" width="6.5" height="13" rx="1"/><circle class="e" cx="12" cy="12" r="2.2"/><path class="t" d="M4 21.5h16"/>',
  // Le nombre qui ne finit pas : un rouleau de papier qui se déroule.
  racine5: '<path class="c" d="M7.5 13H23v6.5H7.5Z"/><path class="t" d="M11.5 15v2.5M14.5 15v2.5M17.5 15v2.5M20.5 15v2.5"/><circle class="p" cx="7.5" cy="8" r="5.5"/><circle class="c" cx="7.5" cy="8" r="1.7"/>',
  // Sortir du carré : un carré, et une flèche qui en sort.
  racine6: '<rect class="p" x="2.5" y="7.5" width="14" height="14" rx="1"/><path class="t" d="M11 13 21 3M15.5 3H21v5.5"/>',
  // Le piège de l'addition : deux carrés posés côte à côte, un petit et un grand.
  racine7: '<rect class="p" x="2" y="11.6" width="8.1" height="8.1"/><rect class="c" x="11.2" y="8.9" width="10.8" height="10.8"/><path class="t" d="M1 21.5h22"/>',
  // L'escargot : un escargot et sa coquille enroulée.
  racine8: '<path class="t" d="M2.5 20.5H19q3 0 3-3.5M22 17l1-3M20.5 16.5 20 13.5"/><circle class="p" cx="10.5" cy="12" r="7.5"/><path class="t" d="M10.5 12q1.8-1.6 3.2.2 1.2 2.4-1.2 3.8-3.6 1.4-5.4-2-1-4.6 3.2-6.2"/>',
  // ---- les étapes de la seconde (8 décembre 2026), jouées à l'atelier des réels ----
  // Entre deux crochets : un thermomètre, et un crochet qui serre la plage permise.
  zero8: '<rect class="c" x="6.5" y="2" width="6" height="15" rx="3"/><rect class="p" x="8.3" y="8" width="2.4" height="9"/><circle class="p" cx="9.5" cy="18.5" r="3.5"/><path class="t" d="M16 5h3.5v9H16"/>',
  // La distance, sans le signe : une ficelle tenue au milieu de la droite, rabattue des deux côtés.
  zero9: '<path class="t" d="M1.5 17h21M12 15v4"/><path class="t" d="M12 17Q7.5 8 3 17M12 17q4.5-9 9 0"/><circle class="p" cx="3" cy="17" r="2"/><circle class="p" cx="21" cy="17" r="2"/><circle class="e" cx="12" cy="17" r="1.5"/>',
  // Un tiers n'a pas de virgule : une horloge, un tiers d'heure colorié.
  racine9: '<circle class="c" cx="12" cy="12" r="9.5"/><path class="p" d="M12 12V2.5A9.5 9.5 0 0 1 20.23 16.75Z"/><circle class="e" cx="12" cy="12" r="1.2"/>',
  // Le chemin du retour : une étiquette de prix, et sa ficelle.
  recette9: '<path class="p" d="M2.5 13.5 12.5 3.5H20.5V11.5L10.5 21.5Z"/><circle class="c" cx="16.5" cy="7.5" r="1.8"/><path class="t" d="M16.5 7.5Q19.5 2 22.5 2.5"/>',
};
