-- Development data. Not a migration!

INSERT INTO venues (name, city, address, capacity) VALUES
  ('Wembley Stadium',   'London', 'Wembley, London HA9 0WS',     90000),
  ('NSCI Dome',         'Mumbai', 'Lala Lajpatrai Marg, Worli',   8000),
  ('NCPA',              'Mumbai', 'NCPA Marg, Nariman Point',      900),
  ('antiSOCIAL',        'Mumbai', 'Khar West',                     200),
  ('Canvas Laugh Club', 'Mumbai', 'Palladium Mall, Lower Parel',   150)
ON CONFLICT (name, city) DO NOTHING;

INSERT INTO events (venue_id, slug, name, description, starts_at, price_cents, status) VALUES
  ((SELECT id FROM venues WHERE name = 'Wembley Stadium' AND city = 'London'),
   'coldplay-wembley-2026', 'Coldplay: Music of the Spheres',
   'The final European leg, with a full LED wristband show.',
   '2026-11-05 19:30+00', 499900, 'on_sale'),
  ((SELECT id FROM venues WHERE name = 'Wembley Stadium' AND city = 'London'),
   'taylor-eras-2027', 'The Eras Tour',
   'Three hours, seventeen years, one setlist.', '2027-06-21 18:00+01', 899900,
   'on_sale'),
  ((SELECT id FROM venues WHERE name = 'NSCI Dome' AND city = 'Mumbai'),
   'arijit-nsci-2026', 'Arijit Singh Live',
   'An evening of playback and ghazal, with a twelve-piece ensemble.',
   '2026-10-12 19:00+05:30', 350000, 'on_sale'),
  ((SELECT id FROM venues WHERE name = 'NCPA' AND city = 'Mumbai'),
   'classical-eve-2026', 'Evening of Ragas',
   'Three ragas, performed in the traditional order of the evening.',
   '2026-11-15 18:30+05:30', 150000, 'cancelled'),
  ((SELECT id FROM venues WHERE name = 'antiSOCIAL' AND city = 'Mumbai'),
   'local-jazz-2026', 'Blue Note Sessions',
   'Late-night jazz in a basement that was never designed for it.',
   '2026-09-28 21:00+05:30', 99900, 'sold_out'),
  ((SELECT id FROM venues WHERE name = 'Canvas Laugh Club' AND city = 'Mumbai'),
   'comedy-night-2026', 'Stand-Up Saturday',
   'Five comics, one of whom is trying new material.', '2026-09-20 20:00+05:30',
   60000, 'draft')
ON CONFLICT (slug) DO NOTHING;

SELECT
    e.slug
    , v.name AS venue
    , e.status
  FROM events e JOIN venues v ON v.id = e.venue_id
  ORDER BY e.starts_at;
