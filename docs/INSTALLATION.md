# Syllantra Installation and Deployment Guide

## Prerequisites

- Node.js 18 or newer (Node.js 20 is recommended)
- npm 10
- PostgreSQL 14 or newer
- Cloudinary account for avatar uploads
- Ports 3000 and 5000 available for local development

## 1. Install dependencies

Run from the repository root:

```powershell
npm install
```

## 2. Configure PostgreSQL

Create a PostgreSQL database and retain a connection URI such as:

```text
postgresql://username:password@localhost:5432/syllantra
```

## 3. Configure the backend

Create `apps/backend/.env`:

```dotenv
DATABASE_URL=postgresql://username:password@localhost:5432/syllantra
JWT_ACCESS_SECRET=replace-with-a-long-random-access-secret
JWT_REFRESH_SECRET=replace-with-a-long-random-refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
PORT=5000
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Use different, strong values for the access and refresh secrets.

## 4. Generate the client and apply migrations

```powershell
npm run prisma:generate --workspace=backend
npm run prisma:migrate --workspace=backend
```

For a deployed migration without a development prompt:

```powershell
npx prisma migrate deploy --schema=apps/backend/prisma/schema.prisma
```

## 5. Configure the frontend

Create `apps/frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 6. Start development servers

From the repository root:

```powershell
npm run dev
```

The applications are available at:

| Application | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| Swagger | http://localhost:5000/api |

The backend can be started independently:

```powershell
npm run dev --workspace=backend
```

The frontend can be started independently:

```powershell
npm run dev --workspace=frontend
```

## 7. Build for production

```powershell
npm run build
```

Build the applications independently when diagnosing a deployment:

```powershell
npm run build --workspace=backend
npm run build --workspace=frontend
npm run start:prod --workspace=backend
npm run start --workspace=frontend
```

## Production notes

- Set `NODE_ENV=production` for secure cross-site cookies.
- Set `CORS_ORIGIN` to the exact deployed frontend origin or comma-separated origins.
- Deploy the frontend and backend over HTTPS.
- Confirm that the hosting platform preserves cookies between frontend and API requests.
- Store secrets in a hosting secret manager, not in source control.
- Run Prisma migrations before starting the new backend release.
- Use a persistent PostgreSQL service and configure regular backups.
- Configure Cloudinary credentials for avatar uploads.
