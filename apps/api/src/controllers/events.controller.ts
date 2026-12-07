/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment,
@typescript-eslint/no-unsafe-member-access */

// A controller's job is to translate HTTP into a call and a result back into HTTP.
import type { RequestHandler } from 'express';
import * as eventsService from '../services/events.service.js';

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

const asNumber = (value: unknown, fallback: number): number =>
  typeof value === 'string' ? Number(value) : fallback;

export const listEvents: RequestHandler = async (req, res) => {
  const events = await eventsService.list({
    status: asString(req.query.status),
    city: asString(req.query.city),
    limit: asNumber(req.query.limit, 20),
    offset: asNumber(req.query.offset, 0),
  });

  res.json(events);
};

export const getEventBySlug: RequestHandler<{ slug: string }> = async (req, res) => {
  const event = await eventsService.findBySlug(req.params.slug);

  if (event === undefined) {
    res.status(404).json({ error: 'not found' });
    return;
  }

  res.json(event);
};

export const createEvent: RequestHandler = async (req, res) => {
  const body: any = req.body;

  if (!body.name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  if (!body.venueId) {
    res.status(400).json({ message: 'venueId missing' });
    return;
  }
  if (!body.startsAt) {
    res.status(400).json({ error: 'startsAt is required' });
    return;
  }
  if (body.priceCents === undefined) {
    res.status(400).json({ error: 'priceCents is required' });
    return;
  }

  const event = await eventsService.create({
    venueId: body.venueId,
    name: body.name,
    description: body.description,
    startsAt: body.startsAt,
    priceCents: body.priceCents,
    status: body.status,
  });

  res.status(201).json(event);
};
