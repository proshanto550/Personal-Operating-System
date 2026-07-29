# Local infrastructure

Spin up Postgres, Redis, and Mailhog for development:

```bash
docker compose -f infrastructure/compose/docker-compose.dev.yml up -d
```

| Service  | Port (host) | Purpose                                   |
| -------- | ----------- | ----------------------------------------- |
| Postgres | 5432        | Primary store                             |
| Redis    | 6379        | BullMQ queues, rate limit, refresh tokens |
| Mailhog  | 1025 / 8025 | SMTP + Web UI for inspecting dev mail     |

`postgres/init/` runs once on first volume init to install required extensions.

Default credentials are set in `docker-compose.dev.yml` and match `.env.example` at the repo root.