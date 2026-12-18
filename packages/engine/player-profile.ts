import { publicAge, realBirthday } from './biography';
import { identityFor } from './identities';
import type { State, Player } from './engine';
import { region, age } from './ecosystem';
import { subregionFor } from './geography';
import type { Match } from './season';

export const playerIdentity = identityFor;
export function playerPeriods(s: State, p: Player) {
    const d = s.divisions.find(d => p.club === 'SELF' && d.id === p.divisionId) ?? s.divisions.find(d => d.game === p.game && d.league === p.currentLeague);
    const seasonStart = 1 + Math.floor((s.day - 1) / 365) * 365;
    return { splitStart: d?.splitStart ?? 1 + Math.floor((s.day - 1) / 84) * 84, seasonStart, splitEstimated: !d };
}
export type PlayerPerformance = {
    matches: number;
    wins: number;
    losses: number;
    draws: number;
    units: number;
    winrate: number | null;
    stats: {
        name: string;
        total: number;
        average: number;
        observations: number
    }[];
    kda: number | null
};
function aggregate(rows: Match[], id: string): PlayerPerformance {
    let wins = 0, losses = 0, draws = 0, units = 0;
    const totals = new Map<string, {
        total: number;
        observations: number
    }>();
    for (const m of rows) {
        const p = m.players.find(p => p.id === id)!;
        const own = p.team === m.home ? m.score[0] : m.score[1], opp = p.team === m.home ? m.score[1] : m.score[0];
        if (own > opp) wins++;
        else if (own < opp) losses++;
        else draws++;
        units += m.units.length;
        for (const [k, v] of Object.entries(p.stats)) {
            const row = totals.get(k) ?? { total: 0, observations: 0 };
            row.total += v;
            row.observations++;
            totals.set(k, row);
        }
    }
    const k = totals.get('Kills'), d = totals.get('Deaths'), a = totals.get('Assists');
    return {
        matches: rows.length,
        wins,
        losses,
        draws,
        units,
        winrate: rows.length ? Math.round(wins / rows.length * 1000) / 10 : null,
        stats: [...totals].map(([name, v]) => ({ name, ...v, average: Math.round(v.total / v.observations * 100) / 100 })),
        kda: k && d ? Math.round((k.total + (a?.total ?? 0)) / Math.max(1, d.total) * 100) / 100 : null
    };
}
export function playerProfile(s: State, p: Player) {
    const periods = playerPeriods(s, p), rows = (s.season?.matches ?? []).filter(m => m.game === p.game && !m.league.startsWith('custom:') && m.status === 'played' && m.day <= s.day && m.players.some(x => x.id === p.id && (x.team === m.home || x.team === m.away))).sort((a, b) => b.day - a.day);
    return {
        identity: playerIdentity(p),
        age: publicAge(s, p),
        birthday: realBirthday(p),
        region: region(p.game, p.nationality),
        geography: subregionFor(p.nationality)?.id ?? '—',
        periods,
        split: aggregate(rows.filter(m => m.day >= periods.splitStart), p.id),
        season: aggregate(rows.filter(m => m.day >= periods.seasonStart), p.id),
        recent: aggregate(rows.slice(0, 5), p.id),
        career: aggregate(rows, p.id),
        lastMatches: rows.slice(0, 10).map(m => {
            const x = m.players.find(x => x.id === p.id)!, home = x.team === m.home;
            return {
                id: m.id,
                day: m.day,
                league: m.league,
                club: home ? m.homeName : m.awayName,
                opponent: home ? m.awayName : m.homeName,
                score: home ? m.score : [m.score[1], m.score[0]],
                pick: x.pick,
                stats: x.stats
            };
        })
    };
}
