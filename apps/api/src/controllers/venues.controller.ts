/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment,
   @typescript-eslint/no-unsafe-member-access */

import type { RequestHandler } from 'express';
import { pool } from '../db/postgres.js';

export const listVenues: RequestHandler = async (req, res) => {
  let sql = 'SELECT v.* FROM venues v WHERE 1 = 1';
  const params: any[] = [];

  if (req.query.city) {
    params.push(req.query.city);
    sql += ` AND v.city = $${params.length}`;
  }

  params.push(Number(req.query.limit ?? 20));
  sql += ` ORDER BY v.name LIMIT $${params.length}`;
  params.push(Number(req.query.offset ?? 0));
  sql += ` OFFSET $${params.length}`;

  const result = await pool.query(sql, params);
  res.json(result.rows);
};

export const getVenueById: RequestHandler<{ id: string }> = async (req, res) => {
  const result = await pool.query('SELECT v.* FROM venues v WHERE v.id = $1', [req.params.id]);

  if (result.rows.length === 0) {
    res.status(404).json({ error: 'not found' });
    return;
  }

  res.json(result.rows[0]);
};

export const createVenue: RequestHandler = async (req, res) => {
  const body: any = req.body;

  if (!body.name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  if (!body.city) {
    res.status(400).json({ message: 'city missing' });
    return;
  }
  if (!body.address) {
    res.status(400).json({ error: 'address is required' });
    return;
  }
  if (body.capacity === undefined) {
    res.status(400).json({ error: 'capacity is required' });
    return;
  }

  const result = await pool.query(
    `INSERT INTO venues (name, city, address, capacity)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [body.name, body.city, body.address, body.capacity],
  );

  res.status(201).json(result.rows[0]);
};
