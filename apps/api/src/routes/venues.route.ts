import { Router } from 'express';
import type { VenuesController } from '../controllers/venues.controller.js';

export function createVenuesRouter(venues: VenuesController): Router {
  const router = Router();

  router.get('/', venues.list);
  router.get('/:id', venues.getById);
  router.post('/', venues.create);

  return router;
}
