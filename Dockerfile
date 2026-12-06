# syntax=docker/dockerfile:1

# ---- 1-bosqich: build (TypeScript -> dist/) ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY scripts ./scripts
COPY src ./src
RUN npm run build && npm prune --omit=dev

# ---- 2-bosqich: runtime (faqat dist + production paketlar) ----
FROM node:20-alpine
ENV NODE_ENV=production \
    PORT=3005
WORKDIR /app

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
# Git'dagi mavjud rasmlar. Serverda bo'sh named volume birinchi marta ulanganda
# Docker shu kontentni volume'ga nusxalaydi; keyingi yuklanganlar volume'da saqlanadi.
COPY --chown=node:node uploads ./uploads

# Root emas: konteyner buzilsa ham hujumchi root huquqiga ega bo'lmaydi
USER node
EXPOSE 3005

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3005/health || exit 1

CMD ["node", "dist/server.js"]
