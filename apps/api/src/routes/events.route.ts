import { Router } from 'express';
import type { EventsController } from '../controllers/events.controller.js';

export function createEventsRouter(events: EventsController): Router {
  const router = Router();

  router.get('/', events.list);
  router.get('/:slug', events.getBySlug);
  router.post('/', events.create);

  return router;
}
