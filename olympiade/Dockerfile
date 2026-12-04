# Dockerfile — l'image de l'exerciseur. Pas d'outil de compilation : bcryptjs
# est en JavaScript pur, le client n'a pas de bundler.
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY serveur.js ./
COPY client/ ./client/
COPY prive/ ./prive/
COPY outils/ ./outils/
RUN mkdir -p data/progression
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/connexion || exit 1
CMD ["node", "serveur.js"]
