import { readFileSync } from 'fs';
import { join } from 'path';

/** フォーム回答 1 行 */
export interface MatchResult {
  matchNumber: number; // 1..5
  alphaTeamLetter: string; // "A", "C", "E"
  bravoTeamLetter: string; // "B", "D", "F"
  alphaWins: number; // 0..3
  bravoWins: number; // 0..3
}

/** .env を最低限パースする（外部依存なしで簡易処理） */
export function loadDotEnv(rootDir: string): Record<string, string> {
  try {
    const content = readFileSync(join(rootDir, '.env'), 'utf8');
    const out: Record<string, string> = {};
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

function parseMatchNumber(raw: string): number | null {
  const m = raw.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

/** "A vs B" → ["A","B"] */
function parsePair(raw: string): [string, string] | null {
  const m = raw.match(/([A-Za-z])\s*vs\s*([A-Za-z])/i);
  return m ? [m[1].toUpperCase(), m[2].toUpperCase()] : null;
}

/**
 * フォーム回答シートから試合結果を取得する。
 *
 * 想定列（シート 1 枚目・先頭行ヘッダ）:
 *   A: タイムスタンプ
 *   B: 何試合目
 *   C: どのチームの対戦
 *   D: アルファチームの取得本数
 *
 * シートが「リンクを知っている全員が閲覧可」にされていないと API キー認証は 403 になる。
 */
export async function fetchMatchResults(
  sheetId: string,
  apiKey: string,
): Promise<MatchResult[]> {
  const range = 'A:D';
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}` +
    `/values/${encodeURIComponent(range)}?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Google Sheets API ${res.status}: ${body.slice(0, 200)}`);
  }
  const json = (await res.json()) as { values?: string[][] };
  const rows = json.values ?? [];
  if (rows.length <= 1) return [];

  const results: MatchResult[] = [];
  for (const row of rows.slice(1)) {
    // row: [timestamp, matchNumber, pair, alphaWins]
    if (row.length < 4) continue;
    const matchNumber = parseMatchNumber(row[1] ?? '');
    const pair = parsePair(row[2] ?? '');
    const alphaWins = Number((row[3] ?? '').trim());
    if (!matchNumber || !pair) continue;
    if (!Number.isFinite(alphaWins) || alphaWins < 0 || alphaWins > 3) continue;
    results.push({
      matchNumber,
      alphaTeamLetter: pair[0],
      bravoTeamLetter: pair[1],
      alphaWins,
      bravoWins: 3 - alphaWins,
    });
  }
  return results;
}
