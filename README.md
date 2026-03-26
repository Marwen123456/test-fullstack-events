# Test Fullstack Events

Monorepo pnpm realise en TypeScript pour le test technique Fullstack Web & Mobile.

## Stack

- Backend: Node.js, Express, Prisma, PostgreSQL Neon, JWT
- Web: Next.js 15, React 19
- Mobile: Expo, React Native, Expo Router
- Tooling: pnpm workspace, Node 22.21 via nvm

## Prerequis

- nvm
- Node.js 22.21
- pnpm
- Une base PostgreSQL Neon
- Expo Go ou emulateur mobile pour tester l'application mobile

## Installation

```bash
nvm use 22.21
corepack enable
pnpm install
```

## Configuration

### 1. Backend

Copiez [backend/.env.example](/home/marwen/Documents/TT/test-fullstack-events/backend/.env.example) vers [backend/.env](/home/marwen/Documents/TT/test-fullstack-events/backend/.env) et renseignez:

- `DATABASE_URL`: URL PostgreSQL fournie par Neon
- `JWT_SECRET`: secret d'au moins 32 caracteres
- `ADMIN_API_KEY`: cle d'administration d'au moins 16 caracteres
- `CORS_ORIGIN`: origines autorisees, separees par des virgules

### 2. Web

Copiez [web/.env.example](/home/marwen/Documents/TT/test-fullstack-events/web/.env.example) vers [web/.env.local](/home/marwen/Documents/TT/test-fullstack-events/web/.env.local) et renseignez:

- `BACKEND_URL`: par exemple `http://localhost:4000`
- `ADMIN_API_KEY`: la meme valeur que dans le backend

La cle admin n'est jamais exposee au navigateur: les actions de creation, suppression et lecture des inscrits passent par le serveur Next.js.

### 3. Mobile

Copiez [mobile/.env.example](/home/marwen/Documents/TT/test-fullstack-events/mobile/.env.example) vers [mobile/.env](/home/marwen/Documents/TT/test-fullstack-events/mobile/.env) et renseignez:

- `EXPO_PUBLIC_API_URL`: URL du backend accessible depuis le telephone ou l'emulateur

Exemple Android Emulator: `http://10.0.2.2:4000`

## Base de donnees

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

Le seed cree un compte client de demonstration:

- Email: `alice@example.com`
- Mot de passe: `Password123!`

## Lancer le projet

### Backend

```bash
pnpm dev:backend
```

API disponible sur `http://localhost:4000`

### Web

```bash
pnpm dev:web
```

Interface disponible sur `http://localhost:3000`

Fonctionnalites:

- liste des evenements
- ajout d'un evenement
- suppression d'un evenement
- consultation des clients inscrits

### Mobile

```bash
pnpm dev:mobile
```

Fonctionnalites:

- liste des evenements
- detail d'un evenement
- signup / signin client
- inscription a un evenement

## Endpoints principaux

- `POST /api/auth/signup`
- `POST /api/auth/signin`
- `GET /api/events`
- `GET /api/events/:eventId`
- `GET /api/events/:eventId/attendees` avec header `x-admin-key`
- `POST /api/events` avec header `x-admin-key`
- `DELETE /api/events/:eventId` avec header `x-admin-key`
- `POST /api/events/:eventId/register` avec header `Authorization: Bearer <token>`

## Choix techniques

- Validation runtime avec Zod
- Mots de passe haches avec bcrypt
- JWT signe avec expiration
- Rate limiting global et headers de securite via Helmet
- Separation des privileges admin et client
- Monorepo pnpm pour garder des commandes simples

## Scripts utiles

```bash
pnpm dev
pnpm build
pnpm --filter backend test
pnpm dev:backend
pnpm dev:web
pnpm dev:mobile
pnpm db:migrate
pnpm db:seed
```

## Limites assumees

- La creation de la base Neon elle-meme doit etre faite depuis votre compte Neon, puis branchee via `DATABASE_URL`.
- Le mobile suppose que l'URL du backend est joignable depuis l'appareil de test.
