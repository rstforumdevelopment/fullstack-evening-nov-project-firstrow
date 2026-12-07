/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment,
@typescript-eslint/no-unsafe-member-access */

import type { RequestHandler } from 'express';
import * as venuesService from '../services/venues.service.js';

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

const asNumber = (value: unknown, fallback: number): number =>
  typeof value === 'string' ? Number(value) : fallback;

export const listVenues: RequestHandler = async (req, res) => {
  const venues = await venuesService.list({
    city: asString(req.query.city),
    limit: asNumber(req.query.limit, 20),
    offset: asNumber(req.query.offset, 0),
  });

  res.json(venues);
};

export const getVenueById: RequestHandler<{ id: string }> = async (req, res) => {
  const venue = await venuesService.findById(req.params.id);

  if (venue === undefined) {
    res.status(404).json({ error: 'not found' });
    return;
  }

  res.json(venue);
};

export const createVenue: RequestHandler = async (req, res) => {
  const body: any = req.body;

  if (!body.name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  if (!body.city) {
    res.status(400).json({ message: 'city missing' });
    return;
  }
  if (!body.address) {
    res.status(400).json({ error: 'address is required' });
    return;
  }
  if (body.capacity === undefined) {
    res.status(400).json({ error: 'capacity is required' });
    return;
  }

  const venue = await venuesService.create({
    name: body.name,
    city: body.city,
    address: body.address,
    capacity: body.capacity,
  });

  res.status(201).json(venue);
};
