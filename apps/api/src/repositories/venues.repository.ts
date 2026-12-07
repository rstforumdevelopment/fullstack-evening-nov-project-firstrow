import type { Pool } from 'pg';
import { pool } from '../db/postgres.js';
import { translating } from './database-errors.js';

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
  limit: number;
  offset: number;
}

export interface InsertVenue {
  name: string;
  city: string;
  address: string;
  capacity: number;
}

export interface VenuesRepository {
  list(filters: ListVenuesFilters): Promise<VenueRow[]>;
  findById(id: string): Promise<VenueRow | undefined>;
  insert(venue: InsertVenue): Promise<VenueRow>;
}

export class PostgresVenuesRepository implements VenuesRepository {
  constructor(private readonly db: Pool) {}

  async list(filters: ListVenuesFilters): Promise<VenueRow[]> {
    let sql = 'SELECT v.* FROM venues v WHERE 1 = 1';
    const params: unknown[] = [];

    if (filters.city !== undefined) {
      params.push(filters.city);
      sql += ` AND v.city = $${params.length}`;
    }

    params.push(filters.limit);
    sql += ` ORDER BY v.name LIMIT $${params.length}`;
    params.push(filters.offset);
    sql += ` OFFSET $${params.length}`;

    return translating(async () => (await this.db.query<VenueRow>(sql, params)).rows);
  }

  async findById(id: string): Promise<VenueRow | undefined> {
    return translating(
      async () =>
        (await this.db.query<VenueRow>('SELECT v.* FROM venues v WHERE v.id = $1', [id])).rows[0],
    );
  }

  async insert(venue: InsertVenue): Promise<VenueRow> {
    return translating(async () => {
      const result = await this.db.query<VenueRow>(
        `INSERT INTO venues (name, city, address, capacity)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [venue.name, venue.city, venue.address, venue.capacity],
      );

      const created = result.rows[0];
      if (created === undefined) {
        throw new Error('INSERT ... RETURNING returned no row.');
      }
      return created;
    });
  }
}

export const venuesRepository: VenuesRepository = new PostgresVenuesRepository(pool);
