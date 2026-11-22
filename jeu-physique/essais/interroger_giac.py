# -*- coding: utf-8 -*-
# =============================================================================
# INTERROGER GIAC : CE QU'IL RÉPOND AUX COMMANDES DES LIGNES DE LA VAGUE ET DU FEU
# =============================================================================
# Avant d'écrire un épisode, il faut savoir ce que Giac répond VRAIMENT à chaque commande :
# accepte-t-il cette unité ? sous quelle forme rend-il le résultat ? Ce script le lui
# demande, et imprime ses réponses.
#
# On ouvre l'application dans un vrai navigateur (Chrome, piloté par Playwright), on charge
# le Giac DU PROJET (le même fichier que sur le téléphone), et on lui envoie les commandes
# une par une. Ce script n'ajoute rien à l'application.
#
# MODE D'EMPLOI, depuis ce dossier :   python interroger_giac.py
# Il lance lui-même le serveur de développement (celui de « npm run dev »), puis l'arrête.
# Si « npm run dev » tourne déjà dans une autre fenêtre, arrêtez-le d'abord : le port est pris.
#
# CE QUE CES ESSAIS ONT APPRIS (22 novembre 2026, giac 1.9.0) :
#   - Giac connaît _Hz, _Pa et _nm ; il refuse « _μm » écrit avec la lettre grecque ;
#   - la lettre « i » est pour lui le nombre imaginaire : ne jamais l'employer comme nom
#     d'une grandeur (le pas des franges de l'épisode V6 n'est jamais envoyé sous ce nom) ;
#   - le rapport de deux longueurs garde une unité bizarre, « m*m^-1.0 » ; avec « mksa(…) »,
#     il ne reste que le nombre ;
#   - quand les unités ne sont pas celles demandées, « convert » rend un message qui
#     commence par « GIAC_ERROR » : les épisodes s'en servent pour dire « Giac refuse ».
# =============================================================================

from playwright.sync_api import sync_playwright
from commun import ADRESSE_DE_DEVELOPPEMENT, lancer_le_serveur_de_developpement, arreter_le_serveur, ouvrir_le_navigateur

