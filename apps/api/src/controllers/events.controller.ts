import type { RequestHandler } from 'express';
import type { EventsService } from '../services/events.service.js';
import {
  createEventBody,
  eventSlugParams,
  listEventsQuery,
  toEventDto,
  toNewEventDto,
} from '../contracts/events.contract.js';
import { parse } from '../contracts/parse.js';
import { NotFoundError } from '../errors/http-errors.js';

export interface EventsController {
  list: RequestHandler;
  getBySlug: RequestHandler<{ slug: string }>;
  create: RequestHandler;
}

export function createEventsController(events: EventsService): EventsController {
  return {
    list: async (req, res) => {
      const query = parse(listEventsQuery, req.query, 'query parameters');
      const found = await events.list(query);

      res.json(found.map(toEventDto));
    },
    getBySlug: async (req, res) => {
      const { slug } = parse(eventSlugParams, req.params, 'path');
      const event = await events.findBySlug(slug);

      if (event === undefined) {
        throw new NotFoundError('Event', slug);
      }

      res.json(toEventDto(event));
    },
    create: async (req, res) => {
      const input = parse(createEventBody, req.body, 'request body');
      const event = await events.create(input);

      res.status(201).json(toNewEventDto(event));
    },
  };
}
