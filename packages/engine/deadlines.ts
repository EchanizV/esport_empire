import { needsTransferReply } from './market-decisions';
import type { State } from './engine';

export interface Deadline {
    lastDay: number;
    target: 'sponsors' | 'bank' | 'capital' | 'player' | 'transfer';
    id: string;
    amount: number;
}

// Offers remain valid on their expiry date. Contracts end at the start of that day.
export function deadlines(s: State, horizon = 30): Deadline[] {
    if (s.director?.status === 'unemployed') return [];
    const items: Deadline[] = [];
    function add(target: Deadline['target'], id: string, lastDay: number, amount: number) {
        if (lastDay >= s.day && lastDay <= s.day + horizon)
            items.push({ target, id, lastDay, amount });
    }
    const ready = (x: {status: string}) => ['offered', 'counter'].includes(x.status);
    for (const x of s.treasury?.sponsors ?? [])
        if (ready(x)) add('sponsors', x.brandId, x.expires, x.monthly);
    for (const x of s.treasury?.loans ?? [])
        if (ready(x)) add('bank', x.bankId, x.expires, x.amount);
    for (const x of s.funding?.deals ?? [])
        if (ready(x)) add('capital', x.investorId, x.expires, x.amount);
    for (const b of s.world?.bids ?? []) {
        if (b.expires < s.day || b.expires > s.day + horizon || (b.seller !== 'SELF' && b.clubId !== 'SELF')) continue;
        if (needsTransferReply(b,s.day,s.players.find(p=>p.id===b.playerId)))
            add('transfer',b.id,b.expires,b.counterFee ?? b.fee);
    }
    for (const p of s.players)
        if (p.club === 'SELF') add('player', p.id, p.until - 1, p.salary);
    return items.sort((a,b) => a.lastDay - b.lastDay);
}

export function advanceReport(before: State, after: State) {
    const seen = new Set(before.season?.inbox.map(m => m.id));
    return {
        days: after.day - before.day,
        cash: after.cash - before.cash,
        fans: after.fans - before.fans,
        messages: after.season?.inbox.filter(m => !seen.has(m.id)).length ?? 0
    };
}
