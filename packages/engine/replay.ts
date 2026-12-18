import type { Match } from './season';
export type ReplayPoint = {
    id: string;
    home: boolean;
    x: number;
    y: number;
    label: string;
    active: boolean
};
export function replayFrame(m: Match, step: number, family: string) {
    const events = m.timeline ?? [], i = Math.max(0, Math.min(events.length - 1, Math.floor(step))), e = events[i];
    const unit = family === 'BR' ? 'Lobby' : e?.at.split(' · ')[0] ?? '', unitEvents = events.slice(0, i + 1).filter(x => family === 'BR' || x.at.split(' · ')[0] === unit), score = (home: boolean) => unitEvents.filter(x => x.team === (home ? m.home : m.away)).length;
    const points: ReplayPoint[] = [];
    for (const home of [true, false]) {
        const players = m.players.filter(p => p.team === (home ? m.home : m.away));
        const n = players.length;
        players.forEach((p, j) => {
            const attacking = e?.team === p.team, progress = attacking ? 0.65 : 0.25, osc = Math.sin((i + 1) * 1.3 + j * 2.1) * 12;
            let x = home ? 40 + progress * 150 : 320 - progress * 150, y = 25 + (j + 1) * 110 / (n + 1) + osc;
            if (family === 'MOBA') {
                const lane = j === 0 ? 0 : j === 1 ? 1 : j === 2 ? 2 : 3;
                x = home ? 36 + progress * 190 : 324 - progress * 190;
                y = [30, 64, 80, 130][lane] + osc * .4;
            }
            if (family === 'RACE') {
                x = 180 + 130 * Math.cos((i + 1) * .7 + (home ? 0 : .3));
                y = 80 + 52 * Math.sin((i + 1) * .7 + (home ? 0 : .3));
            }
            const active = e?.actorId === p.id;
            if (active) {
                const zone = e.zone ?? '';
                x = zone === 'Base' ? (home ? 315 : 45) : zone === 'Top' ? 90 : zone === 'Bot' ? 265 : 180;
                y = zone === 'A' || zone === 'Top' ? 35 : zone === 'B' || zone === 'Bot' ? 125 : 80;
            }
            const saved = e?.positions?.find(q => q.id === p.id);
            if (saved) {
                x = saved.x;
                y = saved.y;
            }
            points.push({ id: p.id, home, x: Math.round(x), y: Math.round(y), label: p.pick, active });
        });
    }
    if (family === 'BR' && points.length === 0) {
        const unique = [...new Map(events.map(v => [v.team, v])).values()];
        unique.forEach((v, j) => {
            const t = j * 2.399963, rad = 12 + Math.sqrt(j + 1) * 11;
            points.push({
                id: v.team,
                home: v.team === m.home,
                x: Math.round(180 + Math.cos(t) * rad),
                y: Math.round(80 + Math.sin(t) * rad * .65),
                label: v.text.split(' · ')[0],
                active: v.team === e?.team
            });
        });
    }
    const previous = events.slice(0, i + 1), completed = m.units.filter(u => previous.some(v => v.at.startsWith(u.name + ' · ')) && (!e?.at.startsWith(u.name + ' · ') || i === events.length - 1 || events[i + 1]?.at.split(' · ')[0] !== unit));
    const series: [number, number] = [completed.filter(u => u.home > u.away).length, completed.filter(u => u.away > u.home).length];
    return {
        unit,
        points,
        home: score(true),
        away: score(false),
        event: e,
        series,
        unitScore: e?.score ?? null,
        momentum: e?.momentum ?? 0
    };
}
