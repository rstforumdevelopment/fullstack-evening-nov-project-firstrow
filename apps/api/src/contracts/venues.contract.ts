import { z } from 'zod';
import type { VenueRow } from '../repositories/venues.repository.js';

// WHAT COMES IN

export const listVenuesQuery = z.object({
  city: z.string().trim().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export const venueIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

export const createVenueBody = z.object({
  name: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(100),
  address: z.string().trim().min(1).max(500),
  capacity: z.number().int().positive(),
});

// WHAT GOES OUT

export interface VenueDto {
  id: number;
  name: string;
  city: string;
  address: string;
  capacity: number;
}

export function toVenueDto(row: VenueRow): VenueDto {
  return {
    id: Number(row.id),
    name: row.name,
    city: row.city,
    address: row.address,
    capacity: row.capacity,
  };
}
