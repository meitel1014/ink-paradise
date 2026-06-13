import { resolve } from 'path';
import type { NodeCG } from './nodecg';
import { loadTeamIndex } from './teamsLoader';
import { loadGuestSet } from './guestsLoader';
import { fetchMatchResults, loadDotEnv } from './sheetsLoader';
import { calculateRankings } from './rankingCalculator';

export default (nodecg: NodeCG) => {
  const log = new nodecg.Logger('extension');
  log.info('=====Extension is running=====');

  // __dirname = <bundle>/extension → 1 つ上がバンドルルート
  const bundlePath = resolve(__dirname, '..');

  const rankingRep = nodecg.Replicant('ranking', { defaultValue: [] });
  const lastLoadedAtRep = nodecg.Replicant('lastLoadedAt', { defaultValue: null });

  const env = loadDotEnv(bundlePath);
  const sheetId = env.GOOGLE_SHEET_ID ?? process.env.GOOGLE_SHEET_ID ?? '';
  const apiKey = env.GOOGLE_API_KEY ?? process.env.GOOGLE_API_KEY ?? '';

  if (!sheetId || !apiKey) {
    log.warn('GOOGLE_SHEET_ID / GOOGLE_API_KEY が .env に未設定です。順位表は空になります。');
  }

  async function reload(): Promise<void> {
    const teamIndex = loadTeamIndex(`${bundlePath}/data`);
    const guestSet = loadGuestSet(`${bundlePath}/data`);
    const results = sheetId && apiKey ? await fetchMatchResults(sheetId, apiKey) : [];
    const { ranking, warnings } = calculateRankings(results, teamIndex, guestSet);
    rankingRep.value = ranking;
    lastLoadedAtRep.value = new Date().toISOString();
    log.info(
      `Rankings updated: ${ranking.length} players, ${results.length} match results`,
    );
    for (const w of warnings) log.warn(w.message);
  }

  reload().catch((err: Error) => {
    log.error('Initial reload failed:', err.message);
  });

  nodecg.listenFor('reloadRankings', (_, ack) => {
    reload()
      .then(() => {
        if (ack && !ack.handled) ack(null, { success: true });
      })
      .catch((err: Error) => {
        log.error('Reload failed:', err.message);
        if (ack && !ack.handled) ack(null, { success: false, error: err.message });
      });
  });
};
