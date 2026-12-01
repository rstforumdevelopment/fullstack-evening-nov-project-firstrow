-- Venues and events

CREATE TABLE venues (
  id         bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text        NOT NULL CHECK (length(btrim(name)) > 0),
  city       text        NOT NULL CHECK (length(btrim(city)) > 0),
  address    text        NOT NULL,
  capacity   integer     NOT NULL CHECK (capacity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (name, city)
);

CREATE TABLE events (
  id          bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  venue_id    bigint      NOT NULL REFERENCES venues (id) ON DELETE RESTRICT,
  slug        text        NOT NULL UNIQUE
                          CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text        NOT NULL CHECK (length(btrim(name)) > 0),
  description text        NOT NULL DEFAULT '',
  starts_at   timestamptz NOT NULL,
  price_cents integer     NOT NULL CHECK (price_cents >= 0),
  status      text        NOT NULL DEFAULT 'draft'
                          CHECK (status IN ('draft', 'on_sale', 'sold_out', 'cancelled')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX events_venue_id_idx ON events (venue_id);

CREATE INDEX events_on_sale_starts_at_idx
  ON events (starts_at)
  WHERE status = 'on_sale';
