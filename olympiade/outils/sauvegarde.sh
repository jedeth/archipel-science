#!/bin/sh
# outils/sauvegarde.sh — copie data/ dans sauvegardes/<date>/ et garde 30 jours.
# À lancer depuis n'importe où, par exemple chaque nuit via cron :
#   0 3 * * * /opt/algebre/outils/sauvegarde.sh
set -eu
cd "$(dirname "$0")/.."
jour=$(date +%Y-%m-%d)
mkdir -p "sauvegardes/$jour"
cp -r data/. "sauvegardes/$jour/"
find sauvegardes -mindepth 1 -maxdepth 1 -type d -mtime +30 -exec rm -rf {} +
echo "Sauvegarde faite dans sauvegardes/$jour"
