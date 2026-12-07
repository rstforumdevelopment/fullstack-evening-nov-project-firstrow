import { venuesRepository, type VenueRow } from '../repositories/venues.repository.js';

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
  return venuesRepository.list({
    city: filters.city,
    limit: filters.limit ?? DEFAULT_LIMIT,
    offset: filters.offset ?? 0,
  });
}

export async function findById(id: string): Promise<VenueRow | undefined> {
  return venuesRepository.findById(id);
}

export async function create(input: CreateVenueInput): Promise<VenueRow> {
  return venuesRepository.insert(input);
}
