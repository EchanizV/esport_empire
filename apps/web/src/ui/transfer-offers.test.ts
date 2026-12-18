import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clubTransferOffers } from './transfer-offers';
import type { Bid } from '../../../../packages/engine/world';
const bid = (id: string, seller: string, clubId: string, status = 'pending', expires = 30): Bid => ({ id, seller, clubId, status, expires, playerId: id, teamId: 'team', fee: 10000, salary: 2000, day: 10 });
test('Mercato : aucune ligne vide pour les transferts IA, filtres reçus/envoyés et historique', () => {
    const bids = [bid('ai', 'club-a', 'club-b'), bid('sale', 'SELF', 'club-a'), bid('buy', 'club-b', 'SELF'), bid('old', 'SELF', 'club-a', 'signed'), bid('expired', 'club-a', 'SELF', 'pending', 9)];
    assert.deepEqual(clubTransferOffers(bids, 10).map(b => b.id).sort(), ['buy', 'sale']);
    assert.deepEqual(clubTransferOffers(bids, 10, 'incoming').map(b => b.id), ['sale']);
    assert.deepEqual(clubTransferOffers(bids, 10, 'outgoing').map(b => b.id), ['buy']);
    assert.equal(clubTransferOffers(bids, 10, 'all', false).length, 4);
    assert.equal(clubTransferOffers([bids[0]], 10).length, 0);
    assert.equal(bids.length, 5);
});
