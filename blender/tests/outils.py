"""Ce qui sert à tous les essais des figures : lancer un script comme le ferait Blender,
mais avec le faux bpy de faux_bpy.py."""
import contextlib
import io
import os
import runpy
import sys

from tests import faux_bpy

DOSSIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def scripts():
    """Les figures, dans l'ordre : tous les fichiers dont le nom commence par deux chiffres."""
    return sorted(f for f in os.listdir(DOSSIER)
                  if f[:2].isdigit() and f.endswith(".py"))


def lancer(script, arguments=(), sortie=None, en_fenetre=False, bavard=False):
    """Fait tourner une figure. Rend (bpy, variables du script). Ce que la figure écrit à
    l'écran est avalé, sauf si bavard est vrai."""
    bpy = faux_bpy.installer(en_fenetre)
    ancien = sys.argv
    sys.argv = ["blender", "--background", "--python", script, "--", *arguments]
    if sortie:
        sys.argv += ["--sortie", sortie]
    ecran = sys.stdout if bavard else io.StringIO()
    try:
        with contextlib.redirect_stdout(ecran):
            variables = runpy.run_path(os.path.join(DOSSIER, script), run_name="__main__")
    finally:
        sys.argv = ancien
        if sys.path and sys.path[0] == DOSSIER:
            sys.path.pop(0)
    return bpy, variables
