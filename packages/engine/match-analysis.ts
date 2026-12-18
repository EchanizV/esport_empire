import type { Match } from './season';
export function matchAnalysis(m: Match) {
    const events = m.timeline ?? [];
    const units = m.units.map(u => {
        const first = events.findIndex(e => e.at.startsWith(u.name + ' · '));
        return { ...u, first };
    });
    const groups = new Map<string, {
        label: string;
        home: number;
        away: number;
        other: number
    }>();
    for (const e of events) {
        const label = e.kind ?? 'action', row = groups.get(label) ?? { label, home: 0, away: 0, other: 0 };
        if (e.team === m.home) row.home++;
        else if (e.team === m.away) row.away++;
        else row.other++;
        groups.set(label, row);
    }
    const actors = new Map<string, number>();
    for (const e of events) if (e.actorId) actors.set(e.actorId, (actors.get(e.actorId) ?? 0) + 1);
    return {
        units,
        events: [...groups.values()],
        leaders: [...actors].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id)).slice(0, 5),
        turns: events.map((e, index) => ({ e, index })).filter(({ e, index }) => index > 0 && Math.sign(e.momentum ?? 0) !== Math.sign(events[index - 1].momentum ?? 0) && (e.momentum ?? 0) !== 0).map(({ index }) => index)
    };
}
