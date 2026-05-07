# Docker + CI/CD Guide — BentoStudio Frontend

A complete guide to how Docker, GitHub Actions, and environment variables work together in this project.

---

## Table of Contents

1. [The Big Picture](#the-big-picture)
2. [Docker Fundamentals](#docker-fundamentals)
3. [Our Dockerfile Explained](#our-dockerfile-explained)
4. [Environment Variables — The Tricky Part](#environment-variables--the-tricky-part)
5. [GitHub Actions CI/CD Pipeline](#github-actions-cicd-pipeline)
6. [Local Development Flows](#local-development-flows)
7. [Backend Dev Flow](#backend-dev-flow)
8. [Common Commands Cheat Sheet](#common-commands-cheat-sheet)

---

## The Big Picture

```
┌─────────────────────────────────────────────────────────────────┐
│                        DEVELOPER PUSHES TO main                 │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      GITHUB ACTIONS (CI/CD)                     │
│                                                                 │
│  1. Checkout code                                               │
│  2. Login to private Docker registry                            │
│  3. Build Docker image (with secrets from GitHub Secrets)       │
│  4. Push image to registry                                      │
│  5. SSH into production server                                  │
│  6. Pull & run the new image                                    │
│  7. Cleanup old images                                          │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      PRODUCTION SERVER                          │
│                                                                 │
│  Docker container running on port 9090 → 3000                   │
│  Real API URL baked into the JS bundle                          │
│  Cloudinary keys available as runtime env vars                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Docker Fundamentals

### What is Docker?

Docker packages your app + its dependencies into a **container** — a lightweight, isolated environment that runs the same everywhere (your laptop, CI server, production).

```
Without Docker:
  "It works on my machine" → breaks on server (different Node version, missing deps, etc.)

With Docker:
  Same image everywhere → same behavior everywhere
```

### Key Concepts

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│   Dockerfile ──build──▶ Image ──run──▶ Container         │
│   (recipe)              (snapshot)     (running app)     │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

| Term | Analogy | What it is |
|------|---------|------------|
| **Dockerfile** | Recipe | Text file with build instructions |
| **Image** | Frozen meal | Built artifact, immutable, can be shared |
| **Container** | Meal being eaten | Running instance of an image |
| **Registry** | Freezer/warehouse | Where images are stored and pulled from |
| **Volume** | USB drive | Persistent storage that survives container restarts |

### Multi-Stage Builds

Our Dockerfile uses **3 stages** to keep the final image small:

```
Stage 1: deps          Stage 2: builder         Stage 3: runner
┌──────────────┐       ┌──────────────────┐      ┌──────────────────┐
│ Install      │       │ Copy deps        │      │ Copy ONLY the    │
│ node_modules │──────▶│ Copy source code │─────▶│ built output     │
│ (pnpm i)     │       │ Run next build   │      │ (~100MB vs ~1GB) │
└──────────────┘       └──────────────────┘      └──────────────────┘
   DISCARDED              DISCARDED                 FINAL IMAGE
```

Why? The `node_modules` folder is ~1GB. The built output is ~100MB. Multi-stage builds let you use the big stuff during build, then throw it away and only keep what's needed to run.

---

## Our Dockerfile Explained

```dockerfile
# ─── Stage 1: deps ───────────────────────────────────────────
FROM node:24-alpine AS base        # Base image: Node 24 on Alpine Linux (small)

FROM base AS deps
RUN apk add --no-cache libc6-compat  # Alpine needs this for some npm packages
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable pnpm && pnpm i --frozen-lockfile
# Result: /app/node_modules is ready

# ─── Stage 2: builder ────────────────────────────────────────
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules  # Grab deps from stage 1
COPY . .                                            # Copy all source code

# Secrets come in as build arguments (from CI/CD or docker-compose)
ARG NEXT_PUBLIC_API_URL=__NEXT_PUBLIC_API_URL_PLACEHOLDER__
ARG NEXT_PUBLIC_SENTRY_AUTH_TOKEN
ARG CLOUDINARY_CLOUD_NAME
ARG CLOUDINARY_API_KEY
ARG CLOUDINARY_API_SECRET

# ARGs become ENVs so `next build` can read them
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SENTRY_AUTH_TOKEN=$NEXT_PUBLIC_SENTRY_AUTH_TOKEN
# ... etc

RUN corepack enable pnpm && pnpm run build
# Result: .next/ folder is built with all NEXT_PUBLIC_* vars baked into JS

# ─── Stage 3: runner ─────────────────────────────────────────
FROM base AS runner
WORKDIR /app

# Only server-side secrets need to be here (Cloudinary is used in API routes)
ARG CLOUDINARY_CLOUD_NAME
ARG CLOUDINARY_API_KEY
ARG CLOUDINARY_API_SECRET
ENV CLOUDINARY_CLOUD_NAME=$CLOUDINARY_CLOUD_NAME
ENV CLOUDINARY_API_KEY=$CLOUDINARY_API_KEY
ENV CLOUDINARY_API_SECRET=$CLOUDINARY_API_SECRET

# Copy only what's needed to run (no source code, no node_modules)
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY entrypoint.sh ./entrypoint.sh

ENTRYPOINT ["./entrypoint.sh"]  # Replaces API URL placeholder, then starts server
```

---

## Environment Variables — The Tricky Part

### The NEXT_PUBLIC_ Problem

Next.js has a unique behavior:

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  NEXT_PUBLIC_*  vars are INLINED into the JavaScript bundle     │
│  at BUILD TIME. They become static strings in the .js files.    │
│                                                                 │
│  Regular vars (no NEXT_PUBLIC_ prefix) are read from            │
│  process.env at RUNTIME on the server.                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

This means:

```
// In your React component (client-side):
const api = process.env.NEXT_PUBLIC_API_URL
// After build, this becomes literally:
const api = "https://bento-api.chromatics.ai/api"
// It's a hardcoded string in the JS file. Not a variable lookup.

// In an API route (server-side):
const key = process.env.CLOUDINARY_API_KEY
// This reads from the actual environment at runtime. Still a variable lookup.
```

### How Each Variable Flows

```
                          BUILD TIME                    RUNTIME
                     ┌─────────────────┐          ┌─────────────────┐
                     │  next build     │          │  node server.js  │
                     │  (builder stage)│          │  (runner stage)  │
                     └────────┬────────┘          └────────┬────────┘
                              │                            │
NEXT_PUBLIC_API_URL ─────────▶│ Baked into JS bundle ─────▶│ Entrypoint replaces
                              │                            │ placeholder if needed
                              │                            │
NEXT_PUBLIC_SENTRY  ─────────▶│ Baked into JS bundle ─────▶│ Not needed
_AUTH_TOKEN                   │                            │
                              │                            │
CLOUDINARY_*        ─────────▶│ Available during build ───▶│ Must be set as ENV
(server-side)                 │ (not baked into JS)        │ (read by API routes)
                              │                            │
```

### The Placeholder Trick (entrypoint.sh)

The problem: How do you change a build-time value at runtime?

The solution: Build with a known placeholder, replace it when the container starts.

```
BUILD TIME:                          RUNTIME:
┌──────────────────────┐             ┌──────────────────────┐
│ JS Bundle contains:  │             │ entrypoint.sh runs:  │
│                      │             │                      │
│ const api =          │   sed -i    │ const api =          │
│ "__NEXT_PUBLIC_API_  │ ──────────▶ │ "http://localhost:   │
│  URL_PLACEHOLDER__"  │  replace    │  5000/api"           │
│                      │             │                      │
└──────────────────────┘             └──────────────────────┘
```

```bash
# entrypoint.sh (simplified):
API_URL="${NEXT_PUBLIC_API_URL:-https://bento-api.chromatics.ai/api}"
sed -i "s|__NEXT_PUBLIC_API_URL_PLACEHOLDER__|$API_URL|g" /app/.next/*.js
exec node server.js
```

### Variable Matrix

| Variable | Type | Needed at build? | Needed at runtime? | Who provides it? |
|----------|------|-------------------|--------------------|-------------------|
| `NEXT_PUBLIC_API_URL` | Client-side | Yes (baked into JS) | Yes (entrypoint replaces) | CI: `--build-arg` / Dev: `-e` flag |
| `NEXT_PUBLIC_SENTRY_AUTH_TOKEN` | Client-side | Yes (baked into JS) | No | CI: `--build-arg` |
| `CLOUDINARY_CLOUD_NAME` | Server-side | Optional | Yes (API routes) | CI: `--build-arg` |
| `CLOUDINARY_API_KEY` | Server-side | Optional | Yes (API routes) | CI: `--build-arg` |
| `CLOUDINARY_API_SECRET` | Server-side | Optional | Yes (API routes) | CI: `--build-arg` |

---

## GitHub Actions CI/CD Pipeline

### Trigger

```yaml
on:
  push:
    branches: [ "main" ]    # Runs on every push to main
  workflow_dispatch:          # Can also be triggered manually
```

### Pipeline Stages

```
┌─────────┐     ┌──────────┐     ┌──────────┐
│  BUILD  │────▶│  DEPLOY  │────▶│ CLEANUP  │
└─────────┘     └──────────┘     └──────────┘
     │               │                │
     │               │                │
     ▼               ▼                ▼
 Build image     SSH into server   Delete old
 Push to         Pull new image    image tags
 registry        Stop old container (keep last 5)
                 Start new one
```

### Build Job — Step by Step

```
 ┌─────────────────────────────────────────────────────────┐
 │                    GitHub Actions Runner                 │
 │                                                         │
 │  1. git checkout                                        │
 │                                                         │
 │  2. docker buildx build \                               │
 │       --build-arg NEXT_PUBLIC_API_URL=<from secrets>    │
 │       --build-arg NEXT_PUBLIC_SENTRY_AUTH_TOKEN=...     │
 │       --build-arg CLOUDINARY_CLOUD_NAME=...             │
 │       --build-arg CLOUDINARY_API_KEY=...                │
 │       --build-arg CLOUDINARY_API_SECRET=...             │
 │       --tag registry.example.com/bentostudiofe:latest   │
 │       --push                                            │
 │       .                                                 │
 │                                                         │
 │  ┌──────────────────────────────────────────────┐       │
 │  │         Where do the secrets come from?      │       │
 │  │                                              │       │
 │  │  GitHub Repo Settings                        │       │
 │  │  └── Secrets and variables                   │       │
 │  │      └── Actions                             │       │
 │  │          ├── NEXT_PUBLIC_API_URL              │       │
 │  │          ├── NEXT_PUBLIC_SENTRY_AUTH_TOKEN    │       │
 │  │          ├── CLOUDINARY_CLOUD_NAME           │       │
 │  │          ├── CLOUDINARY_API_KEY              │       │
 │  │          ├── CLOUDINARY_API_SECRET           │       │
 │  │          ├── REGISTRY_URL                    │       │
 │  │          ├── REGISTRY_USERNAME               │       │
 │  │          ├── REGISTRY_PASSWORD               │       │
 │  │          ├── APP_HOST                        │       │
 │  │          ├── APP_USER                        │       │
 │  │          ├── APP_SSH_KEY                     │       │
 │  │          └── APP_SSH_PORT                    │       │
 │  └──────────────────────────────────────────────┘       │
 └─────────────────────────────────────────────────────────┘
```

### Deploy Job — Step by Step

```
GitHub Actions Runner                    Production Server
┌────────────────────┐                  ┌────────────────────────────┐
│                    │  SSH + commands   │                            │
│ appleboy/ssh-action│─────────────────▶│ docker login <registry>    │
│                    │                  │ docker pull <new-image>    │
│                    │                  │ docker stop <old-container>│
│                    │                  │ docker rm <old-container>  │
│                    │                  │ docker run -d \            │
│                    │                  │   --name bentostudiofe \   │
│                    │                  │   -p 9090:3000 \           │
│                    │                  │   --restart=always \       │
│                    │                  │   <new-image>              │
│                    │                  │                            │
└────────────────────┘                  └────────────────────────────┘
                                                    │
                                                    ▼
                                         Browser hits port 9090
                                         → forwards to container:3000
                                         → Next.js serves the app
```

### Port Mapping

```
Internet ──▶ Server:9090 ──▶ Container:3000 ──▶ Next.js

The -p 9090:3000 flag means:
  HOST_PORT:CONTAINER_PORT
  └─ external   └─ internal
```

---

## Local Development Flows

### Flow 1: Standard Development (no Docker)

```bash
pnpm dev       # Reads .env.development automatically
               # Runs on http://localhost:5173 (Turbopack)
```

```
.env.development
├── NEXT_PUBLIC_API_URL=https://bento-api.chromatics.ai/api
├── CLOUDINARY_CLOUD_NAME=...
├── CLOUDINARY_API_KEY=...
└── CLOUDINARY_API_SECRET=...
        │
        ▼
   next dev (Turbopack)
        │
        ▼
   http://localhost:5173
```

### Flow 2: Production Build (no Docker)

```bash
pnpm build     # Reads .env.production automatically
pnpm start     # Runs the built app
```

### Flow 3: Docker Build (local)

```bash
pnpm build-docker    # Uses docker-compose + .env.docker
```

```
.env.docker
├── NEXT_PUBLIC_API_URL=https://bento-api.chromatics.ai/api
├── CLOUDINARY_CLOUD_NAME=...
├── CLOUDINARY_API_KEY=...
└── CLOUDINARY_API_SECRET=...
        │
        ▼
   docker-compose --env-file .env.docker build
        │
        ▼
   Docker image "aisha-fe" is built locally
```

---

## Backend Dev Flow

When a backend dev gets the Docker image, they can point it at any API:

```bash
# Default — uses production API
docker run -p 3000:3000 aisha-fe

# Custom — point to local backend
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://localhost:5000/api aisha-fe

# Custom — point to staging
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=https://staging-api.chromatics.ai/api aisha-fe
```

### What happens inside the container

```
Container starts
       │
       ▼
entrypoint.sh runs
       │
       ├── Is NEXT_PUBLIC_API_URL set via -e flag?
       │   ├── YES → use that value
       │   └── NO  → use default (https://bento-api.chromatics.ai/api)
       │
       ▼
sed replaces __NEXT_PUBLIC_API_URL_PLACEHOLDER__
in all .js and .html files with the chosen URL
       │
       ▼
node server.js starts
       │
       ▼
App is live on port 3000
```

### Docker Desktop

When using Docker Desktop GUI:

1. Find the `aisha-fe` image
2. Click **Run**
3. Expand **Optional settings**
4. Add environment variable: `NEXT_PUBLIC_API_URL` = `http://localhost:5000/api`
5. Set port: `3000`
6. Click **Run**

---

## Common Commands Cheat Sheet

### Development

```bash
pnpm dev                    # Start dev server (port 5173)
pnpm build                  # Production build
pnpm start                  # Start production server
pnpm lint                   # Lint code
pnpm typecheck              # Type check
pnpm test                   # Run tests
```

### Docker

```bash
# Build image locally
pnpm build-docker

# Run with default API URL
docker run -p 3000:3000 aisha-fe

# Run with custom API URL
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://localhost:5000/api aisha-fe

# Run detached (background)
docker run -d -p 3000:3000 aisha-fe

# View running containers
docker ps

# View container logs
docker logs <container-id>

# Stop a container
docker stop <container-id>

# Remove a container
docker rm <container-id>

# Remove an image
docker rmi aisha-fe
```

### Docker Compose

```bash
# Build
docker-compose --env-file .env.docker build

# Build and run
docker-compose --env-file .env.docker up --build

# Run in background
docker-compose --env-file .env.docker up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f
```

---

## File Map

```
AishaAmplifierFE/
├── Dockerfile                          # Multi-stage build recipe
├── docker-compose.yml                  # Local Docker orchestration
├── entrypoint.sh                       # Runtime API URL injection
├── .dockerignore                       # Files excluded from Docker build
├── .env.development                    # Local dev vars (gitignored)
├── .env.production                     # Production vars (gitignored)
├── .env.docker                         # Docker build vars (gitignored)
├── .env.example                        # Template for new devs (committed)
└── .github/
    └── workflows/
        └── deploy-chromatics-server.yml  # CI/CD pipeline
```

---

## Security Rules

1. **Never** hardcode secrets in the Dockerfile
2. **Never** commit `.env` files (they're gitignored)
3. **Always** use GitHub Secrets for CI/CD values
4. **Always** use `.env.example` to document required vars (without real values)
5. `.dockerignore` excludes all `.env*` files from the image
6. If secrets are ever exposed in git history, **rotate them immediately**
