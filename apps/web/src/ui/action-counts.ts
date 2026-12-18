import { needsTransferReply } from '../../../../packages/engine/market-decisions';
import { mediaStories } from '../../../../packages/engine/club-experience';
import type { State } from '../../../../packages/engine/engine';
import { pendingApplicants } from './pending-applicants';
import { recruitmentWorkspace } from './recruitment-workspace';
export { pendingApplicants } from './pending-applicants';

// A single projection of the current career; never persist duplicate counters.
export function financeActionCounts(s: State | null) {
    const ready = (x: {
        status: string;
        expires: number
    }) => !!s && ['offered', 'counter'].includes(x.status) && x.expires >= s.day;
    if (!s || s.director?.status === 'unemployed') return { capital: 0, bank: 0, sponsors: 0 };
    return {
        capital: (s.funding?.deals ?? []).filter(ready).length,
        bank: (s.treasury?.loans ?? []).filter(ready).length,
        sponsors: (s.treasury?.sponsors ?? []).filter(ready).length
    };
}
export function actionCounts(s: State | null, teamId: string): Record<string, number> {
    if (!s) return {};
    const count: Record<string, number> = {
        Messagerie: (s.season?.inbox ?? []).filter(m => !m.read).length,
        'Ma carrière': (s.director?.jobs ?? []).filter(j => j.status === 'offered').length
    };
    if (s.director?.status === 'unemployed') return count;
    const playerMap = new Map(s.players.map(p => [p.id, p]));
    const team = (x: {
        teamId: string
    }) => x.teamId === teamId;
    const scope = (x: {
        teamId: string;
        club: string;
        mandate: number
    }) => team(x) && x.club === s.name && x.mandate === (s.director?.started ?? 1);
    const live = (x: {
        expires: number
    }) => x.expires >= s.day;
    const finance = financeActionCounts(s);
    count['Conférences de presse'] = mediaStories(s).filter(x => x.kind === 'interview' && !x.answered && x.day >= s.day - 7 && s.divisions.some(d => d.id === x.teamId)).length;
    count['Finances'] = finance.capital + finance.bank + finance.sponsors;
    count['Effectifs'] = pendingApplicants(s).length;
    count['Détections & essais'] = recruitmentWorkspace(s, teamId).attention;
    count['Marché mondial'] = (s.world?.bids ?? []).filter(b => {
        const p = playerMap.get(b.playerId);
        return (b.teamId || p?.divisionId) === teamId && needsTransferReply(b,s.day,p);
    }).length;
    count['Marché des slots'] = (s.world?.slotNegotiations ?? []).filter(x => team(x) && live(x) && ['accepted', 'counter'].includes(x.status)).length;
    count['Contrats futurs'] = (s.careerOptions?.future ?? []).filter(x => live(x) && ['accepted', 'counter'].includes(x.status) && s.divisions.some(d => d.id === x.teamId)).length;
    count['Enchères de joueurs'] = (s.transferMarket?.auctions ?? []).filter(x => scope(x) && live(x) && x.status === 'decision').length;
    count['Prêts de joueurs'] = (s.season?.sport?.loans ?? []).filter(x => scope(x) && live(x) && x.status === 'offered').length + (s.transferMarket?.outgoing ?? []).filter(x => scope(x) && live(x) && x.status === 'offered').length;
    count['Académie'] = (s.season?.sport?.academy ?? []).filter(x => scope(x) && x.status === 'ready').length;
    return count;
}
