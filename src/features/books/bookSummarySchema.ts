import { z } from 'zod';

/** Zod schema for a stored BookSummary (favourites, recently viewed). */
export const bookSummarySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  author: z.string(),
  coverId: z.number().optional(),
  firstPublishYear: z.number().optional(),
});
