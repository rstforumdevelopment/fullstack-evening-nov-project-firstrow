import { z } from 'zod';
import { ValidationError } from '../errors/http-errors.js';

export function parse<T>(schema: z.ZodType<T>, value: unknown, what: string): T {
  const result = schema.safeParse(value);
  if (result.success) {
    return result.data;
  }

  const tree = z.treeifyError(result.error);
  const details = 'properties' in tree ? tree.properties : tree.errors;

  throw new ValidationError(`Invalid ${what}.`, details);
}
