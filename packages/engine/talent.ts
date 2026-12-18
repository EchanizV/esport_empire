import { ensureIdentity } from './identities';
import type { State, Player, Division } from './engine';
import { gameAvailable } from './engine';
import { countries, region, age, leagueOf, entry } from './ecosystem';
export type LadderProfile = {
    server: string;
    handle: string;
    score: number;
    games: number;
    wins: number;
    recent: number[];
    peak: number
};
export type ScoutReport = {
    playerId: string;
    divisionId: string;
    started: number;
    days: number;
    progress: number;
    rating: number;
    potential: number;
    status: 'active' | 'complete';
    scoutId?: string;
    scoutSkill?: number
};
export type TalentProfile = {
    mode: string;
    unit: string;
    roles: string[];
    rank: (score: number) => string;
    min: number;
    max: number
};
const roleGroups: Record<string, string[]> = {
    moba: ['Top', 'Jungle', 'Mid', 'Carry', 'Support'],
    dota: ['Carry', 'Mid', 'Offlane', 'Soft support', 'Hard support'],
    mobile: ['EXP', 'Jungle', 'Mid', 'Gold', 'Roam'],
    fps: ['Entry', 'Rifler', 'AWP', 'IGL', 'Support'],
    val: ['Duelist', 'Initiator', 'Controller', 'Sentinel', 'Flex'],
    r6: ['Entry', 'Support', 'Flex', 'Roamer', 'Anchor'],
    cod: ['Main AR', 'Flex', 'SMG', 'SMG'],
    hero: ['Tank', 'DPS', 'DPS', 'Support', 'Support'],
    rl: ['First man', 'Second man', 'Third man'],
    br: ['IGL', 'Fragger', 'Support', 'Flex'],
    race: ['Pilote'],
    fight: ['Combattant'],
    strategy: ['Joueur'],
    sport: ['Joueur'],
    skill: ['Joueur'],
    brawl: ['Aggro', 'Control', 'Support'],
    wow: ['Healer', 'DPS', 'DPS'],
    teamSport: ['Meneur', 'Arrière', 'Ailier', 'Ailier fort', 'Pivot'],
    hockey: ['Centre', 'Ailier gauche', 'Ailier droit', 'Défenseur', 'Défenseur', 'Gardien']
};
const roleKeys = [
    'moba',
    'dota',
    'moba',
    'mobile',
    'mobile',
    'moba',
    'fps',
    'val',
    'r6',
    'cod',
    'hero',
    'cod',
    'fps',
    'fps',
    'hero',
    'br',
    'br',
    'br',
    'br',
    'br',
    'br',
    'rl',
    'sport',
    'sport',
    'teamSport',
    'hockey',
    'sport',
    'race',
    'race',
    'race',
    'race',
    'race',
    'race',
    'fight',
    'fight',
    'fight',
    'fight',
    'fight',
    'fight',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'brawl',
    'wow',
    'skill',
    'skill',
    'strategy',
    'moba',
    'mobile',
    'moba',
    'moba',
    'cod',
    'hero',
    'skill',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'strategy',
    'fight',
    'fight',
    'fight',
    'fight',
    'fight',
    'strategy',
    'cod'
];
const ladderGroups: Record<string, {
    mode: string;
    unit: string;
    min: number;
    max: number;
    rank: (s: number) => string
}> = {
    lol: {
        mode: 'SoloQ',
        unit: 'LP (apex)',
        min: 0,
        max: 1800,
        rank: s => s >= 1100 ? 'Challenger' : s >= 700 ? 'Grandmaster' : s >= 300 ? 'Master' : s >= 120 ? 'Diamond' : 'Emerald'
    },
    val: {
        mode: 'Ranked',
        unit: 'RR (apex)',
        min: 0,
        max: 1100,
        rank: s => s >= 700 ? 'Radiant' : s >= 300 ? 'Immortal' : s >= 140 ? 'Ascendant' : 'Diamond'
    },
    cs: {
        mode: 'FACEIT simulé',
        unit: 'Elo',
        min: 800,
        max: 4300,
        rank: s => s >= 2000 ? 'Niveau 10' : s >= 1750 ? 'Niveau 9' : s >= 1530 ? 'Niveau 8' : 'Niveau 4–7'
    },
    rl: {
        mode: 'Classé 3v3',
        unit: 'MMR',
        min: 600,
        max: 2400,
        rank: s => s >= 1900 ? 'Supersonic Legend' : s >= 1500 ? 'Grand Champion' : s >= 1100 ? 'Champion' : 'Diamond'
    },
    dota: {
        mode: 'Ranked',
        unit: 'MMR',
        min: 1000,
        max: 13500,
        rank: s => s >= 6000 ? 'Immortal' : s >= 4600 ? 'Divine' : s >= 3400 ? 'Ancient' : 'Legend'
    },
    rank: {
        mode: 'Classement compétitif simulé',
        unit: 'Indice',
        min: 100,
        max: 3000,
        rank: s => s >= 2400 ? 'Élite' : s >= 1700 ? 'Expert' : s >= 1000 ? 'Avancé' : 'Amateur'
    },
    br: {
        mode: 'Classé / résultats de tournoi',
        unit: 'Points simulés',
        min: 100,
        max: 10000,
        rank: s => s >= 8000 ? 'Élite' : s >= 6000 ? 'Expert' : s >= 3500 ? 'Avancé' : 'Amateur'
    },
    race: {
        mode: 'Chronos / courses classées',
        unit: 'Indice pilote',
        min: 500,
        max: 8000,
        rank: s => s >= 6000 ? 'Élite' : s >= 4000 ? 'Expert' : 'Amateur'
    },
    iracing: { mode: 'Courses classées', unit: 'iRating', min: 500, max: 10000, rank: s => s >= 6500 ? 'Élite' : s >= 4000 ? 'Expert' : 'Amateur' },
    elo: { mode: 'Ladder', unit: 'Elo simulé', min: 800, max: 3200, rank: s => s >= 2500 ? 'Élite' : s >= 1900 ? 'Expert' : 'Amateur' },
    tft: {
        mode: 'Ranked',
        unit: 'LP (apex)',
        min: 0,
        max: 1800,
        rank: s => s >= 1100 ? 'Challenger' : s >= 700 ? 'Grandmaster' : s >= 300 ? 'Master' : 'Diamond / Emerald'
    },
    sc2: {
        mode: 'Ladder 1v1',
        unit: 'MMR',
        min: 1000,
        max: 7500,
        rank: s => s >= 6000 ? 'Grandmaster' : s >= 4500 ? 'Master' : s >= 3300 ? 'Diamond' : 'Platinum'
    },
    osu: {
        mode: 'Classement performance',
        unit: 'pp simulés',
        min: 500,
        max: 22000,
        rank: s => s >= 15000 ? 'Élite' : s >= 9000 ? 'Expert' : 'Amateur'
    },
    fgc: {
        mode: 'Ranked / circuit tournoi',
        unit: 'Indice de performance',
        min: 100,
        max: 3000,
        rank: s => s >= 2400 ? 'Élite' : s >= 1700 ? 'Expert' : 'Amateur'
    },
    brawl: { mode: 'Ranked / trophées', unit: 'Indice', min: 100, max: 3000, rank: s => s >= 2400 ? 'Élite' : s >= 1700 ? 'Expert' : 'Amateur' }
};
export function talentProfile(game: string): TalentProfile {
    const k = game === '0' ? 'lol' : game === '1' ? 'dota' : game === '6' ? 'cs' : game === '7' ? 'val' : game === '21' ? 'rl' : game === '29' ? 'iracing' : ['50', '40', '49', '58', '59'].includes(game) ? 'elo' : game === '43' ? 'tft' : ['39', '41', '60'].includes(game) ? 'sc2' : game === '48' ? 'osu' : (Number(game) >= 33 && Number(game) <= 38 || Number(game) >= 64 && Number(game) <= 68) ? 'fgc' : game === '46' ? 'brawl' : Number(game) >= 15 && Number(game) <= 20 ? 'br' : Number(game) >= 27 && Number(game) <= 32 ? 'race' : 'rank';
    const p = ladderGroups[k];
    let roles = roleGroups[roleKeys[Number(game)]] ?? ['Joueur'];
    if (game === '14') roles = ['Vanguard', 'Vanguard', 'Duelist', 'Duelist', 'Strategist', 'Strategist'];
    if (game === '13') roles = ['Scout', 'Scout', 'Soldier', 'Soldier', 'Demoman', 'Medic'];
    if (game === '15') roles = ['IGL', 'Fragger'];
    if (game === '53') roles = ['Frontline', 'Frontline', 'Carry', 'Carry', 'Support', 'Flex'];
    if (game === '54') roles = ['Tank', 'Carry', 'Flex', 'Support', 'Solo laner'];
    if (game === '55') roles = ['Slayer', 'Anchor', 'Support', 'Flex'];
    if (game === '69') roles = ['Attaquant'];
    return { ...p, roles };
}
export function serverFor(game: string, cc: string) {
    const c = countries.find(c => c.id === cc);
    if (!c) return 'International';
    if (game === '0') {
        if (['KR', 'CN', 'JP', 'TW', 'VN', 'PH', 'TH', 'SG', 'TR', 'RU', 'BR'].includes(cc)) return cc;
        if (c.rl === 'OCE') return 'OCE';
        if (c.rl === 'NA') return cc === 'MX' ? 'LAN' : 'NA';
        if (c.rl === 'SAM') return 'LAS';
        if (c.rl === 'MENA') return 'ME';
        return ['PL', 'CZ', 'SK', 'RO', 'HU', 'GR', 'RS', 'LT', 'FI'].includes(cc) ? 'EUNE' : 'EUW';
    }
    return ['6', '7', '8', '10', '15', '16', '21'].includes(game) ? region(game, cc) : c.rl;
}
const stems = [
    'Aven',
    'mori',
    'Kest',
    'Niv',
    'sora',
    'Lumen',
    'vex',
    'rilo',
    'Sable',
    'yori',
    'Eris',
    'kael',
    'nox',
    'Yuzu',
    'fenn',
    'Orin',
    'Mistral',
    'taro',
    'Haze',
    'sol',
    'Kite',
    'Rune',
    'Ivo',
    'Akio',
    'nari',
    'Tess',
    'Nilo',
    'Vela',
    'mika',
    'Senn',
    'Rook',
    'syl',
    'noa',
    'Ciel',
    'Haru',
    'Dusk',
    'Ari',
    'Lio',
    'kumo',
    'Wisp',
    'Ryn',
    'Orel',
    'Tide',
    'Nemi',
    'Vireo',
    'Zef',
    'kiri',
    'Fable',
    'Vail',
    'Miso',
    'Laz',
    'Frost',
    'Aster',
    'Oni',
    'Mavi',
    'Zuri',
    'Koa',
    'Nero',
    'Tavi',
    'Sumi',
    'Lyra',
    'Riven',
    'Kian',
    'Eko',
    'Rai',
    'Lyn',
    'Tenzu',
    'Piko',
    'Naru',
    'Rizo',
    'Tovi',
    'Aiko'
];
const ends = [
    '',
    'a',
    'en',
    'ix',
    'o',
    'u',
    's',
    'in',
    'on',
    'el',
    'y',
    'et',
    'is',
    'or',
    'i',
    'ei',
    'x',
    'q',
    'z',
    'lo',
    'ki',
    'ra',
    'mi',
    'ne',
    'us',
    'al',
    'yn',
    'io',
    'er',
    'ai'
];
const words = [
    'afterglow',
    'no signal',
    'blue hour',
    'winter sun',
    'low battery',
    'moonlit',
    'quiet storm',
    'peach tea',
    'paper plane',
    'late again',
    'small steps',
    'sleepwalker',
    'night shift',
    'soft reset',
    'no worries',
    'first light',
    'last train',
    'little cloud',
    'empty lane',
    'slow motion',
    'daybreak',
    'overcast',
    'offbeat',
    'northwind',
    'sundown',
    'hollow',
    'lucid',
    'silence',
    'orbit',
    'static'
];
const regional: Record<string, string[]> = {
    KR: ['Seo', 'Jin', 'Hyeon', 'Min', 'Yun', 'Jae', 'Hwan', 'Ryu', 'Dae', 'Jun', 'Seol', 'Bam', 'Han', 'Yeon'],
    CN: ['Xiao', 'Yun', 'Ming', 'Qiu', 'Lin', 'Yue', 'Feng', 'Chen', 'Ling', 'Bai', 'Mo', 'He', 'Shan'],
    JP: ['Yuki', 'Ren', 'Aoi', 'Hoshi', 'Suzu', 'Nagi', 'Haku', 'Kaze', 'Mizu', 'Saki', 'Tomo'],
    BR: ['Luz', 'Nuvem', 'Caju', 'Nino', 'Rafa', 'Vento', 'Davi', 'Lua', 'Breno'],
    FR: ['Plume', 'Silex', 'Brume', 'Loup', 'Azur', 'Ombre', 'Nacre', 'Malo', 'Lys']
};
export function rngFor(key: string) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++)h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    return () => {
        h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
        return h / 4294967296;
    };
}
export function nickname(p: Player, used: Set<string>) {
    const r = rngFor(p.id + ':' + p.nationality), pick = (arr: string[]) => arr[Math.floor(r() * arr.length)];
    const pool = regional[p.nationality];
    for (let i = 0; i < 500; i++) {
        let n = r() < .17 && pool ? pick(pool) + pick(ends) : pick(stems) + pick(ends);
        if (r() < .1) n = pick(words).replace(/ /g, '');
        if (r() < .35) n = n.toLowerCase();
        else if (r() < .08) n = n.toUpperCase();
        if (r() < .12) n = n.replace(/[aeio]/i, x => ({ a: '4', e: '3', i: '1', o: '0' }[x.toLowerCase()] ?? x));
        if (!used.has(n.toLowerCase())) {
            used.add(n.toLowerCase());
            return n;
        }
    }
    let n = '';
    do {
        n = pick(stems) + pick(ends) + pick(ends) + pick(ends);
    } while (used.has(n.toLowerCase()));
    used.add(n.toLowerCase());
    return n;
}
export function enrich(p: Player, used: Set<string>) {
    ensureIdentity(p);
    const r = rngFor(p.id + 'talent'), profile = talentProfile(p.game);
    if (!p.role) p.role = profile.roles[Math.floor(r() * profile.roles.length)];
    p.birthday ??= Math.floor(r() * 365);
    p.personality ??= ['Ambitieux', 'Discipliné', 'Créatif', 'Collectif', 'Réservé', 'Compétiteur'][Math.floor(r() * 6)];
    if (!p.ladder) {
        const skill = Math.max(.05, Math.min(.99, (p.rating - 30) / 70 + (r() - .5) * .25));
        const score = Math.round(profile.min + (profile.max - profile.min) * skill);
        const games = 80 + Math.floor(r() * 850);
        const wins = Math.round(games * (.46 + skill * .17));
        p.ladder = { server: serverFor(p.game, p.nationality), handle: p.name, score, games, wins, recent: [], peak: score };
    }
    if (/-\d+-\d+$/.test(p.name) || !p.name) p.name = nickname(p, used);
    else used.add(p.name.toLowerCase());
    if (p.ladder.handle === undefined || /-\d+-\d+$/.test(p.ladder.handle)) p.ladder.handle = p.name + (r() < .18 ? ' ' + ['diff', 'only', 'arc', 'v2'][Math.floor(r() * 4)] : '');
}
export function setupTalent(s: State) {
    s.scouting ??= [];
    s.shortlist ??= [];
    if ((s.talentVersion ?? 0) >= 1) return;
    const used = new Map<string, Set<string>>();
    for (const p of s.players) {
        if (!used.has(p.game)) used.set(p.game, new Set());
        enrich(p, used.get(p.game)!);
    }
    const servers = new Map<string, string[]>(), games = new Set(s.players.filter(p => gameAvailable(s, p.game)).map(p => p.game)), ids = new Set(s.players.map(p => p.id));
    for (const c of countries) {
        for (const game of games) {
            const key = game + '|' + serverFor(game, c.id);
            const cs = servers.get(key) ?? [];
            cs.push(c.id);
            servers.set(key, cs);
        }
    }
    for (const [key, cc] of servers) {
        const [game, server] = key.split('|');
        const r = rngFor(key + ':' + s.seed), profile = talentProfile(game);
        for (let i = 0; i < 10; i++) {
            const id = 'prospect-' + game + '-' + server + '-' + i;
            if (ids.has(id)) continue;
            const nat = cc[Math.floor(r() * cc.length)], rating = 38 + Math.floor(r() * 38), potential = Math.min(99, rating + 5 + Math.floor(r() * 35));
            const p = {
                id,
                name: '',
                game,
                rating,
                potential,
                club: '',
                salary: Math.max(500, Math.round((500 + rating * 12) * (countries.find(c => c.id === nat)?.cost ?? 1))),
                buyout: 0,
                until: 0,
                morale: 75,
                bonus: 0,
                signing: 0,
                nationality: nat,
                residence: region(game, nat),
                residenceSince: s.day,
                history: {},
                legalRegions: [region(game, nat)],
                currentLeague: '',
                age: 16 + Math.floor(r() * 6) - Math.floor((s.day - 1) / 365),
                loyalty: 25 + Math.floor(r() * 60),
                promise: 'none',
                promiseUntil: 0,
                role: profile.roles[i % profile.roles.length],
                divisionId: ''
            } as Player;
            enrich(p, used.get(game)!);
            const q = p.ladder!;
            q.score = Math.round(profile.min + (profile.max - profile.min) * (.28 + r() * .70));
            q.peak = q.score;
            q.server = server;
            q.handle = p.name;
            p.rookie = true;
            p.salary = rookieSalary(p);
            s.players.push(p);
        }
    }
    s.talentVersion = 1;
}
export function replenish(s: State) {
    const year = Math.floor((s.day - 1) / 365);
    const groups = new Map<string, Player[]>();
    for (const p of s.players) {
        if (!gameAvailable(s, p.game)) continue;
        const key = p.game + '|' + p.ladder?.server;
        const list = groups.get(key) ?? [];
        list.push(p);
        groups.set(key, list);
    }
    const used = new Map<string, Set<string>>();
    for (const p of s.players) {
        const names = used.get(p.game) ?? new Set<string>();
        names.add(p.name.toLowerCase());
        used.set(p.game, names);
    }
    for (const [key, list] of groups) {
        const id = 'newgen-' + year + '-' + key.replace('|', '-');
        if (s.players.some(p => p.id === id)) continue;
        const r = rngFor(id + ':' + s.seed), source = list[Math.floor(r() * list.length)], profile = talentProfile(source.game), rating = 38 + Math.floor(r() * 30), nat = source.nationality;
        const p: Player = {
            id,
            name: '',
            game: source.game,
            rating,
            potential: Math.min(99, rating + 15 + Math.floor(r() * 34)),
            club: '',
            salary: Math.max(500, Math.round((500 + rating * 12) * (countries.find(c => c.id === nat)?.cost ?? 1))),
            buyout: 0,
            until: 0,
            morale: 75,
            bonus: 0,
            signing: 0,
            nationality: nat,
            residence: region(source.game, nat),
            residenceSince: s.day,
            history: {},
            legalRegions: [region(source.game, nat)],
            currentLeague: '',
            age: 16 + Math.floor(r() * 5) - year,
            loyalty: 30 + Math.floor(r() * 60),
            promise: 'none',
            promiseUntil: 0,
            divisionId: '',
            role: profile.roles[Math.floor(r() * profile.roles.length)]
        };
        enrich(p, used.get(p.game)!);
        p.ladder!.server = source.ladder?.server ?? serverFor(p.game, nat);
        p.rookie = true;
        p.salary = rookieSalary(p);
        s.players.push(p);
    }
    s.news.unshift('Nouvelle génération : de nouveaux talents rejoignent les classements.');
    s.news = s.news.slice(0, 100);
}
export function tickTalent(s: State, rand: () => number) {
    if (s.day % 7 === 0 && s.director?.status !== 'unemployed') {
        for (const game of new Set(s.divisions.map(d => d.game))) expandLadder(s, game, 12);
    }
    if (s.day > 1 && (s.day - 1) % 365 === 0) replenish(s);
    for (const p of s.players) {
        const q = p.ladder;
        if (!q) continue;
        if (s.day % 3 === 0 && rand() < .72) {
            const count = 1 + Math.floor(rand() * 5);
            const profile = talentProfile(p.game);
            const expected = Math.max(.32, Math.min(.68, .53 + (p.rating - 60) / 200 - (q.score - profile.min) / (profile.max - profile.min) * .12));
            let delta = 0;
            for (let i = 0; i < count; i++) {
                const win = rand() < expected;
                q.games++;
                if (win) q.wins++;
                delta += (win ? 1 : -1) * (8 + Math.floor(rand() * 17));
            }
            q.score = Math.max(profile.min, Math.min(profile.max, q.score + delta));
            q.peak = Math.max(q.peak, q.score);
            q.recent = [...q.recent, delta].slice(-10);
        }
        if (s.day % 30 === 0 && age(s, p) < 24 && p.rating < p.potential && rand() < .30) p.rating++;
        if (s.day % 90 === 0 && age(s, p) > 32 && rand() < .25) p.rating = Math.max(30, p.rating - 1);
    }
    for (const report of s.scouting) {
        if (report.status !== 'active') continue;
        report.progress++;
        const p = s.players.find(p => p.id === report.playerId);
        if (!p) continue;
        if (report.progress >= report.days) {
            report.status = 'complete';
            const r = rngFor(p.id + ':' + report.started + ':' + report.days), err = Math.max(2, Math.round((report.days >= 14 ? 4 : report.days >= 7 ? 8 : 14) * (1 - ((report.scoutSkill ?? 60) - 60) / 100)));
            report.rating = Math.max(0, Math.min(100, p.rating + Math.round((r() - .5) * 2 * err)));
            report.potential = Math.max(report.rating, Math.min(100, p.potential + Math.round((r() - .5) * 2 * err)));
            s.news.unshift('Rapport de scouting disponible : ' + p.name);
            s.news = s.news.slice(0, 100);
        }
    }
}
export function scoutRange(s: State, p: Player, divisionId: string) {
    const report = s.scouting.filter(r => r.playerId === p.id && r.status === 'complete').sort((a, b) => b.started - a.started || b.days - a.days)[0];
    if (p.club === 'SELF') return { rating: String(p.rating), potential: 'Non confirmé', confidence: 'Interne' };
    if (!report) return { rating: '?', potential: '?', confidence: 'Non observé' };
    const err = Math.max(2, Math.round((report.days >= 14 ? 4 : report.days >= 7 ? 8 : 14) * (1 - ((report.scoutSkill ?? 60) - 60) / 100)));
    const range = (x: number) => `${Math.max(0, x - err)}–${Math.min(100, x + err)}`;
    return {
        rating: range(report.rating),
        potential: range(report.potential),
        confidence: report.days >= 14 ? 'Élevée' : report.days >= 7 ? 'Moyenne' : 'Faible'
    };
}
export function teamFor(s: State, p: Player) {
    return s.divisions.find(d => d.id === p.divisionId) ?? (!p.divisionId ? s.divisions.find(d => d.game === p.game) : undefined);
}
export function belongs(s: State, p: Player, d: Division) {
    return p.club === 'SELF' && p.game === d.game && teamFor(s, p)?.id === d.id;
}

