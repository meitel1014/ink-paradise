import { useReplicant } from '../../hooks/useReplicant';
import './style.css';
import bgA from '../../../../resources/A_ranking.png';
import bgB from '../../../../resources/B_ranking.png';

const TOP_N = 8;

export function RankingGraphic() {
  const [selectedBlock] = useReplicant('selectedBlock');
  const [rankingA] = useReplicant('rankingA');
  const [rankingB] = useReplicant('rankingB');

  const ranking = selectedBlock === 'B' ? rankingB : rankingA;
  const top = (ranking ?? []).slice(0, TOP_N);
  // 常に 8 枠表示（足りなければ空セル）
  const slots = Array.from({ length: TOP_N }, (_, i) => top[i] ?? null);

  const bgImage = selectedBlock === 'B' ? bgB : bgA;

  return (
    <div
      className="ranking-overlay"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="ranking-grid">
        {slots.map((entry, i) => (
          <div key={i} className="ranking-cell">
            {entry && (
              <>
                <span className="rank">{entry.rank}</span>
                <span className="player-name">{entry.playerName}</span>
                <span className="points">{entry.points}勝</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
