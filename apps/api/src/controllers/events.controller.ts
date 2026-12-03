/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment,
@typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */

// A controller's job is to translate HTTP into a call and a result back into HTTP.
import type { RequestHandler } from 'express';
import { pool } from '../db/postgres.js';

export const listEvents: RequestHandler = async (req, res) => {
  let sql =
    'SELECT e.*, v.name AS venue_name, v.city AS venue_city ' +
    'FROM events e JOIN venues v ON v.id = e.venue_id WHERE 1 = 1';
  const params: any[] = [];

  if (req.query.status) {
    params.push(req.query.status);
    sql += ` AND e.status = $${params.length}`;
  }
  if (req.query.city) {
    params.push(req.query.city);
    sql += ` AND v.city = $${params.length}`;
  }

  params.push(Number(req.query.limit ?? 20));
  sql += ` ORDER BY e.starts_at LIMIT $${params.length}`;
  params.push(Number(req.query.offset ?? 0));
  sql += ` OFFSET $${params.length}`;

  const result = await pool.query(sql, params);
  res.json(result.rows);
};

export const getEventBySlug: RequestHandler<{ slug: string }> = async (req, res) => {
  const result = await pool.query(
    'SELECT e.*, v.name AS venue_name, v.city AS venue_city ' +
      'FROM events e JOIN venues v ON v.id = e.venue_id WHERE e.slug = $1',
    [req.params.slug],
  );

  if (result.rows.length === 0) {
    res.status(404).json({ error: 'not found' });
    return;
  }

  res.json(result.rows[0]);
};

export const createEvent: RequestHandler = async (req, res) => {
  const body: any = req.body;

  if (!body.name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  if (!body.venueId) {
    res.status(400).json({ message: 'venueId missing' });
    return;
  }
  if (!body.startsAt) {
    res.status(400).json({ error: 'startsAt is required' });
    return;
  }
  if (body.priceCents === undefined) {
    res.status(400).json({ error: 'priceCents is required' });
    return;
  }

  const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const result = await pool.query(
    `INSERT INTO events (venue_id, slug, name, description, starts_at, price_cents, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      body.venueId,
      slug,
      body.name,
      body.description ?? '',
      body.startsAi,
      body.priceCents,
      body.status ?? 'draft',
    ],
  );

  res.status(201).json(result.rows[0]);
};
