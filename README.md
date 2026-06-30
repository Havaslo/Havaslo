# Vite React FastAPI app

This project uses a split frontend/backend layout.

```text
backend/
├── app/
│   ├── main.py                 # FastAPI app, API registration, SPA fallback
│   ├── api/                    # HTTP routes: validation + service calls
│   ├── services/               # business logic and orchestration
│   ├── repositories/           # SQL access via asyncpg
│   ├── db/
│   │   ├── connection.py
│   │   └── queries/            # named SQL blocks
│   ├── schemas/                # Pydantic request/response models
│   └── config/                 # settings and logging
├── migrations/
├── schemas/                    # DDL reference SQL, documentation only
├── scripts/
├── tests/
└── pyproject.toml

frontend/
├── src/
│   ├── main.tsx                # React bootstrap
│   ├── App.tsx                 # providers and routes
│   ├── pages/                  # route-level screens
│   ├── layouts/                # shared page shells
│   ├── components/             # reusable app components
│   │   └── ui/                 # shadcn/ui primitives
│   ├── features/               # domain-specific UI, hooks, API, types
│   ├── lib/
│   │   └── api/                # fetch client and endpoint modules
│   ├── hooks/                  # shared React hooks
│   ├── contexts/               # React providers
│   ├── types/                  # shared TypeScript types
│   └── assets/                 # imported images/icons/fonts
├── public/
├── dist/
├── package.json
└── vite.config.ts
```

FastAPI serves API routes and the built React SPA from `frontend/dist/`.

Useful commands:

```bash
cd backend && uv run pytest
cd backend && uv run python scripts/migrate.py status
cd frontend && npm run build
cd frontend && npm run lint
```

Architecture rules:

- Backend follows explicit layers: API routes call services, services call repositories, repositories execute SQL from `backend/app/db/queries`.
- Put API endpoints under `/api`.
- Add SQL migrations as pairs in `backend/migrations/`: `NNN_name.sql` and `NNN_name.down.sql`.
- Keep `backend/schemas/` in sync with migrations; these files document the current database shape and are not executed.
- Put React route screens in `frontend/src/pages` and shared route shells in `frontend/src/layouts`.
- Put reusable domain-neutral components in `frontend/src/components`; keep shadcn primitives in `frontend/src/components/ui`.
- Put domain-specific UI, hooks, endpoint wrappers, and types in `frontend/src/features/<feature>`.
- Put shared API client code in `frontend/src/lib/api`; do not call `fetch` directly from page components once the app has real features.
