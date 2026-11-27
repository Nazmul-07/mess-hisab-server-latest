# MessHisab Server

Production-structured Node.js backend for a single internal mess. There is no authentication or authorization; the API must not be publicly exposed without adding them.

## Requirements

- Node.js 20+
- MongoDB replica set for monthly settlement transactions
- npm

## Setup

```bash
npm install
cp .env.example .env
# Set DATABASE_URL in .env
npm run db:generate
npm run db:push
npm run dev
```

Default API base: `http://localhost:5000/api/v1`

## Commands

- `npm run dev` - development server
- `npm run build` - production build
- `npm start` - run built server
- `npm run typecheck` - strict TypeScript check
- `npm run lint` - lint source and tests
- `npm run format` - format source and tests
- `npm run db:generate` - generate Prisma Client
- `npm run db:push` - push MongoDB schema
- `npm run db:studio` - open Prisma Studio
- `npm test` - run Vitest

## Security limitation

This application intentionally has no authentication or authorization. It is for trusted internal use only.
