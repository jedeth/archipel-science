# -*- coding: utf-8 -*-
"""
TIRER LES IMAGES DE L'ICÔNE
===========================
Route A, tranche H2 (20/12/2026) : l'icône sur l'écran d'accueil, quand on installe le jeu.

Le dessin de l'icône B est en SVG (icone-b.svg, icone-b-decoupable.svg, dans ce dossier). Un
téléphone ou un ordinateur qui installe le site veut des images en pixels (PNG), à des tailles
précises. Ce script les dessine dans Chromium, à partir des deux SVG, et les range dans
jeu-physique/public/icones/ : Vite les recopie dans dist/icones/, elles entrent dans la copie
hors ligne, et le manifeste (public/manifest.webmanifest) les nomme.

    icone-32.png               l'onglet du navigateur (icone-b.svg)
    icone-192.png              l'icône ordinaire, petite (icone-b.svg : cadre arrondi, coins transparents)
    icone-512.png              l'icône ordinaire, grande
    icone-decoupable-192.png   Android découpe l'icône à sa forme (cercle, carré arrondi) :
    icone-decoupable-512.png   la version sans cadre, le dessin resserré au centre (« maskable »)
    apple-touch-icon.png       180 px, sans transparence (icone-b-decoupable.svg)
    icone.svg                  la copie de icone-b.svg, pour l'onglet des navigateurs qui lisent le SVG

Les images sont gardées dans git : le build du jeu n'a pas besoin de Chromium. On ne relance ce
script que si le dessin change.

MODE D'EMPLOI, depuis ce dossier (outils/icone) :   py -3.12 tirer_les_png.py
(sur le serveur : python3 tirer_les_png.py). Il faut Playwright et son Chromium, comme pour les
essais du jeu (essais/).
"""
import base64
import pathlib
import shutil

from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent
SORTIE = ICI.parent.parent / "public" / "icones"

# (le SVG de départ, le nom de l'image, sa taille en pixels)
IMAGES = [
    ("icone-b.svg", "icone-32.png", 32),
    ("icone-b.svg", "icone-192.png", 192),
    ("icone-b.svg", "icone-512.png", 512),
    ("icone-b-decoupable.svg", "icone-decoupable-192.png", 192),
    ("icone-b-decoupable.svg", "icone-decoupable-512.png", 512),
    ("icone-b-decoupable.svg", "apple-touch-icon.png", 180),
]


def page_de(svg, taille):
    """Une page qui ne montre que le dessin, à la taille voulue, sur un fond transparent."""
    donnees = base64.b64encode(svg.encode("utf-8")).decode("ascii")
    return (
        "<!doctype html><html><head><style>html,body{margin:0;background:transparent}"
        f"img{{display:block;width:{taille}px;height:{taille}px}}</style></head>"
        f'<body><img src="data:image/svg+xml;base64,{donnees}"></body></html>'
    )


def main():
    SORTIE.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        for source, nom, taille in IMAGES:
            svg = (ICI / source).read_text(encoding="utf-8")
            page = navigateur.new_page(viewport={"width": taille, "height": taille}, device_scale_factor=1)
            page.set_content(page_de(svg, taille))
            page.wait_for_function("document.images[0].complete && document.images[0].naturalWidth > 0")
            page.screenshot(path=str(SORTIE / nom), omit_background=True, clip={"x": 0, "y": 0, "width": taille, "height": taille})
            page.close()
            print(f"  {nom} ({taille} px, depuis {source})")
        navigateur.close()
    shutil.copyfile(ICI / "icone-b.svg", SORTIE / "icone.svg")
    print("  icone.svg (copie de icone-b.svg)")
    print(f"Images rangées dans {SORTIE}")


if __name__ == "__main__":
    main()
