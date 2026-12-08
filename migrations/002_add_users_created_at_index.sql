-- Expand step: additive and safe to run while the old version is still serving traffic.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_created_at ON users (created_at);
