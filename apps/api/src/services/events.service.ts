import type { EventRow, EventsRepository, NewEventRow } from '../repositories/events.repository.js';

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

const DEFAULT_LIMIT = 20;

const DEFAULT_STATUS = 'draft';

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export class EventsService {
  constructor(private readonly events: EventsRepository) {}

  async list(filters: ListEventsFilters): Promise<EventRow[]> {
    return this.events.list({
      status: filters.status,
      city: filters.city,
      limit: filters.limit ?? DEFAULT_LIMIT,
      offset: filters.offset ?? 0,
    });
  }

  async findBySlug(slug: string): Promise<EventRow | undefined> {
    return this.events.findBySlug(slug);
  }

  async create(input: CreateEventInput): Promise<NewEventRow> {
    return this.events.insert({
      venue_id: input.venueId,
      slug: slugify(input.name),
      name: input.name,
      description: input.description ?? '',
      starts_at: input.startsAt,
      price_cents: input.priceCents,
      status: input.status ?? DEFAULT_STATUS,
    });
  }
}
