import type { Express } from 'express';
import { pool } from './db/postgres.js';
import { PostgresEventsRepository } from './repositories/events.repository.js';
import { PostgresVenuesRepository } from './repositories/venues.repository.js';
import { EventsService } from './services/events.service.js';
import { VenuesService } from './services/venues.service.js';
import { createEventsController } from './controllers/events.controller.js';
import { createVenuesController } from './controllers/venues.controller.js';
import { createEventsRouter } from './routes/events.route.js';
import { createVenuesRouter } from './routes/venues.route.js';
import { createApp } from './app.js';

export function buildApp(): Express {
  // Storage
  const eventsRepository = new PostgresEventsRepository(pool);
  const venuesRepository = new PostgresVenuesRepository(pool);

  // Rules
  const eventsService = new EventsService(eventsRepository);
  const venuesService = new VenuesService(venuesRepository);

  // HTTP
  const eventsController = createEventsController(eventsService);
  const venuesController = createVenuesController(venuesService);

  return createApp({
    events: createEventsRouter(eventsController),
    venues: createVenuesRouter(venuesController),
  });
}
