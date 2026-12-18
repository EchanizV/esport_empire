import { clubNameKey } from './club-catalog';
import { calendarProfile, weeklyFocus, officialLiveResult } from './next-generation';
import { synergyBonus } from './club-experience';
import { performanceContext } from './performance-context';
import { gameModel, weightedSkill } from './game-model';
import { lockerMatchBonus } from './locker-room';
import { displayTeamName } from './treasury';
import { fatigue, performancePlan } from './community';
import {
    setupSport,
    matchPlan,
    makeDraft,
    styleEdge,
    matchFormat,
    mapPools,
    type Sport,
    type Draft,
    type MatchEvent
} from './sport';
import { gain as gainAudience } from './marketing';
import { staffSkill } from './staff';
import type { InboxMessage, MessageData } from './messages';
import { disciplines, type State, type Player, type Division } from './engine';
import { leagueOf, findLeague, lineup, age, isLocal, leagues, leagueSize, selectEligibleLineup } from './ecosystem';
import { belongs } from './talent';
import { tacticalBonus, seedLeague } from './world';
export type Match = {
    draft?: Draft;
    timeline?: MatchEvent[];
    id: string;
    day: number;
    league: string;
    game: string;
    home: string;
    away: string;
    homeName: string;
    awayName: string;
    status: 'played' | 'forfeit' | 'scheduled';
    score: [number, number];
    units: {
        name: string;
        home: number;
        away: number;
        detail: string
    }[];
    players: {
        id: string;
        team: string;
        pick: string;
        stats: Record<string, number>
    }[]
};
export type Attributes = {
    mechanics: number;
    macro: number;
    communication: number;
    clutch: number;
    adaptability: number;
    specialties: Record<string, number>
};
export type Trophy = {
    day: number;
    name: string;
    game: string;
    winner: string;
    mvp: string
};
export type Lobby = {
    day: number;
    league: string;
    game: string;
    results: {
        id: string;
        name: string;
        place: number;
        kills: number;
        points: number;
        valid: boolean
    }[]
};
export type Playoff = {
    id: string;
    teamId: string;
    game: string;
    league: string;
    start: number;
    teams: string[];
    finalists: string[];
    winner: string;
    status: 'semifinal' | 'complete'
};
export type EventBracket = {
    regions?: Record<string, string>;
    round?: string[];
    nextDay?: number;
    id: string;
    name: string;
    game: string;
    teamId: string;
    start: number;
    teams: string[];
    finalists: string[];
    winner: string;
    status: string
};
export type Season = {
    customCompetitions?: import('./custom-competitions').CustomCompetition[];
    records?: Trophy[];
    lobbies?: Lobby[];
    playoffs?: Playoff[];
    sport?: Sport;
    events: EventBracket[];
    matches: Match[];
    history: Record<string, {
        day: number;
        club: string;
        league: string;
        salary: number
    }[]>;
    attributes: Record<string, Attributes>;
    plans: Record<string, string>;
    picks: Record<string, string>;
    meta: Record<string, {
        day: number;
        favored: string
    }>;
    inbox: InboxMessage[];
    pendingMessages?: {
        text: string;
        data: MessageData
    }[];
    lastNews: string[];
    honours: {
        day: number;
        team: string;
        league: string;
        rank: number
    }[];
    circuitNames: Record<string, string>
};
const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
function hash(s: string) {
    let n = 2166136261;
    for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
}
function rng(s: string) {
    let n = hash(s);
    return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export function pool(game: string, role = '') {
    if (game === '0' || game === '51') {
        const roles: Record<string, string[]> = {
            Top: ['Aatrox', 'Gnar', 'Ornn', 'Camille', 'Renekton', 'Jax'],
            Jungle: ['Lee Sin', 'Vi', 'Sejuani', 'Viego', 'Wukong', 'Xin Zhao'],
            Mid: ['Ahri', 'Orianna', 'Azir', 'Syndra', 'Taliyah', 'Sylas'],
            ADC: ['Jinx', 'Kai’Sa', 'Ezreal', 'Varus', 'Xayah', 'Caitlyn'],
            Support: ['Nautilus', 'Rakan', 'Leona', 'Braum', 'Lulu', 'Thresh']
        };
        return roles[role] ?? Object.values(roles).flat();
    }
    if (game === '7') return ['Jett', 'Raze', 'Omen', 'Sova', 'Killjoy', 'Cypher', 'Breach', 'Viper', 'Skye', 'Fade', 'Astra', 'KAY/O'];
    if (game === '6') return ['Mirage', 'Inferno', 'Nuke', 'Ancient', 'Dust II', 'Anubis', 'Train'];
    if (game === '21') return ['Rotation', 'Aerial', 'Defense', 'Passing', 'Boost control'];
    const f = disciplines.find(g => g.id === game)?.family;
    return f === 'MOBA' ? ['Lane', 'Teamfight', 'Objectives', 'Draft', 'Vision'] : f === 'FPS' ? ['Aim', 'Utility', 'Entry', 'Defense', 'Retake'] : f === 'BR' ? ['Drop', 'Rotation', 'Loot', 'Position', 'Endgame'] : f === 'RACE' ? ['Qualifying', 'Race pace', 'Consistency', 'Overtaking'] : f === 'FIGHT' ? ['Neutral', 'Punish', 'Defense', 'Execution'] : ['Execution', 'Strategy', 'Adaptation', 'Consistency'];
}
export function attributes(s: State, p: Player): Attributes {
    const r = rng(p.id + 'attributes'), v = () => clamp(p.rating + (r() - .5) * 24);
    return s.season?.attributes[p.id] ?? {
        mechanics: v(),
        macro: v(),
        communication: v(),
        clutch: v(),
        adaptability: v(),
        specialties: Object.fromEntries(pool(p.game, p.role).map(x => [x, v()]))
    };
}
export function setupSeason(s: State) {
    if (s.season) {
        s.season.events ??= [];
        s.season.records ??= [];
        s.season.lobbies ??= [];
        s.season.playoffs ??= [];
        setupSport(s);
        return;
    }
    s.season = {
        events: [],
        records: [],
        lobbies: [],
        playoffs: [],
        matches: [],
        history: {},
        attributes: {},
        plans: {},
        picks: {},
        meta: {},
        inbox: [],
        lastNews: [],
        honours: [],
        circuitNames: {}
    };
    setupSport(s);
    capture(s);
}
export function capture(s: State) {
    const x = s.season!;
    for (const p of s.players) {
        const a = x.history[p.id] ??= [], last = a[a.length - 1];
        if (!last || last.club !== p.club || last.league !== p.currentLeague || last.salary !== p.salary) {
            a.push({ day: s.day, club: p.club, league: p.currentLeague, salary: p.salary });
            x.history[p.id] = a;
        }
    }
    const old = x.lastNews;
    let count = s.news.length;
    for (let i = 0; i < s.news.length; i++)if (old.length && s.news[i] === old[0] && s.news.slice(i, i + Math.min(3, old.length)).every((n, j) => n === old[j])) {
        count = i;
        break;
    }
    for (const text of s.news.slice(0, count).reverse()) {
        const i = x.pendingMessages?.findIndex(m => m.text === text) ?? -1;
        const data = i >= 0 ? x.pendingMessages!.splice(i, 1)[0].data : undefined;
        x.inbox.unshift({
            id: 'msg-' + s.day + '-' + x.inbox.length + '-' + hash(text),
            day: s.day,
            text,
            read: false,
            club: s.name,
            country: s.country,
            ...(data ? { data } : {})
        });
    }
    x.pendingMessages = [];
    x.lastNews = [...s.news];
}
export const trainingPlans = ['repos', 'mécaniques', 'macro', 'communication', 'clutch', 'spécialisation', 'équilibré'];
function team(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    if (!d) throw Error('Équipe inconnue');
    return d;
}
function text(v: any) {
    if (typeof v !== 'string' || !v.trim() || v.length > 80) throw Error('Texte invalide');
    return v.trim();
}
function num(v: any, min: number, max: number) {
    if (!Number.isInteger(v) || v < min || v > max) throw Error('Valeur invalide');
    return v as number;
}
export function seasonAction(s: State, a: any) {
    const x = s.season!;
    switch (a.type) {
        case 'training-plan':
            {
                const d = team(s, a.teamId);
                if (!trainingPlans.includes(a.plan)) throw Error('Plan inconnu');
                x.plans[d.id] = a.plan;
                return true;
            }
        case 'specialty':
            {
                const d = team(s, a.teamId), p = s.players.find(p => p.id === a.id && belongs(s, p, d));
                if (!p || !pool(p.game, p.role).includes(a.pick)) throw Error('Spécialité invalide');
                x.picks[p.id] = a.pick;
                return true;
            }
        case 'inbox-read':
            {
                for (const m of x.inbox) if (a.id === m.id || a.id === 'all') m.read = true;
                return true;
            }
        case 'edit-player':
            {
                const p = s.players.find(p => p.id === a.id);
                if (!p) throw Error('Joueur inconnu');
                p.name = text(a.name);
                if (a.fullName !== undefined) {
                    if (typeof a.fullName !== 'string' || a.fullName.length > 120) throw Error('Identité invalide');
                    p.fullName = a.fullName.trim() || undefined;
                }
                p.rating = num(a.rating, 1, 99);
                p.potential = num(a.potential, p.rating, 99);
                delete x.attributes[p.id];
                return true;
            }
        case 'edit-club':
            {
                const c = s.world!.clubs.find(c => c.id === a.id);
                if (!c) throw Error('Club inconnu');
                const name = text(a.name);
                if (clubNameKey(name) !== clubNameKey(c.name)) {
                    if (s.world!.clubs.some(other => other.id !== c.id && other.game === c.game && clubNameKey(other.name) === clubNameKey(name))) throw Error('Ce nom est déjà utilisé dans cette discipline');
                    if (s.divisions.some(d => d.game === c.game && clubNameKey(d.name === 'Équipe principale' ? s.name : d.name) === clubNameKey(name))) throw Error('Ce nom appartient à votre organisation');
                    c.nameKind = 'custom';
                }
                c.name = name;
                c.reputation = num(a.reputation, 0, 100);
                if (a.cash !== undefined) c.cash = num(a.cash, 0, 100000000);
                if (a.strategy !== undefined) {
                    if (!['formation', 'performance', 'rentabilité'].includes(a.strategy)) throw Error('Stratégie inconnue');
                    c.strategy = a.strategy;
                }
                for (const d of s.divisions) {
                    const index = d.opponentIds?.indexOf(c.id) ?? -1;
                    if (index >= 0 && d.opponents[index]) d.opponents[index].name = c.name;
                }
                for (const event of x.customCompetitions ?? []) if (event.status === 'scheduled' || event.status === 'active') {
                    const row = event.teams.find(t => t.id === c.id);
                    if (row) row.name = c.name;
                }
                return true;
            }
        case 'edit-coach':
            {
                const c = s.world!.coaches.find(c => c.id === a.id);
                if (!c) throw Error('Coach inconnu');
                c.name = text(a.name);
                c.tactics = num(a.tactics, 0, 100);
                c.development = num(a.development, 0, 100);
                c.management = num(a.management, 0, 100);
                return true;
            }
        case 'edit-circuit':
            {
                const d = team(s, a.teamId);
                x.circuitNames[d.league] = text(a.name);
                if (a.age !== undefined && a.minLocal !== undefined) {
                    const size = disciplines.find(g => g.id === d.game)!.size;
                    d.customRules = { league: d.league, name: x.circuitNames[d.league], age: num(a.age, 13, 35), minLocal: num(a.minLocal, 0, size) };
                }
                return true;
            }
        default:
            return false;
    }
}
function roster(s: State, id: string, game: string) {
    const d = s.divisions.find(d => d.id === id), size = disciplines.find(g => g.id === game)!.size;
    if (d) return lineup(s, d, size);
    const c = s.world!.clubs.find(c => c.id === id);
    if (!c?.active) return [];
    const l = findLeague(c.league, game, c.country), ps = s.players.filter(p => p.club === id && p.game === game && p.until > s.day && (!l || age(s, p) >= l.age));
    return l ? selectEligibleLineup(ps, l, game, size) : ps.sort((a, b) => b.rating - a.rating).slice(0, size);
}
function name(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    return d ? displayTeamName(s, d.name === 'Équipe principale' ? s.name : d.name, d.id) : s.world!.clubs.find(c => c.id === id)?.name ?? id;
}
export function roundPairs(ids: string[], round: number) {
    const a = [...ids];
    if (a.length % 2) a.push('BYE');
    const n = a.length - 1;
    if (n < 1) return [] as [string, string][];
    const fixed = a.shift()!, rot = ((round % n) + n) % n;
    const ring = [...a.slice(rot), ...a.slice(0, rot)];
    const b = [fixed, ...ring];
    return Array.from({ length: b.length / 2 }, (_, i) => [b[i], b[b.length - 1 - i]] as [string, string]).filter(p => !p.includes('BYE'));
}
export function play(s: State, game: string, league: string, a: string, b: string, bestOf?: 1 | 3 | 5): Match {
    const r = rng(`${s.seed}:${s.day}:${league}:${a}:${b}`), g = disciplines.find(g => g.id === game)!, size = g.size, pa = roster(s, a, game), pb = roster(s, b, game), family = g.family;
    const m: Match = {
        id: `${s.day}:${league}:${a}:${b}`,
        day: s.day,
        league,
        game,
        home: a,
        away: b,
        homeName: name(s, a),
        awayName: name(s, b),
        status: 'played',
        score: [0, 0],
        units: [],
        players: [],
        timeline: []
    };
    if (pa.length !== size || pb.length !== size) {
        m.status = 'forfeit';
        m.score = pa.length === size ? [1, 0] : pb.length === size ? [0, 1] : [0, 0];
        return m;
    }
    const plans = [matchPlan(s, a, game), matchPlan(s, b, game)] as const, draft = m.draft = makeDraft(game, ...plans), banned = new Set(game === '0' || game === '51' ? [...draft.homeBan, ...draft.awayBan] : []), choices = new Set<string>();
    for (const [id, ps, plan] of [[a, pa, plans[0]], [b, pb, plans[1]]] as const) {
        for (const p of ps) {
            const options = pool(game, p.role), preferred = s.season!.picks[p.id], ordered = [...options].sort((a, b) => (attributes(s, p).specialties[b] ?? 0) - (attributes(s, p).specialties[a] ?? 0));
            const unique = game === '0' || game === '51' || game === '7', key = (x: string) => (game === '7' ? id : '') + x, allowed = (x: string) => options.includes(x) && !banned.has(x) && (!unique || !choices.has(key(x)));
            const pick = [preferred, plan.prefer, ...ordered].find(x => x && allowed(x)) ?? ((game === '0' || game === '51') ? pool(game).find(x => !banned.has(x) && !choices.has(key(x))) : undefined) ?? ordered.find(x => !banned.has(x)) ?? ordered[0];
            choices.add(key(pick));
            m.players.push({ id: p.id, team: id, pick, stats: {} });
        }
    }
    const strength = (ps: Player[], id: string, map?: string, phase = 0) => {
        const d = s.divisions.find(d => d.id === id);
        return ps.reduce((v, p) => {
            const at = attributes(s, p), pick = map && game === '6' ? map : m.players.find(x => x.id === p.id)?.pick ?? '';
            return v - fatigue(s, p) * .10 + performanceContext(game, p, fatigue(s, p), id === a ? plans[0].style : plans[1].style, phase) + p.rating * .64 + weightedSkill(game, at) * .21 + (at.specialties[pick] ?? p.rating) * .15 + (s.season!.meta[game]?.favored === pick ? 2 : 0);
        }, 0) / size + (d ? (performancePlan(s, d)?.focus === 'team' ? 1 : 0) + tacticalBonus(s, d) + lockerMatchBonus(s, d, ps) + synergyBonus(s, ps) + (d.training - 50) * .2 + (s.recruitment!.cohesion[d.id] ?? 0) * .2 : 0);
    };
    const actorWeight = new Map([...pa, ...pb].map(p => [p.id, p.rating + weightedSkill(game, attributes(s, p))]));
    const edge = styleEdge(plans[0].style, plans[1].style), rounds = bestOf ?? matchFormat(game, family, league), need = Math.floor(rounds / 2) + 1;
    const chance = (delta: number, scale: number) => Math.max(.08, Math.min(.92, .5 + delta / (scale * gameModel(game).scale / 90)));
    for (let i = 0; i < rounds && m.score[0] < need && m.score[1] < need; i++) {
        const map = draft.maps[i], delta = strength(pa, a, map, i / Math.max(1, rounds - 1)) - strength(pb, b, map, i / Math.max(1, rounds - 1)) + edge + Math.max(-4, Math.min(4, (m.score[0] - m.score[1]) * 1.5)), unit = map ?? (family === 'MOBA' ? 'Partie ' : family === 'SPORT' ? 'Match ' : 'Manche ') + (i + 1);
        let h = 0, v = 0, detail = '', control = 0, economy = 0;
        const event = (t: string, home: boolean, text: string) => {
            const index = m.timeline!.length, team = home ? a : b, players = home ? pa : pb;
            const actor = players.slice().sort((x, y) => {
                const weight = (p: Player) => (actorWeight.get(p.id) ?? p.rating * 2) + (hash(m.id + ':' + index + ':' + p.id) % 60);
                return weight(y) - weight(x);
            })[0];
            const zones = family === 'MOBA' ? ['Top', 'Rivière', 'Mid', 'Bot', 'Base'] : family === 'FPS' ? ['A', 'Mid', 'B'] : family === 'SPORT' ? ['Attaque', 'Milieu', 'Défense'] : family === 'RACE' ? ['Secteur 1', 'Secteur 2', 'Secteur 3'] : ['Centre', 'Flanc', 'Zone finale'];
            const zone = /base/i.test(text) ? 'Base' : /dragon|baron|roshan|tortue|lord/i.test(text) ? 'Rivière' : zones[hash(unit + ':' + t) % zones.length];
            m.timeline!.push({
                at: unit + ' · ' + t,
                team,
                text,
                actorId: actor?.id,
                zone,
                score: [h, v],
                phase: family === 'FPS' ? (h + v <= 12 ? 'Première mi-temps' : h + v <= 24 ? 'Seconde mi-temps' : 'Prolongation') : family === 'MOBA' ? (t === 'Fin' ? 'Fin' : Number.parseInt(t) <= 10 ? 'Early game' : Number.parseInt(t) <= 20 ? 'Mid game' : 'Late game') : family === 'SPORT' ? 'Séquence offensive' : family === 'RACE' || family === 'FIGHT' || family === 'STRATEGY' ? t : 'Phase décisive',
                kind: family === 'FPS' ? 'round' : family === 'MOBA' ? 'objective' : family === 'SPORT' ? 'goal' : 'action',
                ...(family === 'FPS' ? { economy: [Math.max(0, 3 + economy), Math.max(0, 3 - economy)] as [number, number] } : {}),
                ...(family === 'MOBA' ? { control } : {}),
                momentum: Math.max(-100, Math.min(100, (home ? 1 : -1) * 10 + (m.timeline!.at(-1)?.momentum ?? 0)))
            });
        };
        if (family === 'FPS' && (game === '6' || game === '7' || game === '12')) {
            const round = () => {
                if (h + v === 12) economy = 0;
                const win = r() < chance(delta + economy * 2.5, 100);
                if (win) {
                    h++;
                    economy = Math.min(3, economy + 1);
                } else {
                    v++;
                    economy = Math.max(-3, economy - 1);
                }
                event('Round ' + (h + v), win, `Round remporté (${h}-${v})`);
            };
            while (h < 13 && v < 13 && h + v < 24) round();
            if (h === v && h === 12) {
                if (game === '6') {
                    for (let block = 0; h === v && block < 8; block++) {
                        const target = h + 4;
                        economy = 0;
                        while (h < target && v < target && h + v < 2 * (target - 1)) round();
                    }
                } else if (game === '7') {
                    while (Math.abs(h - v) < 2 && h + v < 48) round();
                }
                if (h === v) round();
            }
            detail = 'Rounds · économie · changement de côté · prolongations (modèle)';
        }
        else if (family === 'FPS') {
            const target = game === '9' ? 6 : game === '8' ? 7 : 3;
            while (h < target && v < target) {
                const win = r() < chance(delta, 95);
                if (win) h++;
                else v++;
                event('Séquence ' + (h + v), win, `Objectif remporté (${h}-${v})`);
            }
            detail = game === '9' ? 'Manches tactiques (modèle simplifié)' : game === '8' ? 'Rounds attaque/défense (modèle)' : 'Objectifs capturés (modèle)';
        }
        else if (family === 'SPORT') {
            const opportunities = game === '21' ? 8 : game === '25' ? 12 : 5;
            for (let t = 0; t < opportunities; t++) {
                if (r() < chance(delta, 145) * .65) {
                    h++;
                    event(String(t + 1), true, 'But (' + h + '-' + v + ')');
                }
                if (r() < chance(-delta, 145) * .65) {
                    v++;
                    event(String(t + 1), false, 'But (' + h + '-' + v + ')');
                }
            }
            if (h === v) {
                const win = r() < chance(delta, 150);
                if (win) h++;
                else v++;
                event('Prolongation', win, 'But décisif (' + h + '-' + v + ')');
            }
            detail = game === '25' ? 'Hockey · buts et prolongation' : game === '22' ? 'Football · buts et départage' : 'Buts · rotations et prolongation';
        }
        else if (family === 'MOBA') {
            const objectives = game === '1' ? ['Premier sang', 'Contrôle des runes', 'Tour extérieure', 'Roshan', 'Combat décisif'] : game === '3' ? ['Premier sang', 'Tortue', 'Tour extérieure', 'Lord', 'Combat décisif'] : game === '4' || game === '52' ? ['Premier sang', 'Objectif neutre', 'Tour extérieure', 'Objectif majeur', 'Combat décisif'] : game === '46' ? ['Prise de contrôle', 'Objectif de carte', 'Pression collective', 'Reprise de zone', 'Combat décisif'] : ['Premier sang', 'Dragon', 'Tour extérieure', 'Baron Nashor', 'Combat décisif'];
            for (let j = 0; j < objectives.length; j++) {
                const win = r() < chance(delta + control * 2, 90);
                control += win ? 1 : -1;
                event((j + 1) * 5 + ' min', win, objectives[j]);
            }
            const win = r() < chance(delta + control * 4, 85);
            h = win ? 1 : 0;
            v = win ? 0 : 1;
            event('Fin', win, game === '46' ? 'Objectif de manche atteint' : 'Base adverse détruite');
            detail = game === '1' ? 'Farm · timings · Roshan' : game === '3' ? 'Tortue · Lord · contrôle de carte' : 'Draft · contrôle des objectifs et combats';
        }
        else {
            let advantage = 0;
            const stageRandom = rng(m.id + ':' + unit + ':stages'), stages = family === 'RACE' ? ['Départ', 'Secteur 1', 'Secteur 2', 'Secteur 3'] : family === 'FIGHT' ? ['Neutral', 'Échange', 'Punition'] : family === 'STRATEGY' ? ['Ouverture', 'Économie', 'Transition'] : family === 'SKILL' ? ['Début', 'Régularité', 'Exécution'] : [];
            for (const stage of stages) {
                const win = stageRandom() < chance(delta + advantage * 2, 90);
                advantage += win ? 1 : -1;
                event(stage, win, stage + ' : avantage ' + (win ? m.homeName : m.awayName));
            }
            const win = r() < chance(delta + advantage * 3, 75);
            h = win ? 1 : 0;
            v = win ? 0 : 1;
            const label = family === 'BR' ? 'Meilleur placement comparatif' : family === 'RACE' ? 'Meilleure performance chronométrique' : family === 'FIGHT' ? 'Manche gagnée' : 'Avantage stratégique décisif';
            event('Fin', win, label);
            detail = family === 'BR' ? 'Duel comparatif (pas de lobby multijoueur)' : label;
        }
        for (const e of m.timeline!.filter(e => e.at.startsWith(unit + ' · '))) {
            const actor = m.players.find(p => p.id === e.actorId);
            if (actor) {
                const k = e.kind === 'goal' ? 'Buts attribués' : e.kind === 'round' ? 'Rounds attribués' : e.kind === 'objective' ? 'Objectifs attribués' : 'Actions attribuées';
                actor.stats[k] = (actor.stats[k] ?? 0) + 1;
            }
        }
        m.score[h > v ? 0 : 1]++;
        m.units.push({ name: unit, home: h, away: v, detail });
        for (const p of m.players) {
            const won = (p.team === a) === (h > v);
            const add = (k: string, n: number) => p.stats[k] = (p.stats[k] ?? 0) + n;
            if (family === 'MOBA' || family === 'FPS') {
                add('Kills', Math.round(r() * 8 + (won ? 4 : 1)));
                add('Deaths', Math.round(r() * 7 + (won ? 1 : 3)));
                add(family === 'MOBA' ? 'Assists' : 'ADR total', Math.round(r() * (family === 'MOBA' ? 12 : 65) + (family === 'MOBA' ? (won ? 4 : 1) : 40)));
                if (family === 'MOBA') add('CS', Math.round(100 + r() * 180));
            } else if (family === 'SPORT') {
                add('Actions', Math.round(r() * 5));
                add('Arrêts', Math.round(r() * 4));
            } else if (family === 'BR') {
                add('Éliminations', Math.round(r() * 6));
                add('Dégâts', Math.round(r() * 1200));
            } else add('Exécution', Math.round(40 + r() * 60));
        }
    }
    return m;
}
function record(s: State, m: Match) {
    if (s.season!.matches.some(x => x.id === m.id)) return;
    s.season!.matches.push(m);
    if (m.score[0] === m.score[1] || (m.league.startsWith('event:') || m.league.startsWith('playoff:'))) return;
    for (const id of [m.home, m.away]) {
        const c = s.world!.clubs.find(c => c.id === id);
        if (!c) continue;
        const win = (id === m.home) === (m.score[0] > m.score[1]);
        if (win) {
            c.wins++;
            const inc = 1500 + c.reputation * 25;
            c.cash += inc;
            c.income += inc;
        } else c.losses++;
    }
}
export function ownRound(s: State, d: Division) {
    const ids = [d.id, ...(d.opponentIds ?? d.opponents.map((_, i) => d.league + ':' + i))];
    if (disciplines.find(g => g.id === d.game)?.family === 'BR') return ownLobby(s, d, ids);
    const pairs = roundPairs(ids, d.played);
    let own: Match | undefined;
    for (const [a, b] of pairs) {
        const m = officialLiveResult(s, d, a, b) ?? play(s, d.game, d.league, a, b);
        record(s, m);
        for (const id of [a, b]) {
            const i = ids.indexOf(id) - 1;
            if (i < 0) continue;
            const o = d.opponents[i];
            if (m.score[0] === m.score[1]) continue;
            if ((id === m.home) === (m.score[0] > m.score[1])) o.wins++;
            else o.losses++;
        }
        if (a === d.id || b === d.id) own = m;
    }
    return own!;
}
export function fixtures(s: State, d: Division) {
    const ids = [d.id, ...(d.opponentIds ?? d.opponents.map((_, i) => d.league + ':' + i))];
    return Array.from({ length: Math.max(0, d.opponents.length - d.played) }, (_, i) => {
        const round = d.played + i, p = roundPairs(ids, round).find(p => p.includes(d.id))!;
        return {
            day: d.splitStart + (round + 1) * roundInterval(d),
            opponent: disciplines.find(g => g.id === d.game)?.family === 'BR' ? 'Lobby · ' + ids.length + ' équipes' : name(s, p.find(id => id !== d.id)!),
            league: d.league
        };
    });
}
export function tickSeason(s: State) {
    const x = s.season!;
    tickEvents(s);
    if (s.day % 7 === 0) {
        const groups = new Map<string, string[]>();
        for (const c of s.world!.clubs.filter(c => s.day >= (s.careerOptions?.firstSplitDay ?? 1) && c.active && !s.divisions.some(d => d.league === c.league))) {
            const ids = groups.get(c.league) ?? [];
            ids.push(c.id);
            groups.set(c.league, ids);
        }
        for (const [l, ids] of groups) {
            const g = s.world!.clubs.find(c => c.id === ids[0])!.game;
            if (disciplines.find(x => x.id === g)?.family === 'BR' && ids.length >= 2) {
                autonomousLobby(s, g, l, ids);
            } else for (const [a, b] of roundPairs(ids, Math.floor(s.day / 7) - 1)) record(s, play(s, g, l, a, b));
        }
    }
    for (const d of s.divisions) {
        const weekly = weeklyFocus(s, d);
        if (!weekly && s.day % 7 !== 0) continue;
        const plan = weekly ?? x.plans[d.id];
        if (!plan) continue;
        const coach = s.world!.coaches.find(c => c.club === 'SELF' && c.teamId === d.id);
        if (plan === 'repos') {
            d.training = Math.max(0, d.training - 2);
            for (const p of s.players.filter(p => belongs(s, p, d))) p.morale = clamp(p.morale + (weekly ? 1 : 3));
            continue;
        }
        if (!coach) continue;
        for (const p of s.players.filter(p => belongs(s, p, d))) {
            const at = x.attributes[p.id] ??= attributes(s, p);
            const step = weekly ? (s.day % 2 === 0 ? 1 : 0) : (coach.development >= 75 ? 2 : 1) + (staffSkill(s, 'Assistant coach', d.id) >= 70 ? 1 : 0), cap = p.potential;
            const improve = (v: number) => Math.max(v, Math.min(cap, v + step));
            if (plan === 'mécaniques' || plan === 'équilibré') at.mechanics = improve(at.mechanics);
            if (plan === 'macro' || plan === 'équilibré') at.macro = improve(at.macro);
            if (plan === 'communication') at.communication = improve(at.communication);
            if (plan === 'clutch') at.clutch = improve(at.clutch);
            if (plan === 'spécialisation') {
                const pick = x.picks[p.id] ?? Object.keys(at.specialties)[0];
                at.specialties[pick] = improve(at.specialties[pick] ?? p.rating);
            }
        }
        d.training = clamp(d.training + (weekly ? 1 : 3 + (staffSkill(s, 'Assistant coach', d.id) >= 45 ? 1 : 0)));
    }
    if (s.day % 28 === 0) for (const d of s.divisions) {
        const items = pool(d.game);
        x.meta[d.game] = { day: s.day, favored: items[hash(d.game + ':' + s.day) % items.length] };
    }
    capture(s);
}

// Fictional condensed tournament formats; no claim to reproduce official rulebooks.
export function roundInterval(d: Division) {
    return calendarProfile(d).interval;
}
export function qualifyEvent(s: State, d: Division, event: string) {
    const x = s.season!, id = 'event:' + d.id + ':' + s.day;
    if (x.events.some(e => e.id === id)) return;
    const l = leagueOf(d), worlds = event === 'Worlds (simulation)';
    const circuits = leagues.filter(v => v.game === d.game && (worlds ? v.tier === 1 && v.access === 'partner' : v.event === event) && v.id !== l.id);
    for (const candidate of circuits.slice(0, 12)) seedLeague(s, candidate, candidate.countries[0] ?? d.country, worlds ? leagueSize(candidate.id) : 2);
    const choices = s.world!.clubs.filter(c => c.game === d.game && c.active && (worlds ? findLeague(c.league, c.game, c.country)?.tier === 1 : findLeague(c.league, c.game, c.country)?.event === event)).sort((a, b) => b.wins - a.wins || b.reputation - a.reputation || a.id.localeCompare(b.id));
    const opponents: string[] = [];
    if (worlds) {
        for (const v of circuits) {
            const c = choices.find(c => c.league === v.id && !opponents.includes(c.id));
            if (c) opponents.push(c.id);
        }
    }
    for (const c of choices) {
        if (opponents.length >= (worlds ? 7 : 3)) break;
        if (!opponents.includes(c.id)) opponents.push(c.id);
    }
    const n = worlds && opponents.length >= 7 ? 7 : 3;
    if (opponents.length < n) return;
    x.events.push({
        id,
        name: event,
        game: d.game,
        teamId: d.id,
        start: s.day + 2,
        teams: [d.id, ...opponents.slice(0, n)],
        regions: Object.fromEntries([
            [d.id, l.region],
            ...opponents.slice(0, n).map(id => {
                const c = s.world!.clubs.find(c => c.id === id)!;
                return [id, findLeague(c.league, c.game, c.country)?.region ?? 'UNKNOWN'];
            })
        ]),
        finalists: [],
        winner: '',
        status: 'qualified'
    });
    s.news.unshift('Qualification : ' + event + ' · tableau simulé à ' + (n + 1) + ' équipes');
}
function winner(m: Match) {
    return m.score[0] > m.score[1] ? m.home : m.score[1] > m.score[0] ? m.away : '';
}
function trophy(s: State, id: string, game: string, title: string, win: string) {
    if (!win) return;
    const stats = new Map<string, number>();
    for (const m of s.season!.matches.filter(m => m.league === id)) for (const p of m.players.filter(p => p.team === win)) {
        const v = (p.stats.Kills ?? 0) + (p.stats.Assists ?? 0) + (p.stats.Actions ?? 0) + (p.stats.Exécution ?? 0) - (p.stats.Deaths ?? 0);
        stats.set(p.id, (stats.get(p.id) ?? 0) + v);
    }
    const mvp = [...stats.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    s.season!.records!.push({ day: s.day, name: title, game, winner: name(s, win), mvp: s.players.find(p => p.id === mvp)?.name ?? '' });
}
function stage(s: State, game: string, id: string, teams: string[]) {
    const result: string[] = [];
    for (let i = 0; i < teams.length; i += 2) {
        if (!teams[i + 1]) {
            result.push(teams[i]);
            continue;
        }
        const m = play(s, game, id, teams[i], teams[i + 1]);
        record(s, m);
        const w = winner(m);
        if (w) result.push(w);
    }
    return result;
}
function tickEvents(s: State) {
    for (const e of s.season!.events) {
        if (e.status === 'qualified' && s.day >= e.start) {
            const result = stage(s, e.game, e.id, e.teams);
            if (e.teams.length > 4) {
                e.round = result;
                e.status = 'semifinal';
                e.nextDay = s.day + 1;
            } else {
                e.finalists = result;
                e.status = 'final';
            }
        } else if (e.status === 'semifinal' && s.day >= (e.nextDay ?? e.start + 1)) {
            e.finalists = stage(s, e.game, e.id, e.round ?? []);
            e.status = 'final';
        } else if (e.status === 'final' && s.day >= e.start + 2) {
            e.winner = stage(s, e.game, e.id, e.finalists)[0] ?? '';
            e.status = 'complete';
            trophy(s, e.id, e.game, e.name, e.winner);
            if (e.winner === e.teamId) {
                const d = s.divisions.find(d => d.id === e.teamId);
                gainAudience(s, d?.country ?? s.country, e.game, 1500);
                s.cash += 10000;
                s.ledger.unshift({ day: s.day, label: 'Victoire ' + e.name, amount: 10000 });
            }
            s.news.unshift(e.name + ' : ' + (e.winner ? 'victoire de ' + name(s, e.winner) : 'aucun vainqueur'));
        }
    }
}
export function tickPlayoffs(s: State, d: Division) {
    const l = leagueOf(d);
    if (l.tier !== 1 || disciplines.find(g => g.id === d.game)?.family === 'BR' || d.opponents.length < 3 || d.played < d.opponents.length) return;
    const id = 'playoff:' + d.id + ':' + d.splitStart, elapsed = s.day - d.splitStart;
    let p = s.season!.playoffs!.find(p => p.id === id);
    if (!p && elapsed >= calendarProfile(d).duration - 14) {
        const rows = [
            { id: d.id, wins: d.splitWins, losses: d.splitLosses },
            ...d.opponents.map((o, i) => ({ id: d.opponentIds?.[i] ?? d.league + ':' + i, wins: o.wins, losses: o.losses }))
        ].sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.id.localeCompare(b.id)).slice(0, 4);
        const teams = [rows[0].id, rows[3].id, rows[1].id, rows[2].id];
        p = {
            id,
            teamId: d.id,
            game: d.game,
            league: d.league,
            start: s.day,
            teams,
            finalists: stage(s, d.game, id, teams),
            winner: '',
            status: 'semifinal'
        };
        s.season!.playoffs!.push(p);
        s.news.unshift(l.name + ' : demi-finales des playoffs (format simulé).');
    } else if (p && p.status === 'semifinal' && elapsed >= calendarProfile(d).duration - 7 && s.day > p.start) {
        p.winner = stage(s, d.game, id, p.finalists)[0] ?? '';
        p.status = 'complete';
        trophy(s, id, d.game, l.name + ' — playoffs', p.winner);
        s.news.unshift(l.name + ' : ' + (p.winner ? name(s, p.winner) + ' remporte les playoffs' : 'aucun vainqueur'));
    }
}
export function playoffRank(s: State, d: Division, rank: number) {
    const p = s.season!.playoffs!.find(x => x.id === 'playoff:' + d.id + ':' + d.splitStart && x.status === 'complete');
    if (!p || !p.winner) return rank;
    return p.winner === d.id ? 1 : p.finalists.includes(d.id) ? 2 : p.teams.includes(d.id) ? Math.max(3, rank) : rank;
}
export function competitiveRanking(s: State, game: string) {
    return [
        ...s.divisions.filter(d => d.game === game).map(d => ({ name: name(s, d.id), league: d.league, wins: d.wins, losses: d.losses, strength: leagueOf(d).strength })),
        ...(s.world?.clubs ?? []).filter(c => c.active && c.game === game).map(c => ({
            name: c.name,
            league: c.league,
            wins: c.wins,
            losses: c.losses,
            strength: findLeague(c.league, c.game, c.country)?.strength ?? 50
        }))
    ].map(c => ({ ...c, points: Math.round(c.strength * 10 + 300 * (c.wins + 2) / (c.wins + c.losses + 4) + Math.min(200, c.wins * 2)) })).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}
function lobbyStages(s: State, id: string, game: string, league: string, rating: number) {
    const r = rng('lobby-stages:' + s.seed + ':' + s.day + ':' + league + ':' + id);
    return ['Déploiement', 'Rotations', 'Zone finale'].map(phase => ({ phase, value: Math.round(clamp(rating + (r() - .5) * 60)) }));
}
function ownLobby(s: State, d: Division, ids: string[]): Match {
    const r = rng('lobby:' + s.seed + ':' + s.day + ':' + d.league), participants = ids.map(id => {
        const ps = roster(s, id, d.game), valid = ps.length === disciplines.find(g => g.id === d.game)!.size;
        const rating = valid ? ps.reduce((a, p) => a + p.rating * .7 + weightedSkill(d.game, attributes(s, p)) * .3, 0) / ps.length : 0;
        const stages = lobbyStages(s, id, d.game, d.league, rating);
        return {
            id,
            name: name(s, id),
            valid,
            stages,
            kills: valid ? Math.floor(r() * 12 + rating / 15) : 0,
            performance: valid ? rating * .6 + stages.reduce((n, x) => n + x.value, 0) / 3 * .4 + r() * 50 : -1
        };
    }).sort((a, b) => b.performance - a.performance || a.id.localeCompare(b.id));
    const results = participants.map((p, i) => ({ id: p.id, name: p.name, valid: p.valid, place: i + 1, kills: p.kills, points: p.valid ? p.kills + Math.max(0, 12 - i * 2) : 0 }));
    s.season!.lobbies!.push({ day: s.day, league: d.league, game: d.game, results });
    const own = results.find(p => p.id === d.id)!, other = results.find(p => p.id !== d.id)!;
    d.lobbyPoints = (d.lobbyPoints ?? 0) + own.points;
    for (const x of results.filter(x => x.id !== d.id)) {
        const idx = ids.indexOf(x.id) - 1, win = x.valid && x.place <= Math.ceil(results.length / 2), c = s.world!.clubs.find(c => c.id === x.id);
        d.opponents[idx].lobbyPoints = (d.opponents[idx].lobbyPoints ?? 0) + x.points;
        if (win) d.opponents[idx].wins++;
        else d.opponents[idx].losses++;
        if (c) {
            if (win) c.wins++;
            else c.losses++;
        }
    }
    const win = own.valid && own.place <= Math.ceil(results.length / 2), m: Match = {
        id: `${s.day}:${d.league}:lobby:${d.id}`,
        day: s.day,
        league: d.league,
        game: d.game,
        home: d.id,
        away: other.id,
        homeName: name(s, d.id),
        awayName: 'Lobby (' + ids.length + ' équipes)',
        status: own.valid ? 'played' : 'forfeit',
        score: win ? [1, 0] : [0, 1],
        units: [
            {
                name: 'Lobby',
                home: own.points,
                away: other.points,
                detail: 'Placement #' + own.place + ' / ' + ids.length + ' · ' + own.kills + ' éliminations'
            }
        ],
        players: [],
        timeline: [
            ...['Déploiement', 'Rotations', 'Zone finale'].map((phase, i) => ({
                at: phase,
                team: d.id,
                text: own.valid ? phase + ' : performance ' + participants.find(p => p.id === d.id)!.stages[i].value + '/100' : phase + ' : forfait',
                phase,
                kind: 'lobby-phase'
            })),
            ...results.map(x => ({
                at: '#' + x.place,
                team: x.id,
                text: x.name + ' · ' + x.kills + ' éliminations · ' + x.points + ' pts',
                phase: 'Classement final',
                kind: 'placement'
            }))
        ]
    };
    s.season!.matches.push(m);
    return m;
}

// Coefficients from international matches only; historical regions are frozen at entry.
export function regionalCoefficients(s: State, game: string) {
    const totals: Record<string, {
        region: string;
        wins: number;
        losses: number;
        points: number
    }> = {};
    for (const e of s.season?.events ?? []) {
        if (e.game !== game || !e.regions) continue;
        for (const m of s.season!.matches.filter(m => m.league === e.id)) {
            const a = e.regions[m.home], b = e.regions[m.away];
            if (!a || !b || a === b || !winner(m)) continue;
            for (const [r, win] of [[a, winner(m) === m.home], [b, winner(m) === m.away]] as const) {
                const row = totals[r] ??= { region: r, wins: 0, losses: 0, points: 0 };
                if (win) row.wins++;
                else row.losses++;
                row.points = Math.round(100 * (row.wins + 1) / (row.wins + row.losses + 2));
            }
        }
    }
    return Object.values(totals).sort((a, b) => b.points - a.points || b.wins - a.wins || a.region.localeCompare(b.region));
}

// Collective AI competition: identical placement scoring for non-managed circuits.
export function autonomousLobby(s: State, game: string, league: string, ids: string[]) {
    if (s.season!.lobbies!.some(x => x.day === s.day && x.league === league)) return;
    const r = rng('ai-lobby:' + s.seed + ':' + s.day + ':' + league), size = disciplines.find(g => g.id === game)!.size;
    const results = ids.map(id => {
        const ps = roster(s, id, game), valid = ps.length === size, rating = valid ? ps.reduce((a, p) => a + p.rating * .7 + weightedSkill(game, attributes(s, p)) * .3, 0) / size : 0;
        const stages = lobbyStages(s, id, game, league, rating);
        return {
            id,
            name: name(s, id),
            valid,
            kills: valid ? Math.floor(r() * 12 + rating / 15) : 0,
            performance: valid ? rating * .6 + stages.reduce((n, x) => n + x.value, 0) / 3 * .4 + r() * 50 : -1
        };
    }).sort((a, b) => b.performance - a.performance || a.id.localeCompare(b.id)).map((p, i) => ({ id: p.id, name: p.name, valid: p.valid, place: i + 1, kills: p.kills, points: p.valid ? p.kills + Math.max(0, 12 - i * 2) : 0 }));
    s.season!.lobbies!.push({ day: s.day, league, game, results });
    for (const x of results) {
        const c = s.world!.clubs.find(c => c.id === x.id);
        if (c) {
            if (x.valid && x.place <= Math.ceil(results.length / 2)) c.wins++;
            else c.losses++;
        }
    }
}
