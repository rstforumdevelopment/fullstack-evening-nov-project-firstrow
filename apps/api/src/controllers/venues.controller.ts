import type { RequestHandler } from 'express';
import { parse } from '../contracts/parse.js';
import {
  createVenueBody,
  listVenuesQuery,
  toVenueDto,
  venueIdParams,
} from '../contracts/venues.contract.js';
import { NotFoundError } from '../errors/http-errors.js';
import type { VenuesService } from '../services/venues.service.js';

export interface VenuesController {
  list: RequestHandler;
  getById: RequestHandler<{ id: string }>;
  create: RequestHandler;
}

export function createVenuesController(venues: VenuesService): VenuesController {
  return {
    list: async (req, res) => {
      const query = parse(listVenuesQuery, req.query, 'query parameters');
      const found = await venues.list(query);

      res.json(found.map(toVenueDto));
    },

    getById: async (req, res) => {
      const { id } = parse(venueIdParams, req.params, 'path');
      const venue = await venues.findById(String(id));

      if (venue === undefined) {
        throw new NotFoundError('Venue', String(id));
      }

      res.json(toVenueDto(venue));
    },

    create: async (req, res) => {
      const input = parse(createVenueBody, req.body, 'request body');
      const venue = await venues.create(input);

      res.status(201).json(toVenueDto(venue));
    },
  };
}
