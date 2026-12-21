
CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS garnitures (
  id   SERIAL PRIMARY KEY,
  nom  VARCHAR(50) NOT NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('viande', 'legume')),
  UNIQUE (nom, type)
);

INSERT INTO garnitures (nom, type) VALUES
  ('Pepperoni',  'viande'),
  ('Poulet',     'viande'),
  ('Viande',     'viande'),
  ('Crevette',   'viande'),
  ('Oignon',     'legume'),
  ('Poivron',    'legume'),
  ('Olives',     'legume'),
  ('Champignon', 'legume')
ON CONFLICT (nom, type) DO NOTHING;
