import { z } from 'zod';

export const blockSchema = z.enum(['A', 'B']);
export type Block = z.infer<typeof blockSchema>;

export const rankingEntrySchema = z.object({
  rank: z.number(),
  playerName: z.string(),
  points: z.number(),
});

export const rankingSchema = z.array(rankingEntrySchema).default([]);

export type RankingEntry = z.infer<typeof rankingEntrySchema>;
export type Ranking = z.infer<typeof rankingSchema>;
