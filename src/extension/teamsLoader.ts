import { readFileSync } from 'fs';
import { join } from 'path';

/** 1 行: 試合番号 / チーム名 / プレイヤー1-4 */
export interface TeamRow {
  matchNumber: number;
  teamName: string; // 例: "チームA"
  players: string[];
}

/** matchNumber -> teamLetter("A".."F") -> players[] */
export type TeamIndex = Map<number, Map<string, string[]>>;

function parseCSV(content: string): string[][] {
  return content
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => line.split(','));
}

/** 「チームA」→「A」 */
export function teamLetterOf(teamName: string): string | null {
  const m = teamName.match(/チーム([A-Za-z0-9]+)/);
  return m ? m[1].toUpperCase() : null;
}

export function loadTeamIndex(dataDir: string): TeamIndex {
  const fileName = 'チーム情報.csv';
  const rows = parseCSV(readFileSync(join(dataDir, fileName), 'utf8')).slice(1);
  const teamRows = rows
    .filter((r) => r.length >= 6 && !isNaN(Number(r[0].trim())))
    .map((r) => ({
      matchNumber: Number(r[0].trim()),
      teamName: r[1].trim(),
      players: [r[2], r[3], r[4], r[5]].map((s) => s.trim()).filter((s) => s.length > 0),
    }));

  const byMatch = new Map<number, Map<string, string[]>>();
  for (const row of teamRows) {
    const letter = teamLetterOf(row.teamName);
    if (!letter) continue;
    if (!byMatch.has(row.matchNumber)) byMatch.set(row.matchNumber, new Map());
    byMatch.get(row.matchNumber)!.set(letter, row.players);
  }
  return byMatch;
}
