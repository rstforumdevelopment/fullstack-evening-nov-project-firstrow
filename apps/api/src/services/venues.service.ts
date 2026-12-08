import type { VenueRow, VenuesRepository } from '../repositories/venues.repository.js';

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

export class VenuesService {
  constructor(private readonly venues: VenuesRepository) {}

  async list(filters: ListVenuesFilters): Promise<VenueRow[]> {
    return this.venues.list({
      city: filters.city,
      limit: filters.limit ?? DEFAULT_LIMIT,
      offset: filters.offset ?? 0,
    });
  }

  async findById(id: string): Promise<VenueRow | undefined> {
    return this.venues.findById(id);
  }

  async create(input: CreateVenueInput): Promise<VenueRow> {
    return this.venues.insert(input);
  }
}
