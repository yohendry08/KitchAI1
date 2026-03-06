# Docker setup

## Levantar todo

```bash
# opcional: crear .env a partir del template
cp .env.example .env

docker compose up -d --build
```

## Servicios

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Backend vía frontend (proxy): http://localhost:3000/api/health
- Adminer: http://localhost:8080
- PostgreSQL: localhost:5432

## Credenciales PostgreSQL (Adminer)

- System: `PostgreSQL`
- Server: `postgres`
- Username: `kitchai`
- Password: `kitchai123`
- Database: `kitchai`

Todas estas variables se pueden sobreescribir en `.env` (raíz del proyecto).

## Aplicar esquema relacional (roles/users/orders...)

```bash
Get-Content -Raw backend/sql/100_business_schema.sql | docker compose exec -T postgres psql -U kitchai -d kitchai
```

## Migrar datos desde `backend/data/db.json`

1) Estado completo usado por la API (tabla `app_state`)

```bash
node backend/scripts/migrate-dbjson-to-postgres.mjs
Get-Content -Raw backend/sql/001_init.sql | docker compose exec -T postgres psql -U kitchai -d kitchai
Get-Content -Raw backend/sql/002_seed_from_dbjson.sql | docker compose exec -T postgres psql -U kitchai -d kitchai
```

2) Tablas relacionales visibles en Adminer

```bash
node backend/scripts/migrate-dbjson-to-business-schema.mjs
Get-Content -Raw backend/sql/110_seed_business_from_dbjson.sql | docker compose exec -T postgres psql -U kitchai -d kitchai
```

## Detener

```bash
docker compose down
```

## Detener y borrar volúmenes

```bash
docker compose down -v
```
