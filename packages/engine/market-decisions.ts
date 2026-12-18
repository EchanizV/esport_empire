import type { Player } from './engine';
import type { Bid } from './world';

type Candidate = Pick<Player,'id'|'role'|'rating'|'potential'|'salary'|'club'|'buyout'>;
export const motives = {
    vacancy: 'Nous cherchons à couvrir un poste vacant.',
    formation: 'Nous voulons développer ce joueur sur plusieurs saisons.',
    performance: 'Nous recherchons un renfort immédiatement compétitif.',
    economy: 'Notre priorité est de maîtriser le coût du recrutement.'
};
export type Motive = keyof typeof motives;

// One pass, no change to the player pool or the simulation random stream.
export function chooseTarget<T extends Candidate>(pool: readonly T[], roster: readonly Candidate[],
    strategy: string, budget: number, direct = false) {
    const starters = new Map<string | undefined,number>();
    for (const p of roster) starters.set(p.role,Math.max(starters.get(p.role) ?? 0,p.rating));
    let best: {player:T; score:number; motive:Motive} | undefined;
    for (const p of pool) {
        const fee = p.club ? Math.ceil(p.buyout * .9) : 0;
        const cost = fee + (direct ? 3 * p.salary : 4 * Math.ceil(p.salary * 1.42));
        if (cost > budget) continue;
        const incumbent = starters.get(p.role);
        const need = incumbent === undefined ? 25 : Math.max(-12,Math.min(12,p.rating-incumbent)) * .5;
        const growth = Math.max(0,p.potential-p.rating);
        const burden = cost / Math.max(1,budget);
        const score = p.rating + need + growth * (strategy==='formation' ? .85 : .08)
            - burden * (strategy==='rentabilité' ? 45 : 8);
        const motive = incumbent === undefined ? 'vacancy' : strategy==='formation' ? 'formation' :
            strategy==='rentabilité' ? 'economy' : 'performance';
        if (!best || score > best.score || (score === best.score && p.id < best.player.id))
            best = {player:p,score,motive};
    }
    return best;
}

export function needsTransferReply(b: Bid, day:number, player?: Pick<Player,'club'>) {
    return b.expires >= day && player?.club === b.seller &&
        ((b.seller === 'SELF' && b.status === 'pending') ||
         (b.clubId === 'SELF' && ['accepted','counter'].includes(b.status)));
}
