import '@/browser/global.css';
import { createRoot } from 'react-dom/client';
import { RankingGraphic } from './App';

const root = createRoot(document.getElementById('root')!);
root.render(<RankingGraphic />);
