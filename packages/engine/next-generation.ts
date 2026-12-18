import { disciplines, type State, type Division, type Player } from './engine';
import { age, findLeague, leagueOf, lineup, scrimLineup, selectEligibleLineup } from './ecosystem';
import { attributes, roundPairs, type Match } from './season';
import { weightedSkill } from './game-model';
import { fatigue } from './community';
import { matchFormat } from './sport';
export const approaches = ['équilibré', 'agressif', 'prudent'] as const;
export type Approach = typeof approaches[number];
export const weeklyPlans = ['équilibré', 'mécaniques', 'macro', 'communication', 'repos'] as const;
export type WeeklyPlan = typeof weeklyPlans[number];
export type CalendarProfile = {
    label: string;
    duration: number;
    interval: number
};
// Fictional scheduling profiles, never advertised as actual published league dates.
export function calendarProfile(d: Division): CalendarProfile {
    const l = leagueOf(d), family = disciplines.find(g => g.id === d.game)?.family;
    const base = d.opponents.length > 9 ? 6 : 7;
    if (!d.seasonalCalendar) return { label: 'Calendrier historique', duration: 84, interval: base };
    const interval = family === 'FPS' ? 5 : family === 'BR' ? 7 : l.tier === 1 ? 6 : 7;
    return {
        label: family === 'FPS' ? 'Circuit FPS' : family === 'BR' ? 'Circuit Battle Royale' : l.tier === 1 ? 'Circuit professionnel' : 'Circuit régional',
        duration: Math.max(family === 'FPS' ? 70 : family === 'BR' ? 77 : 84, (d.opponents.length + 1) * interval + 14),
        interval
    };
}
export function daysToSplit(s: State, d: Division) {
    return Math.max(0, d.splitStart > s.day ? d.splitStart - s.day : calendarProfile(d).duration - (s.day - d.splitStart));
}
type LivePlayer = {
    id: string;
    name: string;
    role: string;
    team: string;
    power: number;
    energy: number;
    x?: number;
    y?: number
};
export type LiveMatch = {
    officialDay?: number;
    match: Match;
    family: string;
    players: LivePlayer[];
    bestOf: 1 | 3 | 5;
    unit: number;
    step: number;
    steps: number;
    points: [number, number];
    control: number;
    approach: Approach;
    opponentApproach: Approach;
    seed: number;
    status: 'running' | 'complete' | 'cancelled';
    club: string;
    mandate: number;
    created: number;
};
type Rival = {
    id: string;
    name: string;
    game: string;
    meetings: number;
    wins: number;
    losses: number;
    draws: number;
    lastDay: number;
    lastMatch: string;
};
type ClubSnapshot = {
    day: number;
    cash: number;
    reputation: number;
    wins: number;
    losses: number;
    roster: number;
    active: boolean;
    developed?: number
};
export type Generation = {
    live?: LiveMatch;
    history: LiveMatch[];
    weekly: Record<string, WeeklyPlan[]>;
    rivals: Record<string, Rival>;
    clubs: Record<string, ClubSnapshot[]>;
    lastMatchIndex: number;
    lastSnapshot?: number;
};
export function generation(s: State): Generation {
    return s.generation ??= { history: [], weekly: {}, rivals: {}, clubs: {}, lastMatchIndex: s.season?.matches.length ?? 0 };
}
const cap = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
function hash(x: string) {
    let n = 2166136261;
    for (const c of x) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
}
function rnd(x: LiveMatch) {
    x.seed = (Math.imul(x.seed, 1664525) + 1013904223) >>> 0;
    return x.seed / 4294967296;
}
function mandate(s: State) {
    return s.director?.started ?? 1;
}
function sameClub(s: State, x: LiveMatch) {
    return x.club === s.name && x.mandate === mandate(s);
}
export function currentLive(s: State) {
    const x = s.generation?.live;
    return x && sameClub(s, x) ? x : undefined;
}
export function liveOpponents(s: State, d: Division) {
    const seen = new Set<string>();
    return (s.world?.clubs ?? []).filter(c => c.active && c.game === d.game).sort((a, b) => Number(b.league === d.league) - Number(a.league === d.league) || a.name.localeCompare(b.name)).filter(c => {
        const key = c.name.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}
function snapshot(s: State, p: Player, team: string): LivePlayer {
    return {
        id: p.id,
        name: p.name,
        role: p.role ?? '',
        team,
        power: p.rating * .7 + weightedSkill(p.game, attributes(s, p)) * .3 + (p.morale - 50) * .08,
        energy: 100 - cap(fatigue(s, p), 0, 100) * .5
    };
}
function fpsTarget(game: string) {
    return ['6', '7', '12'].includes(game) ? 13 : game === '8' ? 7 : game === '9' ? 6 : 3;
}
function phases(family: string, game: string) {
    return family === 'MOBA' ? [
        'Début de partie',
        'Pression de carte',
        game === '0' || game === '51' ? 'Dragon' : game === '1' ? 'Runes' : game === '3' ? 'Tortue' : 'Objectif neutre',
        'Combat collectif',
        game === '0' || game === '51' ? 'Baron Nashor' : game === '1' ? 'Roshan' : game === '3' ? 'Lord' : 'Objectif majeur',
        'Assaut final'
    ] : family === 'FPS' ? Array.from({ length: fpsTarget(game) * 2 }, (_, i) => 'Round ' + (i + 1)) : family === 'SPORT' ? Array.from({ length: 10 }, (_, i) => 'Action ' + (i + 1)) : family === 'RACE' ? ['Départ', 'Secteur 1', 'Secteur 2', 'Secteur 3', 'Arrivée'] : family === 'FIGHT' ? ['Neutral', 'Échange', 'Punition', 'Final'] : family === 'STRATEGY' ? ['Ouverture', 'Économie', 'Transition', 'Final'] : ['Début', 'Exécution', 'Final'];
}
function zones(f: string) {
    return f === 'MOBA' ? ['Top', 'Rivière', 'Mid', 'Bot', 'Base'] : f === 'FPS' ? ['A', 'Mid', 'B'] : f === 'SPORT' ? ['Attaque', 'Milieu', 'Défense'] : f === 'RACE' ? ['Secteur 1', 'Secteur 2', 'Secteur 3'] : ['Centre', 'Flanc', 'Zone finale'];
}
function edge(a: Approach, b: Approach) {
    return a === b ? 0 : a === 'agressif' && b === 'équilibré' || a === 'prudent' && b === 'agressif' || a === 'équilibré' && b === 'prudent' ? 5 : -5;
}
function simulateStep(x: LiveMatch) {
    const m = x.match, phase = phases(x.family, m.game)[x.step] ?? 'Prolongation', ps = x.players;
    const strength = (team: string) => {
        const a = ps.filter(p => p.team === team);
        return a.reduce((n, p) => n + p.power - (100 - p.energy) * .13, 0) / a.length;
    };
    const delta = strength(m.home) - strength(m.away) + edge(x.approach, x.opponentApproach) + cap(x.control, -4, 4) * 2;
    const home = rnd(x) < cap(.5 + delta / 110, .12, .88), side = home ? 0 : 1, team = home ? m.home : m.away;
    const actors = ps.filter(p => p.team === team).map(p => ({ p, weight: p.power + p.energy * .25 + rnd(x) * 65 })).sort((a, b) => b.weight - a.weight), actor = actors[0].p;
    x.points[side]++;
    x.control = cap(x.control + (home ? 1 : -1), -10, 10);
    for (const p of ps) p.energy = cap(p.energy - (p.team === m.home && x.approach === 'agressif' ? 1.9 : p.team === m.home && x.approach === 'prudent' ? .65 : 1), 0, 100);
    x.step++;
    const fps = x.family === 'FPS', sport = x.family === 'SPORT', target = fpsTarget(m.game), decided = fps ? (Math.max(...x.points) >= target && (target !== 13 || Math.abs(x.points[0] - x.points[1]) >= 2)) || x.step >= target * 2 + 4 && x.points[0] !== x.points[1] : x.step >= x.steps && x.points[0] !== x.points[1];
    const label = fps ? 'Round remporté' : sport ? 'Action offensive réussie' : x.family === 'MOBA' ? 'Contrôle de l’objectif' : phase + ' remporté';
    const zone = zones(x.family)[hash(m.id + ':' + x.unit + ':' + x.step) % zones(x.family).length];
    const targetY = zone === 'A' || zone === 'Top' ? 35 : zone === 'B' || zone === 'Bot' ? 125 : 80, targetX = zone === 'Base' ? (home ? 315 : 45) : zone === 'Top' ? 90 : zone === 'Bot' ? 265 : 180;
    for (const t of [m.home, m.away]) {
        const group = ps.filter(p => p.team === t);
        group.forEach((p, i) => {
            const isHome = t === m.home, action = t === team, style = isHome ? x.approach : x.opponentApproach, progress = style === 'agressif' ? .68 : style === 'prudent' ? .33 : .5;
            const goalX = p.id === actor.id ? targetX : action ? targetX + (isHome ? -1 : 1) * (18 + i * 5) : isHome ? 72 : 288;
            const goalY = p.id === actor.id ? targetY : cap(targetY + (i - (group.length - 1) / 2) * 15, 12, 148);
            p.x = Math.round(cap((p.x ?? (isHome ? 35 : 325)) * (1 - progress) + goalX * progress, 10, 350));
            p.y = Math.round(cap((p.y ?? (20 + 120 * (i + 1) / (group.length + 1))) * (1 - progress) + goalY * progress, 10, 150));
        });
    }

    m.timeline!.push({
        at: 'Manche ' + x.unit + ' · ' + phase,
        team,
        text: label + ' — ' + actor.name,
        actorId: actor.id,
        zone,
        phase,
        kind: fps ? 'round' : sport ? 'action' : x.family === 'MOBA' ? 'objective' : 'action',
        score: [...x.points],
        momentum: x.control * 10,
        positions: ps.map(p => ({ id: p.id, x: p.x!, y: p.y! }))
    });
    const p = m.players.find(p => p.id === actor.id)!;
    p.stats['Actions attribuées'] = (p.stats['Actions attribuées'] ?? 0) + 1;
    const stat = x.family === 'FPS' ? 'Rounds attribués' : x.family === 'MOBA' ? 'Objectifs attribués' : undefined;
    if (stat) p.stats[stat] = (p.stats[stat] ?? 0) + 1;
    if (decided) {
        const winner = x.points[0] === x.points[1] ? side : x.points[0] > x.points[1] ? 0 : 1;
        m.units.push({
            name: 'Manche ' + x.unit,
            home: x.points[0],
            away: x.points[1],
            detail: 'Séquences jouées en direct · modèle interactif'
        });
        m.score[winner]++;
        if (m.score[winner] >= Math.floor(x.bestOf / 2) + 1) {
            x.status = 'complete';
            m.status = 'played';
        } else {
            x.unit++;
            x.step = 0;
            x.points = [0, 0];
            x.control = 0;
        }
    }
}
export function generationAction(s: State, a: any) {
    if (!['live-start', 'live-step', 'live-cancel', 'weekly-plan', 'seasonal-calendar', 'live-official-mode'].includes(a.type)) return false;
    if (s.director?.status === 'unemployed') throw Error('Aucun club actif');
    const g = generation(s);
    if (a.type === 'weekly-plan' || a.type === 'seasonal-calendar' || a.type === 'live-official-mode') {
        const d = s.divisions.find(d => d.id === a.teamId);
        if (!d) throw Error('Équipe inconnue');
        if (a.type === 'live-official-mode') {
            if (typeof a.enabled !== 'boolean' || disciplines.find(g => g.id === d.game)?.family === 'BR') throw Error('Mode indisponible');
            if (currentLive(s)?.officialDay && currentLive(s)?.status === 'running') throw Error('Terminez le match officiel en cours');
            d.interactiveOfficial = a.enabled;
            return true;
        }
        if (a.type === 'weekly-plan') {
            if (!Array.isArray(a.plans) || a.plans.length !== 7 || a.plans.some((p: any) => !weeklyPlans.includes(p))) throw Error('Programme hebdomadaire invalide');
            g.weekly[weeklyKey(s, d.id)] = [...a.plans];
        } else {
            if (d.played !== 0 || s.day > d.splitStart) throw Error('Calendrier modifiable uniquement avant le premier match du split');
            if (typeof a.enabled !== 'boolean') throw Error('Option invalide');
            d.seasonalCalendar = a.enabled;
        }
        return true;
    }
    if (a.type === 'live-start') {
        const d = s.divisions.find(d => d.id === a.teamId);
        if (!d) throw Error('Équipe inconnue');
        if (g.live && sameClub(s, g.live) && (g.live.status === 'running' || (g.live.officialDay ?? 0) > s.day)) throw Error('Terminez ou enregistrez le match interactif en cours');
        if (g.history.some(m => m.match.home === d.id && m.created === s.day && sameClub(s, m))) throw Error('Un match interactif par équipe et par jour');
        const c = liveOpponents(s, d).find(c => c.id === a.opponent);
        const game = disciplines.find(g => g.id === d.game)!;
        if (!c || game.family === 'BR') throw Error('Adversaire indisponible (lobbies BR non pris en charge)');
        if (![1, 3, 5].includes(a.bestOf)) throw Error('Format invalide');
        const pa = scrimLineup(s, d, game.size), l = findLeague(c.league, c.game, c.country);
        const pool = s.players.filter(p => p.club === c.id && p.until > s.day && age(s, p) >= 16);
        const pb = l ? selectEligibleLineup(pool, { ...l, minLocal: 0 }, d.game, game.size) : pool.slice(0, game.size);
        if (pa.length !== game.size || pb.length !== game.size) throw Error('Effectifs incomplets pour ce match interactif');
        const id = `live:${s.day}:${d.id}:${c.id}`;
        const players = [...pa.map(p => snapshot(s, p, d.id)), ...pb.map(p => snapshot(s, p, c.id))];
        g.live = {
            match: {
                id,
                day: s.day,
                league: 'live-friendly',
                game: d.game,
                home: d.id,
                away: c.id,
                homeName: d.name === 'Équipe principale' ? s.name : d.name,
                awayName: c.name,
                status: 'scheduled',
                score: [0, 0],
                units: [],
                players: players.map(p => ({ id: p.id, team: p.team, pick: p.role, stats: {} })),
                timeline: []
            },
            family: game.family,
            players,
            bestOf: a.bestOf,
            unit: 1,
            step: 0,
            steps: phases(game.family, d.game).length,
            points: [0, 0],
            control: 0,
            approach: 'équilibré',
            opponentApproach: c.strategy === 'performance' ? 'agressif' : c.strategy === 'rentabilité' ? 'prudent' : 'équilibré',
            seed: hash(id + ':' + s.seed),
            status: 'running',
            club: s.name,
            mandate: mandate(s),
            created: s.day
        };
        return true;
    }
    const x = currentLive(s);
    if (!x || x.status !== 'running') throw Error('Aucun match interactif en cours');
    if (a.type === 'live-cancel') {
        if (x.officialDay) throw Error('Terminez le match officiel ou avancez les actions');
        x.status = 'cancelled';
        g.history.unshift(structuredClone(x));
        g.history = g.history.slice(0, 30);
        return true;
    }
    if (!approaches.includes(a.approach) || ![1, 3, 10].includes(a.count)) throw Error('Instruction tactique invalide');
    x.approach = a.approach;
    for (let i = 0; i < a.count && x.status === 'running'; i++)simulateStep(x);
    if (x.match.status === 'played') {
        g.history.unshift(structuredClone(x));
        g.history = g.history.slice(0, 30);
        s.news.unshift((x.officialDay ? 'Match officiel prêt à enregistrer : ' : 'Match interactif amical : ') + x.match.homeName + ' ' + x.match.score.join('–') + ' ' + x.match.awayName);
    }
    return true;
}
export function tickGeneration(s: State) {
    const g = generation(s);
    const matches = s.season?.matches ?? [];
    for (const m of matches.slice(g.lastMatchIndex)) {
        if (m.status !== 'played' || m.league.startsWith('custom:')) continue;
        const d = s.divisions.find(d => d.id === m.home || d.id === m.away);
        if (!d) continue;
        const home = m.home === d.id, id = home ? m.away : m.home, key = JSON.stringify([s.name, mandate(s), d.id, id]);
        const r = g.rivals[key] ??= { id, name: home ? m.awayName : m.homeName, game: m.game, meetings: 0, wins: 0, losses: 0, draws: 0, lastDay: 0, lastMatch: '' };
        if (r.lastMatch === m.id) continue;
        r.meetings++;
        if (m.score[0] === m.score[1]) r.draws++;
        else if ((m.score[0] > m.score[1]) === home) r.wins++;
        else r.losses++;
        r.lastDay = m.day;
        r.lastMatch = m.id;
    }
    g.lastMatchIndex = matches.length;
    if (s.day % 30 === 0 && g.lastSnapshot !== s.day) {
        g.lastSnapshot = s.day;
        const counts = new Map<string, Player[]>();
        for (const p of s.players) if (p.club) {
            const group = counts.get(p.club) ?? [];
            group.push(p);
            counts.set(p.club, group);
        }
        for (const c of s.world?.clubs ?? []) {
            const h = g.clubs[c.id] ??= [];
            const previous = h.at(-1);
            if (c.active && previous) {
                const games = c.wins + c.losses - previous.wins - previous.losses;
                if (games > 0) {
                    const rate = (c.wins - previous.wins) / games;
                    c.reputation = cap(c.reputation + Math.round((rate - .5) * 8), 1, 100);
                }
            }
            const roster = counts.get(c.id) ?? [];
            let developed = 0;
            if (c.active && c.strategy === 'formation' && c.cash > 0) {
                const coach = s.world?.coaches.find(x => x.id === c.coachId);
                const talent = roster.filter(p => age(s, p) <= 23 && p.potential > p.rating && p.until > s.day).sort((a, b) => b.potential - b.rating - (a.potential - a.rating) || a.id.localeCompare(b.id)).slice(0, 2);
                for (const p of talent) {
                    if (!coach || coach.development < 45 || c.cash < Math.max(500, p.salary * 2)) continue;
                    const cost = Math.max(100, Math.round(p.salary * .1));
                    c.cash -= cost;
                    c.expenses += cost;
                    p.rating = Math.min(p.potential, p.rating + 1);
                    developed++;
                }
            }
            h.push({
                day: s.day,
                cash: c.cash,
                reputation: c.reputation,
                wins: c.wins,
                losses: c.losses,
                roster: roster.length,
                active: c.active,
                developed
            });
            if (h.length > 36) h.shift();
        }
    }
}
function weeklyKey(s: State, id: string) {
    return JSON.stringify([s.name, mandate(s), id]);
}
export function savedWeek(s: State, id: string) {
    return s.generation?.weekly[weeklyKey(s, id)];
}
export function weeklyFocus(s: State, d: Division) {
    return savedWeek(s, d.id)?.[(s.day - 1) % 7];
}

function officialPlayers(s: State, d: Division, opponent: string, day: number) {
    const g = disciplines.find(g => g.id === d.game)!, c = s.world?.clubs.find(c => c.id === opponent && c.active && c.game === d.game);
    if (!c) return;
    const l = findLeague(c.league, c.game, c.country);
    const pa = lineup(s, d, g.size), pool = s.players.filter(p => p.club === opponent && p.game === d.game && p.until > day && (!l || age(s, p) >= l.age)), pb = l ? selectEligibleLineup(pool, l, d.game, g.size) : pool.slice(0, g.size);
    if (pa.length !== g.size || pb.length !== g.size || pa.some(p => p.until <= day)) return;
    return { pa, pb, g, c };
}
/** Halt calendar advancement on the eve of a scheduled match when interactive mode is enabled. */
export function prepareOfficial(s: State) {
    if (s.director?.status === 'unemployed') return false;
    const gen = generation(s), live = currentLive(s), day = s.day + 1;
    if (live?.officialDay === day && live.status === 'running') return true;
    for (const d of s.divisions) {
        const elapsed = day - d.splitStart;
        if (!d.interactiveOfficial || elapsed <= 0 || elapsed % calendarProfile(d).interval !== 0 || d.played >= d.opponents.length) continue;
        const ids = [d.id, ...(d.opponentIds ?? d.opponents.map((_, i) => d.league + ':' + i))], pair = roundPairs(ids, d.played).find(p => p.includes(d.id));
        if (!pair) continue;
        const opponent = pair.find(id => id !== d.id)!;
        if (gen.history.some(x => x.officialDay === day && x.match.home === d.id && sameClub(s, x))) continue;
        const data = officialPlayers(s, d, opponent, day);
        if (!data || data.g.family === 'BR') continue;
        if (live?.status === 'running') {
            s.news.unshift('Terminez ou annulez le match amical avant la rencontre officielle.');
            return true;
        }
        const { pa, pb, g, c } = data, players = [...pa.map(p => snapshot(s, p, d.id)), ...pb.map(p => snapshot(s, p, c.id))], id = `${day}:${d.league}:${pair[0]}:${pair[1]}`;
        gen.live = {
            officialDay: day,
            match: {
                id,
                day,
                league: d.league,
                game: d.game,
                home: d.id,
                away: c.id,
                homeName: d.name === 'Équipe principale' ? s.name : d.name,
                awayName: c.name,
                status: 'scheduled',
                score: [0, 0],
                units: [],
                players: players.map(p => ({ id: p.id, team: p.team, pick: p.role, stats: {} })),
                timeline: []
            },
            family: g.family,
            players,
            bestOf: matchFormat(d.game, g.family, d.league) as 1 | 3 | 5,
            unit: 1,
            step: 0,
            steps: phases(g.family, d.game).length,
            points: [0, 0],
            control: 0,
            approach: 'équilibré',
            opponentApproach: c.strategy === 'performance' ? 'agressif' : c.strategy === 'rentabilité' ? 'prudent' : 'équilibré',
            seed: hash(id + ':' + s.seed),
            status: 'running',
            club: s.name,
            mandate: mandate(s),
            created: s.day
        };
        s.news.unshift('Rencontre officielle interactive à disputer : ' + c.name + ' (J' + day + ').');
        return true;
    }
    return false;
}
export function officialLiveResult(s: State, d: Division, a: string, b: string): Match | undefined {
    if (a !== d.id && b !== d.id) return;
    const opponent = a === d.id ? b : a, x = s.generation?.history.find(x => x.officialDay === s.day && sameClub(s, x) && x.status === 'complete' && x.match.home === d.id && x.match.away === opponent && x.match.league === d.league);
    if (!x) return;
    const data = officialPlayers(s, d, opponent, s.day);
    const ids = (ps: {
        id: string
    }[]) => ps.map(p => p.id).sort().join('|');
    if (!data || ids([...data.pa, ...data.pb]) !== ids(x.players)) {
        s.news.unshift('Effectif modifié : la rencontre interactive est remplacée par une simulation automatique.');
        return;
    }
    return structuredClone(x.match);
}
