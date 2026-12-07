import { pool } from '../db/postgres.js';

export interface EventRow {
  id: string;
  venue_id: string;
  slug: string;
  name: string;
  description: string;
  starts_at: Date;
  price_cents: number;
  status: string;
  created_at: Date;
  updated_at: Date;
  venue_name: string;
  venue_city: string;
}

export type NewEventRow = Omit<EventRow, 'venue_name' | 'venue_city'>;

export interface ListEventsFilters {
  status?: string;
  city?: string;
  limit?: number;
  offset?: number;
}

export interface CreateEventInput {
  venueId: number;
  name: string;
  description?: string;
  startsAt: string;
  priceCents: number;
  status?: string;
}

const SELECT_EVENT =
  'SELECT e.*, v.name AS venue_name, v.city AS venue_city ' +
  'FROM events e JOIN venues v ON v.id = e.venue_id';

const DEFAULT_LIMIT = 20;

const DEFAULT_STATUS = 'draft';

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export async function list(filters: ListEventsFilters): Promise<EventRow[]> {
  let sql = `${SELECT_EVENT} WHERE 1 = 1`;
  const params: unknown[] = [];

  if (filters.status !== undefined) {
    params.push(filters.status);
    sql += ` AND e.status = $${params.length}`;
  }
  if (filters.city !== undefined) {
    params.push(filters.city);
    sql += ` AND v.city = $${params.length}`;
  }

  params.push(filters.limit ?? DEFAULT_LIMIT);
  sql += ` ORDER BY e.starts_at LIMIT $${params.length}`;
  params.push(filters.offset ?? 0);
  sql += ` OFFSET $${params.length}`;

  const result = await pool.query<EventRow>(sql, params);
  return result.rows;
}

export async function findBySlug(slug: string): Promise<EventRow | undefined> {
  const result = await pool.query<EventRow>(`${SELECT_EVENT} WHERE e.slug = $1`, [slug]);
  return result.rows[0];
}

export async function create(input: CreateEventInput): Promise<NewEventRow> {
  const result = await pool.query<NewEventRow>(
    `INSERT INTO events (venue_id, slug, name, description, starts_at, price_cents, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      input.venueId,
      slugify(input.name),
      input.name,
      input.description ?? '',
      input.startsAt,
      input.priceCents,
      input.status ?? DEFAULT_STATUS,
    ],
  );

  const created = result.rows[0];
  if (created === undefined) {
    throw new Error('INSERT ... RETURNING returned no row.');
  }
  return created;
}
