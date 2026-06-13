import type { Ranking } from '../schemas';
import type { MatchResult } from './sheetsLoader';
import type { TeamIndex } from './teamsLoader';

export interface CalcWarning {
  message: string;
}

export interface CalcOutput {
  ranking: Ranking;
  warnings: CalcWarning[];
}

function buildRanking(
  results: MatchResult[],
  teamIndex: TeamIndex,
  guestSet: Set<string>,
  warnings: CalcWarning[],
): Ranking {
  const points = new Map<string, number>();
  const firstSeenOrder = new Map<string, number>();
  let order = 0;

  // CSVに登録されている全プレイヤーを 0 点で初期化（未参加者も表示に出せる）
  for (const [, teams] of teamIndex) {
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
    const matchTeams = teamIndex.get(r.matchNumber);
    if (!matchTeams) {
      warnings.push({
        message: `試合 ${r.matchNumber} のチーム情報がCSVに存在しません`,
      });
      continue;
    }
    const addScore = (letter: string, wins: number) => {
      const players = matchTeams.get(letter);
      if (!players) {
        warnings.push({
          message: `試合${r.matchNumber}: チーム${letter} がCSVに存在しません`,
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
  // ゲストは順位カウントの対象外とし、rank は null にする
  let currentRank = 0;
  let rankedCount = 0;
  let prevPoints: number | null = null;
  return sorted.map((entry) => {
    const isGuest = guestSet.has(entry.playerName);
    if (isGuest) {
      return { rank: null, isGuest, ...entry };
    }
    if (prevPoints === null || entry.points !== prevPoints) {
      currentRank = rankedCount + 1;
    }
    rankedCount++;
    prevPoints = entry.points;
    return { rank: currentRank, isGuest, ...entry };
  });
}

export function calculateRankings(
  results: MatchResult[],
  teamIndex: TeamIndex,
  guestSet: Set<string>,
): CalcOutput {
  const warnings: CalcWarning[] = [];
  return {
    ranking: buildRanking(results, teamIndex, guestSet, warnings),
    warnings,
  };
}
