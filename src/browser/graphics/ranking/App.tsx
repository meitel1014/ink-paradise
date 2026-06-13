import { useReplicant } from '../../hooks/useReplicant';
import './style.css';

const TOP_N = 12;

export function RankingGraphic() {
  const [ranking] = useReplicant('ranking');

  const top = (ranking ?? []).filter((r) => !r.isGuest).slice(0, TOP_N);
  // 常に 12 枠表示（足りなければ空セル）
  const slots = Array.from({ length: TOP_N }, (_, i) => top[i] ?? null);

  return (
    <div className="ranking-overlay">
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
