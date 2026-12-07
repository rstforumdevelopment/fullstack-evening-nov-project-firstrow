import { DatabaseError } from 'pg';
import type { AppError } from '../errors/app-error.js';
import { ConflictError, ValidationError } from '../errors/http-errors.js';

const BY_CONSTRAINT: Record<string, () => AppError> = {
  // 23505 — unique_violation
  events_slug_key: () => new ConflictError('An event with that name already exists.'),
  venues_name_city_key: () => new ConflictError('That venue already exists in that city.'),

  // 23503 — foreign_key_violation
  events_venue_id_fkey: () => new ValidationError('That venue does not exist.'),

  // 23514 — check_violation
  events_name_check: () => new ValidationError('An event needs a name.'),
  events_slug_check: () =>
    new ValidationError('That name cannot be turned into a usable web address.'),
  events_price_cents_check: () => new ValidationError('Price cannot be negative.'),
  events_status_check: () => new ValidationError('That is not a valid event status.'),
  venues_name_check: () => new ValidationError('A venue needs a name.'),
  venues_city_check: () => new ValidationError('A venue needs a city.'),
  venues_capacity_check: () => new ValidationError('Capacity must be greater than zero.'),
};

export function toAppError(error: unknown): AppError | undefined {
  if (!(error instanceof DatabaseError)) {
    return undefined;
  }
  if (error.constraint === undefined) {
    return undefined;
  }
  return BY_CONSTRAINT[error.constraint]?.();
}

export async function translating<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    const translated = toAppError(error);
    if (translated === undefined) {
      throw error;
    }

    throw Object.assign(translated, { cause: error });
  }
}
