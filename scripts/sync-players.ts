import { providerImage, safeProviderText, resolvePlayer } from '../packages/engine/real-media';
import { PrismaClient } from '@prisma/client';
import { realClubs } from '../packages/engine/real-data';
import { identityAlias, realIdentities } from '../packages/engine/real-identities';
import { validBirthday, documentedBirthdays } from '../packages/engine/biography';
const db = new PrismaClient();
const games: Record<string, string> = {
    '0': 'lol',
    '1': 'dota2',
    '6': 'csgo',
    '7': 'valorant',
    '8': 'r6siege',
    '9': 'cod',
    '10': 'ow',
    '15': 'fortnite',
    '16': 'apexlegends',
    '17': 'pubg',
    '21': 'rl',
    '22': 'fifa',
    '43': 'tft',
    '46': 'brawlstars',
    '51': 'wildrift',
    '39': 'starcraft-2'
};
const token = process.env.PANDASCORE_TOKEN?.trim();
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
function text(v: unknown): string | null {
    return typeof v === 'string' && v.trim() ? v.trim() : null;
}
function norm(v: string) {
    return v.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
async function page(path: string, alias: string, n: number) {
    const url = new URL(`https://api.pandascore.co/${path}/players`);
    url.searchParams.set('search[name]', alias);
    url.searchParams.set('page[size]', '100');
    url.searchParams.set('page[number]', String(n));
    for (let retry = 0; retry < 5; retry++) {
        const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
        if (r.status === 429 || r.status >= 500) {
            const seconds = Number(r.headers.get('retry-after') ?? (2 ** retry));
            await wait(Math.min(120000, Math.max(1000, seconds * 1000 || 1000)));
            continue;
        }
        if (!r.ok) throw Error(`PandaScore HTTP ${r.status} (${path})`);
        const rows = await r.json();
        if (!Array.isArray(rows)) throw Error('Réponse inattendue');
        await wait(400);
        return rows;
    }
    throw Error('Limite API ou indisponibilité persistante');
}
async function main() {
    if (!token) throw Error('PANDASCORE_TOKEN absent');
    const targets = new Map<string, {
        game: string;
        alias: string;
        country: string;
        team: string
    }>();
    for (const c of realClubs) for (const t of c.teams) t.players.forEach((alias, i) => targets.set(`real-${t.game}-${identityAlias(alias)}-`, { game: t.game, alias, country: t.nationalities[i], team: t.name }));
    let ok = 0, missing = 0, unsupported = 0;
    for (const [key, t] of targets) {
        const path = games[t.game];
        if (!path) {
            unsupported++;
            continue;
        }
        const old = await db.realPlayerBiography.findUnique({ where: { identityKey: key } });
        let candidates: any[] = [];
        try {
            for (let n = 1; n <= 20; n++) {
                const rows = await page(path, t.alias, n);
                candidates.push(...rows.filter(p => typeof p.name === 'string' && identityAlias(p.name) === identityAlias(t.alias)));
                if (rows.length < 100) break;
                if (n === 20) throw Error('Pagination incomplète');
            }
        } catch (e) {
            if (String(e).includes('HTTP 401') || String(e).includes('Limite API')) throw e;
            console.warn(key, String(e));
            missing++;
            continue;
        }
        candidates = [...new Map(candidates.map(p => [p.id, p])).values()];
        const known = realIdentities[key];
        const match = resolvePlayer(candidates, { alias: t.alias, country: t.country, name: known?.name, team: t.team, providerId: old?.providerId });
        if (!match) {
            console.warn('Non résolu / ambigu:', key);
            missing++;
            continue;
        }
        const p = match as any, first = text(p.first_name), last = text(p.last_name), birthday = validBirthday(p.birthday) ? p.birthday : null;
        if ((old?.birthday && birthday && old.birthday !== birthday) || (documentedBirthdays[key] && birthday && birthday !== documentedBirthdays[key].birthday)) {
            console.warn('Date contradictoire:', key);
            missing++;
            continue;
        }
        const data = {
            providerId: p.id,
            imageUrl: providerImage(p.image_url) ?? old?.imageUrl ?? null,
            teamName: safeProviderText(p.current_team?.name) ?? null,
            teamImageUrl: providerImage(p.current_team?.image_url),
            providerRole: safeProviderText(p.role),
            name: known?.name ?? (first && last ? `${first} ${last}` : old?.name ?? null),
            birthday: documentedBirthdays[key]?.birthday ?? birthday ?? old?.birthday ?? null,
            nationality: t.country,
            source: `https://api.pandascore.co/players/${p.id}`,
            verifiedAt: new Date()
        };
        try {
            await db.realPlayerBiography.upsert({ where: { identityKey: key }, create: { identityKey: key, ...data }, update: data });
            ok++;
        } catch {
            console.warn('Identifiant fournisseur déjà associé ou erreur BD:', key);
            missing++;
        }
    }
    console.log(JSON.stringify({ total: targets.size, synchronises: ok, nonResolus: missing, nonCouverts: unsupported }));
}
main().catch(e => {
    console.error(e instanceof Error ? e.message : 'Erreur de synchronisation');
    process.exitCode = 1;
}).finally(() => db.$disconnect());
