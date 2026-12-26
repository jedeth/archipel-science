"""
LE CONTRÔLE DES MODÈLES À TOURNER (TRANCHE-FIGURES-3D.md § 6)
=============================================================
Relit chaque modèle .glb de la file avec Three.js 0.187, dans Chrome (la page controle/index.html,
servie par un petit serveur local depuis le dossier blender/), et en prend une capture.

    py -3.12 controle_glb.py              tous les modèles déjà fabriqués
    py -3.12 controle_glb.py 30-tresor3   un seul

Pour chaque figure : une capture pleine (rendus/<id>/<id>-glb.png), un aperçu pour la planche
(planche/apercus/<id>-glb.webp), et une ligne au journal rendus/file.log. Un modèle que Three.js
ne lit pas passe « a-revoir » dans figures.json. Il faut le réseau (Three.js vient de jsdelivr).
"""
import glob
import http.server
import json
import os
import socketserver
import sys
import threading

from PIL import Image
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import fabriquer  # noqa: E402

PORT = 8765


class Silencieux(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ICI, **kwargs)

    def log_message(self, *args):
        pass


def main():
    demandes = sys.argv[1:]
    file = fabriquer.lire_json(fabriquer.FILE, None)
    a_controler = [f for f in file["figures"] if "glb" in f["sorties"] and (not demandes or f["id"] in demandes)]
    serveur = socketserver.TCPServer(("127.0.0.1", PORT), Silencieux)
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    bilan = {}
    try:
        with sync_playwright() as p:
            try:
                nav = p.chromium.launch(channel="chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            except Exception:
                nav = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            page = nav.new_page(viewport={"width": 960, "height": 600})
            for fig in a_controler:
                modeles = glob.glob(os.path.join(fabriquer.RENDUS, fig["id"], "*.glb"))
                if not modeles:
                    print(f"{fig['id']} : pas encore de modèle")
                    continue
                relatif = os.path.relpath(modeles[0], ICI).replace("\\", "/")
                page.goto(f"http://127.0.0.1:{PORT}/controle/index.html?essai&glb=../{relatif}")
                page.wait_for_function("window.controle && window.controle.pret", timeout=60000)
                page.wait_for_timeout(1500)
                resultat = page.evaluate("window.controle")
                capture = os.path.join(fabriquer.RENDUS, fig["id"], fig["id"] + "-glb.png")
                page.screenshot(path=capture)
                if "erreur" in resultat:
                    bilan[fig["id"]] = ("a-revoir", "modèle .glb illisible par Three.js : " + resultat["erreur"][:120])
                else:
                    apercu = Image.open(capture).convert("RGB").resize((480, 300), Image.LANCZOS)
                    apercu.save(os.path.join(fabriquer.APERCUS, fig["id"] + "-glb.webp"), "WEBP", quality=70, method=6)
                    bilan[fig["id"]] = ("lu", f"{resultat['maillages']} objets, {int(resultat['triangles'])} triangles, "
                                              f"{resultat['textures']} texture(s)")
                fabriquer.noter(f"{fig['id']:14s} glb {bilan[fig['id']][0]} — {bilan[fig['id']][1]}")
            nav.close()
    finally:
        serveur.shutdown()
    # Un modèle illisible passe « a-revoir » (la file relue juste avant d'écrire).
    if any(etat == "a-revoir" for etat, _ in bilan.values()):
        file = fabriquer.lire_json(fabriquer.FILE, None)
        for fig in file["figures"]:
            if bilan.get(fig["id"], ("",))[0] == "a-revoir":
                fig["etat"], fig["note"] = "a-revoir", bilan[fig["id"]][1]
        fabriquer.ecrire_la_file(file)
    print(json.dumps(bilan, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
