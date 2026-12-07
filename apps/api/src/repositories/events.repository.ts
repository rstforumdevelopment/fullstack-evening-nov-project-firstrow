import type { Pool } from 'pg';
import { pool } from '../db/postgres.js';
import { translating } from './database-errors.js';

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
  limit: number;
  offset: number;
}

export interface InsertEvent {
  venue_id: number;
  slug: string;
  name: string;
  description: string;
  starts_at: string;
  price_cents: number;
  status: string;
}

export interface EventsRepository {
  list(filters: ListEventsFilters): Promise<EventRow[]>;
  findBySlug(slug: string): Promise<EventRow | undefined>;
  insert(event: InsertEvent): Promise<NewEventRow>;
}

const SELECT_EVENT =
  'SELECT e.*, v.name AS venue_name, v.city AS venue_city ' +
  'FROM events e JOIN venues v ON v.id = e.venue_id';

export class PostgresEventsRepository implements EventsRepository {
  constructor(private readonly db: Pool) {}

  async list(filters: ListEventsFilters): Promise<EventRow[]> {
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

    params.push(filters.limit);
    sql += ` ORDER BY e.starts_at LIMIT $${params.length}`;
    params.push(filters.offset);
    sql += ` OFFSET $${params.length}`;

    return translating(async () => (await this.db.query<EventRow>(sql, params)).rows);
  }

  async findBySlug(slug: string): Promise<EventRow | undefined> {
    return translating(
      async () =>
        (await this.db.query<EventRow>(`${SELECT_EVENT} WHERE e.slug = $1`, [slug])).rows[0],
    );
  }

  async insert(event: InsertEvent): Promise<NewEventRow> {
    return translating(async () => {
      const result = await this.db.query<NewEventRow>(
        `INSERT INTO events (venue_id, slug, name, description, starts_at, price_cents, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          event.venue_id,
          event.slug,
          event.name,
          event.description,
          event.starts_at,
          event.price_cents,
          event.status,
        ],
      );

      const created = result.rows[0];
      if (created === undefined) {
        throw new Error('INSERT ... RETURNING returned no row.');
      }
      return created;
    });
  }
}

export const eventsRepository: EventsRepository = new PostgresEventsRepository(pool);