# Chaque ligne : (à quoi sert la commande, la commande telle que Giac la reçoit).
COMMANDES = [
    # ---- V1, deux masses : remplacer k dans la formule de la période
    ("V1 période, même côté", "convert(2*pi*sqrt((100_g)/(4_(N/m))),_s)"),
    ("V1 période, sens opposés", "convert(2*pi*sqrt((100_g)/((4_(N/m))+2*(0.5_(N/m)))),_s)"),
    ("V1 remplacer k par k+2*kp : égalité littérale", "simplify(subst(2*pi*sqrt(m/k),k=k+2*kp)-2*pi*sqrt(m/(k+2*kp)))"),
    ("V1 écart des fréquences en Hz", "convert(1/(2*pi*sqrt((100_g)/(5_(N/m))))-1/(2*pi*sqrt((100_g)/(4_(N/m)))),_Hz)"),
    # ---- V2, la file de ressorts : la formule trouvée par les unités
    ("V2 célérité a*sqrt(k/m) en cm/s", "convert((2_cm)*sqrt((4_(N/m))/(100_g)),_(cm/s))"),
    ("V2 mauvaise combinaison a*sqrt(m/k) en cm/s", "convert((2_cm)*sqrt((100_g)/(4_(N/m))),_(cm/s))"),
    ("V2 ce que vaut a*sqrt(m/k)", "mksa((2_cm)*sqrt((100_g)/(4_(N/m))))"),
    ("V2 ce que vaut a*k/m", "mksa((2_cm)*(4_(N/m))/(100_g))"),
    ("V2 ce que vaut sqrt(k/m)", "mksa(sqrt((4_(N/m))/(100_g)))"),
    ("V2 défi : durée pour 60 cm", "convert((60_cm)/((2_cm)*sqrt((4_(N/m))/(100_g))),_s)"),
    # ---- V3, la corde
    ("V3 célérité sqrt(F/mu) en m/s", "convert(sqrt((10_N)/(1_(g/m))),_(m/s))"),
    ("V3 ce que vaut F/mu", "mksa((10_N)/(1_(g/m)))"),
    ("V3 ce que vaut F*mu", "mksa((10_N)*(1_(g/m)))"),
    ("V3 longueur de la vague fois cadence", "convert(((2*(1_m))/3)*(150_Hz),_(m/s))"),
    ("V3 défi : le poids pour 150 Hz", "convert((1_(g/m))*(2*(1_m)*(150_Hz))^2,_N)"),
    # ---- V4, le son
    ("V4 Newton : sqrt(P/rho) en m/s", "convert(sqrt((101325_Pa)/(1.293_(kg/m^3))),_(m/s))"),
    ("V4 ce que vaut P*rho", "mksa((101325_Pa)*(1.293_(kg/m^3)))"),
    ("V4 Laplace à 0 degré", "convert(sqrt(1.4*(101325_Pa)/(1.293_(kg/m^3))),_(m/s))"),
    ("V4 la mesure de 1822", "convert((18.612_km)/(54.6_s),_(m/s))"),
    ("V4 Laplace à 15,9 degrés", "convert(sqrt(1.4*(101325_Pa)/(1.222_(kg/m^3))),_(m/s))"),
    ("V4 défi : la foudre", "convert((340_(m/s))*(3_s),_km)"),
    # ---- V5, deux ondes au même endroit
    ("V5 longueur d'onde à 440 Hz", "convert((340_(m/s))/(440_Hz),_m)"),
    ("V5 rapport de deux longueurs, tel quel", "(0.385_m)/(0.7727_m)"),
    ("V5 rapport de deux longueurs, avec mksa", "mksa((0.385_m)/(0.7727_m))"),
    ("V5 rapport nul, avec mksa", "mksa((0_m)/(0.773_m))"),
    ("V5 battements : différence de deux fréquences", "convert((444_Hz)-(440_Hz),_Hz)"),
    # ---- V6, la lumière fait des franges
    ("V6 longueur d'onde en nanomètres", "convert((0.2_mm)*(6.5_mm)/(2_m),_nm)"),
    ("V6 pas des franges prévu pour le vert", "convert((530_nm)*(2_m)/(0.2_mm),_mm)"),
    ("V6 micromètres, avec la lettre grecque", "convert((0.2_mm)*(6.5_mm)/(2_m),_μm)"),
    ("V6 le piège : isoler avec la lettre i", "solve(i=lambda*D/a,lambda)"),
    ("V6 le même, avec une autre lettre", "solve(x=l*D/a,l)"),
    # ---- F5, le poids qui chauffe l'eau (ligne du feu, au stade du scénario)
    ("F5 isoler h", "solve(m*g*h=c*M*dT,h)"),
    ("F5 hauteur pour 1 kg, 1 kg d'eau, 1 degré", "convert((4186_(J/(kg*K)))*(1_kg)*(1_K)/((1_kg)*(9.81_(N/kg))),_m)"),
    ("F5 échauffement de 6 kg d'eau", "convert((26_kg)*(9.81_(N/kg))*(1.6_m)*20/((4186_(J/(kg*K)))*(6_kg)),_K)"),
    ("F5 le pied-livre de Joule en unités d'aujourd'hui", "convert(772*(1_ft)*(1_lbf)/((1_lb)*(1_Rankine)),_(J/(kg*K)))"),
    # ---- F2, les billes de Bernoulli (ligne du feu, au stade du scénario)
    ("F2 un pascal fois un mètre cube, en joules", "convert((1_Pa)*(1_m^3),_J)"),
    ("F2 isoler v sous le carré", "solve(P=rho*v^2/3,v)"),
    ("F2 vitesse des billes de l'air", "convert(sqrt(3*(101325_Pa)/(1.293_(kg/m^3))),_(m/s))"),
]

serveur = lancer_le_serveur_de_developpement()
try:
    with sync_playwright() as p:
        navigateur = ouvrir_le_navigateur(p)
        page = navigateur.new_page()
        page.goto(ADRESSE_DE_DEVELOPPEMENT)
        # On charge le module Giac du projet, puis on attend qu'il soit prêt.
        # (Le texte entre triples guillemets est du JavaScript, exécuté DANS la page.)
        page.evaluate("""async () => {
            const giac = await import('/src/lib/giac.js');
            await giac.chargerGiac();
            window.__giac = giac;
        }""")
        for nom, commande in COMMANDES:
            reponse = page.evaluate("(c) => window.__giac.demanderAGiac(c)", commande)
            # %-50s : le nom, complété par des espaces jusqu'à 50 caractères, pour aligner les colonnes.
            print("%-50s %s\n    -> %s" % (nom, commande, reponse))
        navigateur.close()
finally:
    arreter_le_serveur(serveur)
