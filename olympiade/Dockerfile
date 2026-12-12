# Dockerfile — l'image de l'appli de la famille. Pas d'outil de compilation :
# bcryptjs est en JavaScript pur, le client n'a pas de bundler.
#
# DEPUIS LA RÉUNION DES DEUX DÉPÔTS (chantier 4), cette image se fabrique à partir
# de la RACINE du dépôt, pas à partir de ce dossier : le serveur lit aussi le
# dossier commun/, qui est à côté de olympiade/. docker-compose.yml le dit à Docker
# (context: ..), et les chemins des COPY ci-dessous partent donc de la racine.
#
# L'image REPRODUIT LA DISPOSITION DU DÉPÔT :
#     /app/olympiade/   ce dossier
#     /app/commun/      le dossier commun
# Ainsi « ../../commun/journal.js », écrit dans outils/journal-du-jeu.js, désigne le
# même fichier sur le PC, dans les tests et dans le conteneur.
FROM node:20-alpine
WORKDIR /app/olympiade
COPY olympiade/package*.json ./
RUN npm install --omit=dev
COPY olympiade/serveur.js ./
COPY olympiade/client/ ./client/
COPY olympiade/prive/ ./prive/
COPY olympiade/outils/ ./outils/
COPY commun/ /app/commun/
RUN mkdir -p data/progression
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/connexion || exit 1
CMD ["node", "serveur.js"]
