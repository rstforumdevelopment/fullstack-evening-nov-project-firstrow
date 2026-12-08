import { z } from 'zod';
import type { EventRow, NewEventRow } from '../repositories/events.repository.js';

// WHAT COMES IN

const eventStatus = z.enum(['draft', 'on_sale', 'sold_out', 'cancelled']);

export const listEventsQuery = z.object({
  status: eventStatus.optional(),
  city: z.string().trim().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export const eventSlugParams = z.object({
  slug: z.string().trim().min(1),
});

export const createEventBody = z.object({
  venueId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional(),
  startsAt: z.iso.datetime(),
  priceCents: z.number().int().min(0),
  status: eventStatus.optional(),
});

// WHAT GOES OUT
// A DTO - Data Transfer Object.

export interface EventDto {
  slug: string;
  name: string;
  description: string;
  startsAt: string;
  priceCents: number;
  status: string;
  venue: {
    name: string;
    city: string;
  };
}

export function toEventDto(row: EventRow): EventDto {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    startsAt: row.starts_at.toISOString(),
    priceCents: row.price_cents,
    status: row.status,
    venue: {
      name: row.venue_name,
      city: row.venue_city,
    },
  };
}

export type NewEventDto = Omit<EventDto, 'venue'>;

export function toNewEventDto(row: NewEventRow): NewEventDto {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    startsAt: row.starts_at.toISOString(),
    priceCents: row.price_cents,
    status: row.status,
  };
}
