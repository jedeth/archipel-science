"""
LES MOLÉCULES DU CHIMIODEX
==========================
NE PAS MODIFIER À LA MAIN : ce fichier est écrit par fabriquer_molecules.py à partir de
chimiodex/donnees/molecules.yaml, le fichier que lit le jeu.

Pour chaque molécule :
  nom      : le nom de la carte ;
  formule  : la formule, telle qu'elle est affichée ;
  atomes   : une liste de (symbole, x, y, z), les distances en ångströms (1 Å = 0,1 nanomètre).
             Repère du jeu : x vers la droite, y vers le haut, z vers l'œil ;
  liaisons : une liste de (numéro du premier atome, numéro du second, ordre).
             L'ordre vaut 1 pour une liaison simple, 2 pour une double, 3 pour une triple.
"""

MOLECULES = {
    'c2h6': {
        'nom': 'ÉTHANE',
        'formule': 'C₂H₆',
        'atomes': [
            ('C', 0.0, 0.0, -0.77),
            ('C', 0.0, 0.0, 0.77),
            ('H', 1.02, 0.0, -1.16),
            ('H', -0.51, 0.88, -1.16),
            ('H', -0.51, -0.88, -1.16),
            ('H', -1.02, 0.0, 1.16),
            ('H', 0.51, 0.88, 1.16),
            ('H', 0.51, -0.88, 1.16),
        ],
        'liaisons': [(0, 1, 1), (0, 2, 1), (0, 3, 1), (0, 4, 1), (1, 5, 1), (1, 6, 1), (1, 7, 1)],
    },
    'ch3oh': {
        'nom': 'MÉTHANOL',
        'formule': 'CH₃OH',
        'atomes': [
            ('C', -0.05, 0.66, 0.0),
            ('O', -0.05, -0.76, 0.0),
            ('H', -1.09, 1.02, 0.0),
            ('H', 0.47, 1.03, 0.89),
            ('H', 0.47, 1.03, -0.89),
            ('H', 0.86, -1.07, 0.0),
        ],
        'liaisons': [(0, 1, 1), (0, 2, 1), (0, 3, 1), (0, 4, 1), (1, 5, 1)],
    },
    'ch4': {
        'nom': 'MÉTHANE',
        'formule': 'CH₄',
        'atomes': [
            ('C', 0.0, 0.0, 0.0),
            ('H', 0.63, 0.63, 0.63),
            ('H', -0.63, -0.63, 0.63),
            ('H', -0.63, 0.63, -0.63),
            ('H', 0.63, -0.63, -0.63),
        ],
        'liaisons': [(0, 1, 1), (0, 2, 1), (0, 3, 1), (0, 4, 1)],
    },
    'co2': {
        'nom': 'DIOXYDE DE CARBONE',
        'formule': 'CO₂',
        'atomes': [
            ('C', 0.0, 0.0, 0.0),
            ('O', 1.16, 0.0, 0.0),
            ('O', -1.16, 0.0, 0.0),
        ],
        'liaisons': [(0, 1, 2), (0, 2, 2)],
    },
    'h2': {
        'nom': 'DIHYDROGÈNE',
        'formule': 'H₂',
        'atomes': [
            ('H', 0.0, 0.0, -0.37),
            ('H', 0.0, 0.0, 0.37),
        ],
        'liaisons': [(0, 1, 1)],
    },
    'h2o': {
        'nom': 'EAU',
        'formule': 'H₂O',
        'atomes': [
            ('O', 0.0, 0.12, 0.0),
            ('H', 0.757, -0.47, 0.0),
            ('H', -0.757, -0.47, 0.0),
        ],
        'liaisons': [(0, 1, 1), (0, 2, 1)],
    },
    'n2': {
        'nom': 'DIAZOTE',
        'formule': 'N₂',
        'atomes': [
            ('N', 0.0, 0.0, -0.55),
            ('N', 0.0, 0.0, 0.55),
        ],
        'liaisons': [(0, 1, 3)],
    },
    'nh3': {
        'nom': 'AMMONIAC',
        'formule': 'NH₃',
        'atomes': [
            ('N', 0.0, 0.2, 0.0),
            ('H', 0.94, -0.2, 0.0),
            ('H', -0.47, -0.2, 0.81),
            ('H', -0.47, -0.2, -0.81),
        ],
        'liaisons': [(0, 1, 1), (0, 2, 1), (0, 3, 1)],
    },
    'o2': {
        'nom': 'DIOXYGÈNE',
        'formule': 'O₂',
        'atomes': [
            ('O', 0.0, 0.0, -0.6),
            ('O', 0.0, 0.0, 0.6),
        ],
        'liaisons': [(0, 1, 2)],
    },
}
