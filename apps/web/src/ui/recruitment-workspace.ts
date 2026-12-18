import type { State, Player } from '../../../../packages/engine/engine';
import { campaignPoolOpen } from '../../../../packages/engine/recruitment';
import { pendingApplicants } from './pending-applicants';
type Evaluated = {
    player: Player;
    score: number;
    day: number;
    fit: number;
    recommendation: string;
    notes: string[]
};
export type RecruitmentView = 'detection' | 'tryouts' | 'interviews' | 'calendar';
export function visibleCampaigns(s: State | null, teamId: string) {
    return s?.recruitment?.campaigns.filter(c => c.teamId === teamId && !c.archived).slice().reverse() ?? [];
}
export function recruitmentWorkspace(s: State | null, teamId: string) {
    const empty = {
        waiting: [] as {
            player: Player;
            origin: string;
            selected: boolean
        }[],
        interviewed: [] as Evaluated[],
        newApplications: 0,
        offers: 0,
        activeTrials: 0,
        attention: 0,
        invitationActions: 0,
        recommendationActions: 0
    };
    const d = s?.divisions.find(x => x.id === teamId), r = s?.recruitment;
    if (!s || !d || !r || s.director?.status === 'unemployed') return empty;
    const players = new Map(s.players.filter(p => p.game === d.game).map(p => [p.id, p]));
    const active = new Set<string>(), tested = new Map<string, Evaluated>();
    const addReport = (id: string, score: number, day: number, fit: number, recommendation: string, notes: string[]) => {
        const p = players.get(id);
        if (p && (!tested.has(id) || tested.get(id)!.day <= day)) tested.set(id, { player: p, score, day, fit, recommendation, notes });
    };
    const trials = r.trials.filter(t => t.teamId === teamId), groups = (r.groups ?? []).filter(g => g.teamId === teamId);
    for (const t of trials) {
        if (t.status === 'active') active.add(t.playerId);
        if (t.status === 'complete' && t.report) addReport(t.playerId, t.report.score, t.sessions.at(-1)?.day ?? t.start, t.report.fit, t.report.recommendation, [t.report.coachNote, t.report.peers].filter(Boolean));
    }
    for (const g of groups) {
        if (g.status === 'active') g.candidates.forEach(id => active.add(id));
        if (g.status === 'complete') for (const x of g.reports) addReport(x.playerId, x.score, g.sessions.at(-1)?.day ?? g.start, x.fit, x.recommendation, x.peers.map(p => p.name + ' : ' + p.note));
    }
    for (const i of r.planning?.invitations ?? []) if (i.teamId === teamId && ['pending', 'accepted', 'counter'].includes(i.status)) active.add(i.playerId);
    const selected = new Set(r.groupSelection?.[teamId] ?? []), waiting = new Map<string, {
        player: Player;
        origin: string;
        selected: boolean
    }>(), fresh = new Set<string>();
    const add = (id: string, origin: string) => {
        const p = players.get(id);
        if (!p || p.club || active.has(id) || tested.has(id)) return;
        const old = waiting.get(id);
        if (old) {
            if (!old.origin.includes(origin)) old.origin += ' / ' + origin;
        } else waiting.set(id, { player: p, origin, selected: selected.has(id) });
    };
    for (const c of r.campaigns.filter(c => c.teamId === teamId && campaignPoolOpen(c))) for (const a of c.applications) {
        if (!c.archived && a.status === 'new' && !players.get(a.playerId)?.club && players.has(a.playerId)) fresh.add(a.playerId);
        if (['new', 'shortlisted', 'trial'].includes(a.status)) add(a.playerId, 'Détection');
    }
    for (const x of pendingApplicants(s, teamId)) add(x.playerId, 'Candidature spontanée');
    for (const id of selected) add(id, 'Composition retenue');
    for (const r0 of r.planning?.recommendations ?? []) if (r0.teamId === teamId && r0.status === 'retained') add(r0.playerId, 'Recommandation');
    const offers = r.negotiations.filter(n => n.teamId === teamId && n.expires >= s.day && ['accepted', 'counter'].includes(n.status) && players.has(n.playerId) && players.get(n.playerId)?.club !== 'SELF').length;
    const invitationActions = (r.planning?.invitations ?? []).filter(i => i.teamId === teamId && i.status === 'counter').length;
    const recommendationActions = (r.planning?.recommendations ?? []).filter(i => i.teamId === teamId && i.status === 'new' && players.has(i.playerId) && !players.get(i.playerId)?.club).length;
    return {
        invitationActions,
        recommendationActions,
        waiting: [...waiting.values()].sort((a, b) => Number(b.selected) - Number(a.selected) || a.player.name.localeCompare(b.player.name)),
        interviewed: [...tested.values()].sort((a, b) => b.day - a.day || b.score - a.score),
        newApplications: fresh.size,
        offers,
        attention: new Set([...waiting.keys(), ...fresh]).size + offers + invitationActions + recommendationActions,
        activeTrials: trials.filter(t => t.status === 'active').length + groups.filter(g => g.status === 'active').length
    };
}
