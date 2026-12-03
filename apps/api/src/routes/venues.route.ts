import { Router } from 'express';
import { createVenue, getVenueById, listVenues } from '../controllers/venues.controller.js';

export const venuesRouter: Router = Router();

// GET /venues?city=Mumbai&limit=20&offset=0
venuesRouter.get('/', listVenues);

// GET /venues/:id
venuesRouter.get('/:id', getVenueById);

// POST /venues
venuesRouter.post('/', createVenue);
