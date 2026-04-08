import { useState } from 'react';
import './style.css';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function App() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string>('');

  const handleReload = async () => {
    setStatus('loading');
    setMessage('読み込み中...');
    try {
      const result = await nodecg.sendMessage('reloadRankings');
      if (result?.success) {
        setStatus('success');
        setMessage('✓ 順位表を更新しました');
      } else {
        setStatus('error');
        setMessage(`エラー: ${result?.error ?? 'unknown'}`);
      }
    } catch (err) {
      setStatus('error');
      setMessage(`エラー: ${(err as Error).message}`);
    }
  };

  return (
    <div className="container">
      <p className="hint">
        Google フォームの回答シートを再読み込みし、順位表を更新します。
      </p>
      <button
        type="button"
        className={`reload-button reload-button--${status}`}
        onClick={handleReload}
        disabled={status === 'loading'}
      >
        順位表を更新
      </button>
      {message && <span className={`status status--${status}`}>{message}</span>}
    </div>
  );
}
