import type { Block, Ranking } from '../schemas';
import type { MatchResult } from './sheetsLoader';
import type { TeamIndex } from './teamsLoader';

export interface CalcWarning {
  message: string;
}

export interface CalcOutput {
  rankingA: Ranking;
  rankingB: Ranking;
  warnings: CalcWarning[];
}

function buildBlockRanking(
  block: Block,
  results: MatchResult[],
  teamIndex: TeamIndex,
  warnings: CalcWarning[],
): Ranking {
  const points = new Map<string, number>();
  const firstSeenOrder = new Map<string, number>();
  let order = 0;

  // そのブロックに登録されている全プレイヤーを 0 点で初期化（未参加者も表示に出せる）
  for (const [, teams] of teamIndex[block]) {
    for (const [, players] of teams) {
      for (const p of players) {
        if (!points.has(p)) {
          points.set(p, 0);
          firstSeenOrder.set(p, order++);
        }
      }
    }
  }

  for (const r of results) {
    if (r.block !== block) continue;
    const matchTeams = teamIndex[block].get(r.matchNumber);
    if (!matchTeams) {
      warnings.push({
        message: `${block}ブロック: 試合 ${r.matchNumber} のチーム情報がCSVに存在しません`,
      });
      continue;
    }
    const addScore = (letter: string, wins: number) => {
      const players = matchTeams.get(letter);
      if (!players) {
        warnings.push({
          message: `${block}ブロック 試合${r.matchNumber}: チーム${letter} がCSVに存在しません`,
        });
        return;
      }
      for (const p of players) {
        points.set(p, (points.get(p) ?? 0) + wins);
        if (!firstSeenOrder.has(p)) firstSeenOrder.set(p, order++);
      }
    };
    addScore(r.alphaTeamLetter, r.alphaWins);
    addScore(r.bravoTeamLetter, r.bravoWins);
  }

  const sorted = [...points.entries()]
    .map(([playerName, pts]) => ({ playerName, points: pts }))
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      // 同点時は CSV 初出現順で安定ソート
      return (firstSeenOrder.get(a.playerName) ?? 0) - (firstSeenOrder.get(b.playerName) ?? 0);
    });

  // 同率順位を付与（Standard Competition Ranking: 1,2,2,5,...）
  let currentRank = 1;
  return sorted.map((entry, i) => {
    if (i > 0 && entry.points !== sorted[i - 1].points) {
      currentRank = i + 1;
    }
    return { rank: currentRank, ...entry };
  });
}

export function calculateRankings(
  results: MatchResult[],
  teamIndex: TeamIndex,
): CalcOutput {
  const warnings: CalcWarning[] = [];
  return {
    rankingA: buildBlockRanking('A', results, teamIndex, warnings),
    rankingB: buildBlockRanking('B', results, teamIndex, warnings),
    warnings,
  };
}
