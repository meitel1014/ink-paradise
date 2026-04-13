import { useReplicant } from '../../hooks/useReplicant';
import './style.css';

export function App() {
  const [selectedBlock] = useReplicant('selectedBlock');
  const [rankingA] = useReplicant('rankingA');
  const [rankingB] = useReplicant('rankingB');
  const [lastLoadedAt] = useReplicant('lastLoadedAt');

  const ranking = selectedBlock === 'B' ? rankingB : rankingA;
  const blockLabel = selectedBlock ?? 'A';

  return (
    <div className="container">
      <div className="header">
        <span className="title">{blockLabel}ブロック 順位表</span>
        {lastLoadedAt && (
          <span className="updated">更新: {new Date(lastLoadedAt).toLocaleTimeString()}</span>
        )}
      </div>

      {!ranking || ranking.length === 0 ? (
        <span className="no-data">データなし</span>
      ) : (
        <table className="rankings-table">
          <thead>
            <tr>
              <th className="rank-col">順位</th>
              <th>プレイヤー</th>
              <th className="points-col">勝ち点</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((r, i) => (
              <tr key={r.playerName} className={i < 8 ? 'top' : ''}>
                <td className="rank-col">{r.rank}</td>
                <td>{r.playerName}</td>
                <td className="points-col">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
