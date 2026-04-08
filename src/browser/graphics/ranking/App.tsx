import { useReplicant } from '../../hooks/useReplicant';
import './style.css';

const TOP_N = 8;

export function RankingGraphic() {
  const [selectedBlock] = useReplicant('selectedBlock');
  const [rankingA] = useReplicant('rankingA');
  const [rankingB] = useReplicant('rankingB');

  const ranking = selectedBlock === 'B' ? rankingB : rankingA;
  const top = (ranking ?? []).slice(0, TOP_N);
  // 常に 8 枠表示（足りなければ空セル）
  const slots = Array.from({ length: TOP_N }, (_, i) => top[i] ?? null);

  return (
    <div className="ranking-overlay">
      <div className="ranking-grid">
        {slots.map((entry, i) => (
          <div key={i} className="ranking-cell">
            {entry && (
              <>
                <span className="player-name">{entry.playerName}</span>
                <span className="points">{entry.points}pt</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
