import type { Bid } from '../../../../packages/engine/world';

export type TransferDirection = 'all' | 'incoming' | 'outgoing';

/** Filter before rendering: AI-to-AI transfers must never create empty DOM rows. */
export function clubTransferOffers(
    bids: readonly Bid[],
    day: number,
    direction: TransferDirection = 'all',
    activeOnly = true
): Bid[] {
    return bids.filter(b => {
        const incoming = b.seller === 'SELF';
        const outgoing = b.clubId === 'SELF';
        if (!incoming && !outgoing) return false;
        if (direction === 'incoming' && !incoming) return false;
        if (direction === 'outgoing' && !outgoing) return false;
        return !activeOnly || (['pending', 'counter', 'accepted'].includes(b.status) && b.expires >= day);
    }).sort((a, b) => b.day - a.day || b.id.localeCompare(a.id));
}
