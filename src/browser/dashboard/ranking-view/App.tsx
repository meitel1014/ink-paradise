import { useReplicant } from '../../hooks/useReplicant';
import './style.css';

export function App() {
  const [ranking] = useReplicant('ranking');
  const [lastLoadedAt] = useReplicant('lastLoadedAt');

  return (
    <div className="container">
      <div className="header">
        <span className="title">順位表</span>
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
              <tr
                key={r.playerName}
                className={[i < 12 ? 'top' : '', r.isGuest ? 'guest' : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                <td className="rank-col">{r.rank ?? '-'}</td>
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
