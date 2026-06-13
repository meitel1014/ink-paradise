import { z } from 'zod';

export const rankingEntrySchema = z.object({
  rank: z.number().nullable(),
  playerName: z.string(),
  points: z.number(),
  isGuest: z.boolean(),
});

export const rankingSchema = z.array(rankingEntrySchema).default([]);

export type RankingEntry = z.infer<typeof rankingEntrySchema>;
export type Ranking = z.infer<typeof rankingSchema>;
