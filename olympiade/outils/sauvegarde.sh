#!/bin/sh
# outils/sauvegarde.sh — copie les données dans sauvegardes/<date>/ et garde 30 jours.
# À lancer depuis n'importe où, par exemple chaque nuit via cron :
#   0 3 * * * DATA=/opt/algebre/data SAUVEGARDES=/root/sauvegardes-olympiade /chemin/vers/olympiade/outils/sauvegarde.sh
#
# OÙ SONT LES DONNÉES ? Par défaut dans data/, à côté de ce dossier outils/. Depuis la
# réunion des dépôts (chantier 4), elles peuvent vivre ailleurs : c'est le dossier que
# donne OLYMPIADE_DATA dans .env. On le donne alors ici par la variable DATA, comme
# pour outils/compte.js. La variable SAUVEGARDES, elle, choisit où ranger les copies.
# Un chemin relatif se lit depuis le dossier où l'on se trouve quand on lance le script.
#
# TROIS GARDES, parce qu'une sauvegarde qui se trompe en silence est pire que pas de
# sauvegarde du tout :
#  1. le script REFUSE de copier un dossier sans comptes.json. Sans cela, lancé depuis
#     un dossier tout neuf, il dirait « Sauvegarde faite » en ayant copié du vide ;
#  2. il REFUSE de ranger les copies à l'intérieur des données : chaque copie
#     contiendrait la précédente, et cp s'arrêterait au milieu ;
#  3. le ménage ne retire que des dossiers AU NOM DE DATE (2026-12-04). Si les copies
#     sont rangées dans un dossier qui sert aussi à autre chose, cet autre chose reste.
#
# Les essais sont dans test/sauvegarde.test.js : ils lancent ce script sur des
# dossiers jetables.
set -eu

# absolu <chemin> — écrit le chemin complet d'un chemin donné, sans rien créer.
# Un chemin qui commence par / est déjà complet ; sinon il part du dossier courant.
absolu() {
  case "$1" in
    /*) printf '%s\n' "$1" ;;
    *) printf '%s\n' "$PWD/$1" ;;
  esac
}

# Le dossier de l'appli : celui qui contient outils/. « $0 » est le chemin de ce script.
appli=$(cd "$(dirname "$0")/.." && pwd)
source=$(absolu "${DATA:-$appli/data}")
copies=$(absolu "${SAUVEGARDES:-$appli/sauvegardes}")

# Garde 1 : des données, vraiment ?
if [ ! -f "$source/comptes.json" ]; then
  echo "Rien à sauvegarder : pas de comptes.json dans « $source ». Donner le dossier des données par DATA=<dossier>." >&2
  exit 1
fi

# Garde 2 : les copies hors des données. On compare les chemins « réels » (pwd -P
# suit les liens), pour qu'un lien ne cache pas le même dossier sous un autre nom.
source=$(cd "$source" && pwd -P)
if [ -d "$copies" ]; then
  copies=$(cd "$copies" && pwd -P)
fi
case "$copies/" in
  "$source"/*)
    echo "Refusé : le dossier des copies « $copies » est à l'intérieur des données « $source ». Choisir un autre dossier par SAUVEGARDES=<dossier>." >&2
    exit 1
    ;;
esac

jour=$(date +%Y-%m-%d)
mkdir -p "$copies/$jour"
cp -r "$source/." "$copies/$jour/"

# Garde 3 : le ménage. Chaque « [0-9] » veut dire « un chiffre » : le motif ne
# reconnaît que les noms de la forme 2026-12-04, ceux que ce script crée.
find "$copies" -mindepth 1 -maxdepth 1 -type d \
  -name '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' -mtime +30 -exec rm -rf {} +
echo "Sauvegarde de « $source » faite dans $copies/$jour"
