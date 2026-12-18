/** Read-only PandaScore roster snapshot. Never writes to PostgreSQL or career files. */
import { previewRoster } from '../packages/engine/roster-preview';
import { documentedNames } from '../packages/engine/club-catalog';
import { leagues } from '../packages/engine/ecosystem';
import { writeFile, mkdir } from 'node:fs/promises';

const paths: Record<string, string> = { '0': 'lol', '6': 'csgo', '7': 'valorant' };
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
async function getPage(path: string, name: string, page: number, token: string): Promise<unknown[]> {
    const url = new URL(`https://api.pandascore.co/${path}/teams`);
    url.searchParams.set('search[name]', name);
    url.searchParams.set('page[size]', '100');
    url.searchParams.set('page[number]', String(page));
    for (let attempt = 0; attempt < 4; attempt++) {
        const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(30000) });
        if (response.status === 429 || response.status >= 500) {
            await sleep(Math.min(60000, Math.max(1000, (Number(response.headers.get('retry-after')) || 2 ** attempt) * 1000)));
            continue;
        }
        if (!response.ok) throw Error(`PandaScore HTTP ${response.status}`);
        const rows: unknown = await response.json();
        if (!Array.isArray(rows)) throw Error('Format de réponse inattendu');
        await sleep(400);
        return rows;
    }
    throw Error('PandaScore indisponible ou limite de requêtes atteinte');
}
async function main() {
    const leagueId = process.argv[2];
    const league = leagues.find(l => l.id === leagueId);
    if (!league || !paths[league.game]) throw Error('Indiquez un championnat pris en charge : lckcl, prime, vct-EMEA, cs-ranked-EU…');
    const token = process.env.PANDASCORE_TOKEN?.trim();
    if (!token) throw Error('PANDASCORE_TOKEN absent');
    const teams = [];
    for (const name of documentedNames(league)) {
        const rows: unknown[] = [];
        for (let page = 1; page <= 10; page++) {
            const result = await getPage(paths[league.game], name, page, token);
            rows.push(...result);
            if (result.length < 100) break;
            if (page === 10) throw Error('Pagination incomplète, aucune publication du rapport');
        }
        teams.push(previewRoster(rows, name));
    }
    await mkdir('data/roster-previews', { recursive: true });
    const file = `data/roster-previews/${league.id}.json`;
    await writeFile(file, JSON.stringify({ league: league.id, observedAt: new Date().toISOString(), provider: 'PandaScore', status: 'unverified-current-snapshot', teams }, null, 2) + '\n');
    console.log(`${file}: ${teams.length} dossiers à examiner, aucune modification des sauvegardes.`);
}
main().catch(error => { console.error(String(error)); process.exitCode = 1; });
