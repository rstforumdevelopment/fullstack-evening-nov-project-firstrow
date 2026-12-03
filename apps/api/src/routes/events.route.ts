import { Router } from 'express';
import { createEvent, getEventBySlug, listEvents } from '../controllers/events.controller.js';

export const eventsRouter: Router = Router();

// GET /events?status=on_sale&city=London&limit=20&offset=0
eventsRouter.get('/', listEvents);

// GET /events/:slug
eventsRouter.get('/:slug', getEventBySlug);

// POST /events
eventsRouter.post('/', createEvent);
