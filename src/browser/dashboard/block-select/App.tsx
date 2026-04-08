import { useReplicant } from '../../hooks/useReplicant';
import type { Block } from '../../../schemas';
import './style.css';

const BLOCKS: Block[] = ['A', 'B'];

export function App() {
  const [selectedBlock, setSelectedBlock] = useReplicant('selectedBlock');

  return (
    <div className="container">
      <span className="section-title">表示するブロック</span>
      <div className="block-row">
        {BLOCKS.map((b) => (
          <button
            key={b}
            type="button"
            className={`block-button${selectedBlock === b ? ' block-button--active' : ''}`}
            onClick={() => setSelectedBlock(b)}
          >
            {b}ブロック
          </button>
        ))}
      </div>
    </div>
  );
}
