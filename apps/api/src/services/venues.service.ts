import { pool } from '../db/postgres.js';

export interface VenueRow {
  id: string;
  name: string;
  city: string;
  address: string;
  capacity: number;
  created_at: Date;
}

export interface ListVenuesFilters {
  city?: string;
  limit?: number;
  offset?: number;
}

export interface CreateVenueInput {
  name: string;
  city: string;
  address: string;
  capacity: number;
}

const DEFAULT_LIMIT = 20;

export async function list(filters: ListVenuesFilters): Promise<VenueRow[]> {
  let sql = 'SELECT v.* FROM venues v WHERE 1 = 1';
  const params: unknown[] = [];

  if (filters.city !== undefined) {
    params.push(filters.city);
    sql += ` AND v.city = $${params.length}`;
  }

  params.push(filters.limit ?? DEFAULT_LIMIT);
  sql += ` ORDER BY v.name LIMIT $${params.length}`;
  params.push(filters.offset ?? 0);
  sql += ` OFFSET $${params.length}`;

  const result = await pool.query<VenueRow>(sql, params);
  return result.rows;
}

export async function findById(id: string): Promise<VenueRow | undefined> {
  const result = await pool.query<VenueRow>('SELECT v.* FROM venues v WHERE v.id = $1', [id]);
  return result.rows[0];
}

export async function create(input: CreateVenueInput): Promise<VenueRow> {
  const result = await pool.query<VenueRow>(
    `INSERT INTO venues (name, city, address, capacity)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [input.name, input.city, input.address, input.capacity],
  );

  const created = result.rows[0];
  if (created === undefined) {
    throw new Error('INSERT ... RETURNING returned no row.');
  }
  return created;
}
