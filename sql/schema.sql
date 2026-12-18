-- Schema for URLCut (Neon PostgreSQL)
-- Supports arbitrarily long URLs via TEXT + fixed-size SHA-256 hash index (no VARCHAR(255) or B-Tree size limit errors)

CREATE TABLE IF NOT EXISTS url_corto (
  id BIGSERIAL PRIMARY KEY,
  long_url TEXT NOT NULL,
  url_hash CHAR(64) NOT NULL UNIQUE,
  key VARCHAR(16) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
