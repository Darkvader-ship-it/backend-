import type { NextFunction, Request, Response } from 'express';
import type Joi from 'joi';
import { AppError } from '@/middleware/error.middleware';
import { sanitizeDeep } from '@/utils/sanitize';

/** Top-level fields that reach handlers exactly as sent, unsanitized (#327). */
export const DEFAULT_RAW_BODY_FIELDS: readonly string[] = [
  'password',
  'currentPassword',
  'newPassword',
];

/**
 * Validates and normalizes `req.body` against a Joi schema. Unknown keys are
 * stripped, all errors are reported together, and text is sanitized of
 * markup and control characters. Fields listed in `rawFields` (passwords by
 * default) are passed through unchanged, because they are compared exactly.
 */
export const validateBody =
  (schema: Joi.ObjectSchema, rawFields: readonly string[] = DEFAULT_RAW_BODY_FIELDS) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const { value, error } = schema.validate(req.body ?? {}, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });
    if (error) {
      const details = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
      return next(new AppError('Validation failed', 400, true, details));
    }
    // Raw fields are never rewritten; everything else is sanitized.
    const sanitized: Record<string, unknown> = {};
    const raw: Record<string, unknown> = {};
    for (const [key, field] of Object.entries(value as Record<string, unknown>)) {
      if (rawFields.includes(key)) {
        if (field !== undefined) raw[key] = field;
      } else {
        sanitized[key] = field;
      }
    }
    req.body = { ...sanitizeDeep(sanitized), ...raw };
    next();
  };

/**
 * Validates and normalizes `req.query` against a Joi schema. Unknown keys are
 * stripped, all errors are reported together, and text is sanitized of
 * markup and control characters.
 */
export const validateQuery =
  (schema: Joi.ObjectSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const { value, error } = schema.validate(req.query ?? {}, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });
    if (error) {
      const details = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
      return next(new AppError('Validation failed', 400, true, details));
    }
    req.query = sanitizeDeep(value) as Request['query'];
    next();
  };
