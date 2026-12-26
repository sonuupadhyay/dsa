import type { NextFunction, Request, Response } from 'express';
import { type AnyZodObject, ZodError, type ZodIssue } from 'zod';
import { AppError } from '../utils/appError.js';

export function validate(schema: AnyZodObject) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = (await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })) as {
        body?: Request['body'];
        query?: Request['query'];
        params?: Request['params'];
      };
      if (parsed.body !== undefined) req.body = parsed.body;
      if (parsed.query !== undefined) req.query = parsed.query;
      if (parsed.params !== undefined) req.params = parsed.params;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const fields = error.issues.map((issue: ZodIssue) => ({
          path: issue.path.slice(1).join('.') || issue.path.join('.'),
          message: issue.message,
        }));
        next(new AppError(400, 'VALIDATION_ERROR', 'Please check your input fields.', fields));
        return;
      }
      next(error);
    }
  };
}
