import type { State } from './engine';
import { disciplines } from './engine';
import { play, roundPairs } from './season';
export type CustomFormat = 'league' | 'double' | 'cup';
export type CustomCompetition = {
    id: string;
    name: string;
    game: string;
    teamId: string;
    ownerName: string;
    teams: {
        id: string;
        name: string;
        wins: number;
        losses: number;
        draws: number;
        diff: number
    }[];
    start: number;
    interval: number;
    bestOf: 1 | 3 | 5;
    round: number;
    status: 'scheduled' | 'active' | 'complete' | 'cancelled';
    format?: CustomFormat;
    bracket?: (string | null)[];
    winner?: string | null;
    cupResults?: {
        round: number;
        home: string | null;
        away: string | null;
        winner: string | null;
        score?: [number, number]
    }[]
};
export const customCompetitions = (s: State) => s.season?.customCompetitions ?? [];
export const customFormat = (c: CustomCompetition): CustomFormat => c.format ?? 'league';
export const customRounds = (c: CustomCompetition) => customFormat(c) === 'cup' ? Math.log2(c.teams.length) : (c.teams.length - 1) * (customFormat(c) === 'double' ? 2 : 1);
export function customTable(c: CustomCompetition) {
    return [...c.teams].sort((a, b) => (b.wins * 3 + b.draws) - (a.wins * 3 + a.draws) || b.diff - a.diff || a.name.localeCompare(b.name));
}
export function customCandidates(s: State, teamId: string) {
    const d = s.divisions.find(d => d.id === teamId);
    return d ? (s.world?.clubs ?? []).filter(c => c.active && c.game === d.game).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)) : [];
}
function configuration(a: any) {
    const name = typeof a.name === 'string' ? a.name.trim() : '';
    if (!name || name.length > 60) throw Error('Nom de compétition invalide');
    const format = a.format ?? 'league';
    if (!['league', 'double', 'cup'].includes(format)) throw Error('Type de compétition invalide');
    if (![1, 3, 5].includes(a.bestOf) || ![3, 7, 14].includes(a.interval) || !Number.isInteger(a.delay) || a.delay < 1 || a.delay > 90) throw Error('Format ou calendrier invalide');
    return { name, format: format as CustomFormat, bestOf: a.bestOf as 1 | 3 | 5, interval: a.interval as number };
}
export function customAction(s: State, a: any) {
    if (!['custom-create', 'custom-cancel', 'custom-edit'].includes(a.type)) return false;
    if (s.director?.status === 'unemployed') throw Error('Aucun club dirigé');
    const list = s.season!.customCompetitions ??= [];
    if (a.type !== 'custom-create') {
        const c = list.find(c => c.id === a.id && c.ownerName === s.name && s.divisions.some(d => d.id === c.teamId));
        if (!c || !['scheduled', 'active'].includes(c.status)) throw Error('Compétition indisponible');
        if (a.type === 'custom-cancel') {
            c.status = 'cancelled';
            return true;
        }
        if (c.status !== 'scheduled' || c.round !== 0 || s.day >= c.start) throw Error('Une compétition commencée ne peut plus être modifiée');
        const config = configuration(a);
        if (config.format === 'cup' && ![2, 4, 8].includes(c.teams.length)) throw Error('Une coupe nécessite 2, 4 ou 8 équipes');
        Object.assign(c, config, { start: s.day + a.delay, bracket: undefined, cupResults: undefined, winner: undefined });
        return true;
    }
    const d = s.divisions.find(d => d.id === a.teamId);
    if (!d || disciplines.find(g => g.id === d.game)?.family === 'BR') throw Error('Division incompatible : les lobbies BR ne sont pas pris en charge');
    const config = configuration(a);
    if (list.length >= 50 || list.some(c => c.ownerName === s.name && c.teamId === d.id && ['scheduled', 'active'].includes(c.status))) throw Error('Une compétition active maximum par division (50 au total)');
    const counts = config.format === 'cup' ? [1, 3, 7] : [1, 3, 5, 7];
    if (!Array.isArray(a.opponents) || !counts.includes(a.opponents.length) || new Set(a.opponents).size !== a.opponents.length) throw Error('Nombre d’adversaires distincts incompatible avec le format');
    const candidates = customCandidates(s, d.id), opponents = a.opponents.map((id: string) => candidates.find(c => c.id === id));
    if (opponents.some((c: any) => !c)) throw Error('Adversaire incompatible');
    const id = `custom:${d.id}:${s.day}:${list.length}`;
    const row = (id: string, name: string) => ({ id, name, wins: 0, losses: 0, draws: 0, diff: 0 });
    list.push({
        id,
        ...config,
        game: d.game,
        teamId: d.id,
        ownerName: s.name,
        teams: [row(d.id, s.name + ' · ' + d.name), ...opponents.map((c: any) => row(c.id, c.name))],
        start: s.day + a.delay,
        round: 0,
        status: 'scheduled'
    });
    return true;
}
function leaguePairs(c: CustomCompetition, round: number) {
    const n = c.teams.length - 1;
    const pairs = roundPairs(c.teams.map(t => t.id), round % n);
    return round >= n ? pairs.map(([a, b]) => [b, a] as [string, string]) : pairs;
}
function initialBracket(c: CustomCompetition) {
    return c.teams.map(t => t.id);
}
function record(s: State, c: CustomCompetition, a: string, b: string) {
    const m = play(s, c.game, c.id, a, b, c.bestOf);
    s.season!.matches.push(m);
    const h = c.teams.find(t => t.id === a)!, v = c.teams.find(t => t.id === b)!;
    h.diff += m.score[0] - m.score[1];
    v.diff += m.score[1] - m.score[0];
    if (m.score[0] > m.score[1]) {
        h.wins++;
        v.losses++;
    } else if (m.score[1] > m.score[0]) {
        v.wins++;
        h.losses++;
    } else {
        h.draws++;
        v.draws++;
    }
    return m.score;
}
export function tickCustomCompetitions(s: State) {
    for (const c of customCompetitions(s)) {
        if (c.status === 'complete' || c.status === 'cancelled') continue;
        if (c.ownerName !== s.name || !s.divisions.some(d => d.id === c.teamId && d.game === c.game)) {
            c.status = 'cancelled';
            continue;
        }
        if (s.day < c.start + c.round * c.interval) continue;
        c.status = 'active';
        if (customFormat(c) === 'cup') {
            const ids = c.bracket ?? initialBracket(c), next: (string | null)[] = [];
            for (let i = 0; i < ids.length; i += 2) {
                const a = ids[i] ?? null, b = ids[i + 1] ?? null;
                let winner = a ?? b;
                let score: [number, number] | undefined;
                if (a && b) {
                    score = record(s, c, a, b);
                    winner = score[0] > score[1] ? a : score[1] > score[0] ? b : null;
                }
                next.push(winner);
                (c.cupResults ??= []).push({ round: c.round + 1, home: a, away: b, winner, score });
            }
            c.bracket = next;
            if (next.length === 1) c.winner = next[0];
        }
        else {
            for (const [a, b] of leaguePairs(c, c.round)) record(s, c, a, b);
        }
        c.round++;
        if (c.round >= customRounds(c)) {
            c.status = 'complete';
            if (customFormat(c) !== 'cup') c.winner = customTable(c)[0]?.id ?? null;
        }
    }
}
export function customFixtures(s: State) {
    return customCompetitions(s).filter(c => c.ownerName === s.name && ['active', 'scheduled'].includes(c.status)).flatMap(c => {
        const rounds = customFormat(c) === 'cup' ? 1 : customRounds(c) - c.round;
        return Array.from({ length: rounds }, (_, i) => {
            const round = c.round + i;
            const ids = c.bracket ?? initialBracket(c);
            const pairs = customFormat(c) === 'cup' ? Array.from({ length: ids.length / 2 }, (_, j) => [ids[j * 2], ids[j * 2 + 1]]) : leaguePairs(c, round);
            const pair = pairs.find(p => p.includes(c.teamId));
            if (!pair) return [];
            return [
                {
                    day: c.start + round * c.interval,
                    opponent: c.teams.find(t => t.id === pair.find(id => id !== c.teamId))?.name ?? 'Exempt',
                    league: c.id,
                    team: c.teams[0].name,
                    game: c.game,
                    teamId: c.teamId
                }
            ];
        }).flat();
    });
}