// Generated profiles are persistent, never actual Riot accounts. Batch size is bounded per request.
export function rookieSalary(p: Player) {
    return Math.max(500, Math.round((350 + Math.max(0, p.rating - 45) * 12) * (countries.find(c => c.id === p.nationality)?.cost ?? 1) / 25) * 25);
}
export function starterTalent(s: State) {
    if (s.talentVersion === 2) return;
    for (const p of s.players) {
        if (p.club || p.identityKind === 'real' || p.id.startsWith('real-')) continue;
        if (/^(prospect-|newgen-|ladder-)/.test(p.id) || (/^\d+-\d+$/.test(p.id) && p.until === 0 && p.rating < 80)) {
            p.age = Math.max(p.age, 16 - Math.floor((s.day - 1 + (p.birthday ?? 0)) / 365));
            if (p.until === 0) {
                p.salary = Math.min(p.salary, rookieSalary(p));
                p.rookie = true;
            } else p.rookie = false;
        }
    }
    for (const a of s.season?.sport?.academy ?? []) {
        if (a.status === 'training' || a.status === 'ready') {
            const p = a.player;
            if (p.identityKind !== 'real' && !p.club) p.age = Math.max(p.age, 16 - Math.floor((s.day - 1 + (p.birthday ?? 0)) / 365));
        }
    }
    s.talentVersion = 2;
}
export function expandLadder(s: State, game: string, count: number, server = '') {
    if (!gameAvailable(s, game) || !s.players.some(p => p.game === game)) throw Error('Discipline indisponible');
    if (!Number.isSafeInteger(count) || count < 1 || count > 250) throw Error('Lot invalide');
    const pool = countries.filter(c => !server || serverFor(game, c.id) === server);
    if (!pool.length) throw Error('Serveur inconnu');
    const used = new Set(s.players.filter(p => p.game === game).map(p => p.name.toLowerCase()));
    const ids = new Set(s.players.map(p => p.id));
    const profile = talentProfile(game);
    let i = s.ladderSerial ?? 0;
    for (let n = 0; n < count; n++) {
        let id: string;
        do {
            id = 'ladder-' + game + '-' + (++i);
        } while (ids.has(id));
        const r = rngFor(id + ':' + s.seed), nat = pool[Math.floor(r() * pool.length)].id, rating = 35 + Math.floor(r() * 43);
        const p: Player = {
            id,
            name: '',
            game,
            rating,
            potential: Math.min(99, rating + 8 + Math.floor(r() * 30)),
            club: '',
            salary: 500,
            buyout: 0,
            until: 0,
            morale: 75,
            bonus: 0,
            signing: 0,
            nationality: nat,
            residence: region(game, nat),
            residenceSince: s.day,
            history: {},
            legalRegions: [region(game, nat)],
            currentLeague: '',
            age: 16 + Math.floor(r() * 8) - Math.floor((s.day - 1) / 365),
            loyalty: 35 + Math.floor(r() * 45),
            promise: 'none',
            promiseUntil: 0,
            divisionId: '',
            role: profile.roles[n % profile.roles.length],
            rookie: true
        };
        p.salary = rookieSalary(p);
        enrich(p, used);
        s.players.push(p);
    }
    s.ladderSerial = i;
}
