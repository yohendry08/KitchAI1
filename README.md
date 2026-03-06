# KitchAI

Sistema de gestión para restaurantes potenciado por IA.

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 14 · Tailwind CSS · shadcn/ui |
| Backend | Node.js · TypeScript · Express |
| Base de datos | PostgreSQL |
| Infraestructura | Docker · Docker Compose |

## Inicio rápido

### Con Docker

```bash
docker compose up --build
```

### Desarrollo local

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
pnpm install
pnpm dev
```

## Variables de entorno

Copia `.env.example` (si existe) a `.env` y ajusta los valores según tu entorno.

## Estructura del proyecto

```
KitchAI/
├── backend/        # API REST (Node.js + TypeScript)
├── frontend/       # Aplicación web (Next.js)
├── docker-compose.yml
└── README.md
```
