CREATE TABLE IF NOT EXISTS users (
  id        SERIAL PRIMARY KEY,
  name      VARCHAR(60)  NOT NULL,
  email     VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  address   VARCHAR(400) NOT NULL DEFAULT '',
  role      VARCHAR(10)  NOT NULL DEFAULT 'user'
              CHECK (role IN ('admin', 'user', 'owner')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stores (
  id        SERIAL PRIMARY KEY,
  name      VARCHAR(60)  NOT NULL,
  email     VARCHAR(255),
  address   VARCHAR(400),
  owner_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ratings (
  id        SERIAL PRIMARY KEY,
  user_id   INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  store_id  INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  rating    INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, store_id)
);
