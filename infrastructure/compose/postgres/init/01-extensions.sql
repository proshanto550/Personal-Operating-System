-- Initial Postgres extensions and grants for the personal_os database.
-- Mounted via /docker-entrypoint-initdb.d so it runs once on first boot.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";
