# Woody — furniture shop backend

[![CI/CD](https://github.com/khikmat64168-cyber/woody/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/khikmat64168-cyber/woody/actions/workflows/ci-cd.yml)

**Live:** https://woody-shop.eastasia.cloudapp.azure.com · Admin: `/admin`
· Frontend: [woody-react](https://github.com/khikmat64168-cyber/woody-react)

Node.js + TypeScript + Express REST API with an EJS admin panel, MongoDB (Mongoose),
session + JWT cookie auth and image uploads.

## Local development

```bash
npm install
npm run start:dev      # nodemon + ts-node, port from .env (3005)
```

`.env` keys: `PORT`, `MONGO_URL`, `SECRET_TOKEN`, `SESSION_SECRET` (required in production),
optional `CORS_ORIGIN` (comma-separated).

## Scripts

| Script | What it does |
|---|---|
| `npm run build` | `tsc` → `dist/` + copies EJS views and public assets |
| `npm start` | runs the compiled app (`node dist/server.js`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | `node:test` unit tests |

## Deployment

Docker on an Azure VM behind Nginx + Let's Encrypt, deployed by GitHub Actions on every push
to `main` (with health check and automatic rollback). See **[DEPLOY.md](DEPLOY.md)**.
