import type { State } from '../../../../packages/engine/engine';

export function pendingApplicants(s: State | null, teamId?: string) {
    if (!s || s.director?.status === 'unemployed') return [];
    const teams = new Map(s.divisions.map(d => [d.id, d]));
    const players = new Map(s.players.map(p => [p.id, p]));
    const seen = new Set<string>();
    return (s.recruitment?.inbound ?? []).slice().sort((a, b) => b.day - a.day).flatMap(x => {
        const p = players.get(x.playerId), d = teams.get(x.teamId), key = JSON.stringify([x.teamId, x.playerId]);
        if (x.status !== 'new' || s.day - x.day > 90 || x.day > s.day || !p || p.club || !d || d.game !== p.game || (teamId && x.teamId !== teamId) || seen.has(key)) return [];
        seen.add(key);
        return [{ ...x, player: p, division: d }];
    });
}
