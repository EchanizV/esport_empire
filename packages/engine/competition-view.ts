import { calendarProfile } from './next-generation';
import type { State, Division } from './engine';
import { roundInterval, roundPairs } from './season';
import { leagueOf } from './ecosystem';
export function competitionTable(s: State, d: Division) {
    const ids = [d.id, ...(d.opponentIds ?? d.opponents.map((_, i) => d.league + ':' + i))];
    const rows = [
        {
            id: d.id,
            name: d.name === 'Équipe principale' ? s.name : d.name,
            wins: d.splitWins,
            losses: d.splitLosses,
            points: d.lobbyPoints ?? 0
        },
        ...d.opponents.map((o, i) => ({ id: ids[i + 1], name: o.name, wins: o.wins, losses: o.losses, points: o.lobbyPoints ?? 0 }))
    ];
    const br = s.season?.lobbies?.some(l => l.league === d.league && l.day >= d.splitStart) || rows.some(r => r.points > 0);
    return rows.sort((a, b) => (br ? b.points - a.points : 0) || b.wins - a.wins || a.losses - b.losses || a.id.localeCompare(b.id)).map((r, i) => ({ ...r, rank: i + 1, own: r.id === d.id }));
}
export function competitionSchedule(s: State, d: Division) {
    const name = (id: string) => id === d.id ? (d.name === 'Équipe principale' ? s.name : d.name) : s.world?.clubs.find(c => c.id === id)?.name ?? d.opponents[(d.opponentIds ?? []).indexOf(id)]?.name ?? id;
    const result: {
        day: number;
        name: string;
        phase: string;
        teams: string
    }[] = [];
    const l = leagueOf(d), ids = [d.id, ...(d.opponentIds ?? d.opponents.map((_, i) => d.league + ':' + i))];
    if (l.tier === 1 && !['15', '16', '17', '18', '19', '20'].includes(d.game) && ids.length >= 4) {
        const p = s.season?.playoffs?.find(p => p.teamId === d.id && p.id === 'playoff:' + d.id + ':' + d.splitStart);
        if (!p) result.push({
            day: Math.max(s.day, d.splitStart + calendarProfile(d).duration - 14, d.splitStart + (ids.length - 1) * roundInterval(d)),
            name: l.name,
            phase: 'Demi-finales (prévision)',
            teams: 'Top 4'
        });
        else if (p.status === 'semifinal') result.push({
            day: Math.max(s.day, p.start + 1, d.splitStart + calendarProfile(d).duration - 7),
            name: l.name,
            phase: 'Finale',
            teams: p.finalists.map(name).join(' / ')
        });
    }
    for (const e of s.season?.events ?? []) {
        if (e.teamId !== d.id || e.status === 'complete') continue;
        const teams = e.status === 'qualified' ? e.teams : e.status === 'semifinal' ? e.round ?? [] : e.finalists;
        result.push({
            day: Math.max(s.day, e.status === 'qualified' ? e.start : e.status === 'semifinal' ? e.nextDay ?? e.start + 1 : e.start + 2),
            name: e.name,
            phase: e.status === 'qualified' ? (teams.length > 4 ? 'Quarts' : 'Demi-finales') : e.status === 'semifinal' ? 'Demi-finales' : 'Finale',
            teams: teams.map(name).join(' / ')
        });
    }
    return result.sort((a, b) => a.day - b.day);
}
