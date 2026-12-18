import { PrismaClient } from '@prisma/client';
import { providerImage, resolveLeague, leagueTargets } from '../packages/engine/real-media';
const db = new PrismaClient();
const token = process.env.PANDASCORE_TOKEN?.trim();
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
async function page(n: number) {
    const u = new URL('https://api.pandascore.co/lol/leagues');
    u.searchParams.set('page[size]', '100');
    u.searchParams.set('page[number]', String(n));
    for (let retry = 0; retry < 5; retry++) {
        const r = await fetch(u, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
        if (r.status === 429 || r.status >= 500) {
            const sec = Number(r.headers.get('retry-after') ?? 2 ** retry);
            await wait(Math.max(1000, Math.min(120000, sec * 1000 || 1000)));
            continue;
        }
        if (!r.ok) throw Error(`PandaScore HTTP ${r.status} (page ${n})`);
        const rows = await r.json();
        if (!Array.isArray(rows)) throw Error('Réponse API inattendue');
        await wait(400);
        return rows;
    }
    throw Error('API indisponible après 5 tentatives');
}
async function main() {
    if (!token) throw Error('PANDASCORE_TOKEN absent');
    const all: any[] = [];
    let complete = false;
    for (let n = 1; n <= 50; n++) {
        const rows = await page(n);
        all.push(...rows);
        if (rows.length < 100) {
            complete = true;
            break;
        }
    }
    if (!complete) throw Error('Catalogue incomplet : aucune association écrite');
    console.log(`${all.length} ligues retournées par PandaScore`);
    let synced = 0;
    for (const t of leagueTargets) {
        const v = resolveLeague(all, t.aliases);
        if (!v) {
            console.warn(`${t.id}: aucun résultat unique pour ${t.aliases.join(', ')}`);
            continue;
        }
        const imageUrl = providerImage(v.image_url);
        if (!imageUrl) {
            console.warn(`${t.id}: image absente ou URL non autorisée (ligue ${v.id})`);
            continue;
        }
        const data = { providerId: v.id, name: v.name, imageUrl, verifiedAt: new Date() };
        await db.realLeagueMedia.upsert({ where: { leagueId: t.id }, create: { leagueId: t.id, ...data }, update: data });
        synced++;
        console.log(`${t.id}: ${v.name} (#${v.id}) synchronisée`);
    }
    console.log(`${synced}/${leagueTargets.length} logos de ligues synchronisés`);
    if (!synced) process.exitCode = 2;
}
main().catch(e => {
    console.error(e instanceof Error ? e.message : 'Erreur de synchronisation');
    process.exitCode = 1;
}).finally(() => db.$disconnect());
