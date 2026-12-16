"""Fabrique l'icône d'Archipel-science : une île à cinq promontoires autour d'un mont, sur la mer."""
import math, sys

ENCRE = "#1f2430"; SABLE = "#f6d37a"; VERT = "#5bb04a"; VERT_SOMBRE = "#3f8f3a"
HAUTS_FONDS = "#7cc7ec"; MONT = "#9a6a3e"; MONT_OMBRE = "#6b4a2f"; NEIGE = "#fffdf6"; ETOILE = "#ffd24a"

# Les cinq promontoires : leur direction (degrés, depuis le haut, sens des aiguilles) et leur longueur.
PROMONTOIRES = [(-6, 1.00), (66, 0.86), (142, 1.06), (215, 0.92), (290, 0.97)]
CORPS, LONGUEUR, LARGEUR = 92, 118, math.radians(34)

def rayon(t, gonfle):
    """La distance du centre à la côte, dans la direction t (radians)."""
    bosse = 0.0
    for angle, longueur in PROMONTOIRES:
        phi = (t - math.radians(angle) + math.pi) % (2 * math.pi) - math.pi
        if abs(phi) < LARGEUR:
            bosse = max(bosse, LONGUEUR * longueur * math.cos(phi / LARGEUR * math.pi / 2) ** 1.35)
    cote = 2.6 * math.sin(11 * t + 1) + 1.8 * math.sin(23 * t + 2) + 1.1 * math.sin(37 * t + 0.4)
    return CORPS + bosse + cote + gonfle

def cote(cx, cy, e, gonfle=0.0, n=480):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        r = rayon(t, gonfle) * e
        pts.append(f"{cx + r * math.sin(t):.1f},{cy - r * math.cos(t):.1f}")
    return "M" + " L".join(pts) + " Z"

def dessin(cx, cy, e):
    pts = lambda *p: " ".join(f"{x:.1f},{y:.1f}" for x, y in p)
    s = [f'<path d="{cote(cx, cy, e, 30)}" fill="{HAUTS_FONDS}" opacity="0.30"/>', f'<path d="{cote(cx, cy, e, 16)}" fill="{HAUTS_FONDS}" opacity="0.55"/>',
         f'<path d="{cote(cx, cy, e)}" fill="{SABLE}" stroke="{ENCRE}" stroke-width="{12*e:.1f}" stroke-linejoin="round"/>',
         f'<path d="{cote(cx, cy, e, -17)}" fill="{VERT}"/>',
         f'<ellipse cx="{cx+8*e:.1f}" cy="{cy+40*e:.1f}" rx="{86*e:.1f}" ry="{24*e:.1f}" fill="{VERT_SOMBRE}"/>']
    sommet = (cx + 6 * e, cy - 92 * e)
    gauche, droite, pied = (cx - 76 * e, cy + 40 * e), (cx + 84 * e, cy + 40 * e), (cx + 22 * e, cy + 40 * e)
    s.append(f'<polygon points="{pts(gauche, sommet, droite)}" fill="{MONT}"/>')
    s.append(f'<polygon points="{pts(sommet, pied, droite)}" fill="{MONT_OMBRE}"/>')
    s.append(f'<polygon points="{pts((cx-30*e, cy-26*e), sommet, (cx+38*e, cy-28*e), (cx+18*e, cy-40*e), (cx+2*e, cy-24*e), (cx-14*e, cy-38*e))}" fill="{NEIGE}" stroke="{ENCRE}" stroke-width="{7*e:.1f}" stroke-linejoin="round"/>')
    s.append(f'<polygon points="{pts(gauche, sommet, droite)}" fill="none" stroke="{ENCRE}" stroke-width="{11*e:.1f}" stroke-linejoin="round"/>')
    return "".join(s)

def etoile(x, y, r):
    """Une petite étoile à quatre branches, qui brille au-dessus du mont."""
    p = []
    for i in range(8):
        a = math.pi / 4 * i
        d = r if i % 2 == 0 else r * 0.32
        p.append(f"{x + d * math.sin(a):.1f},{y - d * math.cos(a):.1f}")
    return f'<polygon points="{" ".join(p)}" fill="{ETOILE}" stroke="{ENCRE}" stroke-width="{r*0.16:.1f}" stroke-linejoin="round"/>'

def vagues(liste, e=1.0):
    return "".join(f'<path d="M{x-18*e:.1f} {y:.1f} q{9*e:.1f} {-9*e:.1f} {18*e:.1f} 0 t{18*e:.1f} 0" fill="none" stroke="#ffffff" stroke-width="{7*e:.1f}" stroke-linecap="round" opacity="0.85"/>' for x, y in liste)

DEGRADE = '<defs><linearGradient id="mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a9fdb"/><stop offset="0.45" stop-color="#2f8fd0"/><stop offset="1" stop-color="#1f6fae"/></linearGradient></defs>'

def icone(decoupable, avec_etoile):
    if decoupable:
        fond = '<rect width="512" height="512" fill="url(#mer)"/>'
        ile = dessin(256, 268, 0.70) + (etoile(352, 150, 26) if avec_etoile else "")
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{DEGRADE}{fond}{vagues([(100,118),(118,404),(404,392)], 0.8)}{ile}</svg>'
    fond = f'<rect x="8" y="8" width="496" height="496" rx="112" fill="url(#mer)" stroke="{ENCRE}" stroke-width="12"/>'
    ile = dessin(256, 268, 0.86) + (etoile(404, 104, 34) if avec_etoile else "")
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{DEGRADE}{fond}{vagues([(74,96),(66,432),(446,424)] + ([] if avec_etoile else [(446,104)]))}{ile}</svg>'

dossier = sys.argv[1]
for nom, dec, et in [("icone-a", False, False), ("icone-a-decoupable", True, False), ("icone-b", False, True), ("icone-b-decoupable", True, True)]:
    open(f"{dossier}/{nom}.svg", "w").write(icone(dec, et))
print("ok")
