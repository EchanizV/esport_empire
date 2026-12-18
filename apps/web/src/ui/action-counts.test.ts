import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply } from '../../../../packages/engine/engine';
import { actionCounts, financeActionCounts, pendingApplicants } from './action-counts';
const start = () => createCareer({ name: 'Petit club', game: '0', country: 'FR', status: 'fragile', role: 'owner', seed: 42 });
test('V1.7.2 : candidatures spontanées, dédoublonnage, refus, signature et expiration', () => {
    let s = start();
    const d = s.divisions[0];
    const free = s.players.filter(p => p.game === d.game && !p.club);
    const [p, q, r] = free;
    s.day = 100;
    s.recruitment!.inbound = [
        { teamId: d.id, playerId: p.id, day: 99, status: 'new' },
        { teamId: d.id, playerId: p.id, day: 98, status: 'new' },
        { teamId: d.id, playerId: q.id, day: 10, status: 'new' },
        { teamId: d.id, playerId: r.id, day: 9, status: 'new' },
        { teamId: 'missing', playerId: r.id, day: 99, status: 'new' },
        { teamId: d.id, playerId: 'missing', day: 99, status: 'new' }
    ];
    assert.equal(pendingApplicants(s).length, 2);
    assert.equal(actionCounts(s, d.id).Effectifs, 2);
    assert.equal(pendingApplicants(s, 'other').length, 0);
    // Remove the duplicated historical entry to exercise the normal engine path.
    s.recruitment!.inbound.splice(1, 1);
    s = apply(s, { type: 'inbound-dismiss', teamId: d.id, id: p.id });
    assert.equal(actionCounts(s, d.id).Effectifs, 1);
    s.players.find(x => x.id === q.id)!.club = 'SELF';
    assert.equal(actionCounts(s, d.id).Effectifs, 0);
});
test('V1.7.2 : les compteurs suivent les offres et ne comptent pas les dossiers expirés', () => {
    let s = start();
    const d = s.divisions[0];
    s = apply(s, { type: 'commercial-tender' });
    assert.equal(financeActionCounts(s).sponsors, 0);
    s = apply(s, { type: 'advance', days: 3 });
    const before = financeActionCounts(s).sponsors;
    assert.ok(before > 0);
    assert.equal(actionCounts(s, d.id).Finances, before);
    const offer = s.treasury!.sponsors.find(x => ['offered', 'counter'].includes(x.status))!;
    s = apply(s, { type: 'commercial-confirm', id: offer.id });
    assert.equal(financeActionCounts(s).sponsors, before - 1);
    for (const x of s.treasury!.sponsors) x.expires = s.day - 1;
    assert.equal(financeActionCounts(s).sponsors, 0);
    assert.deepEqual(actionCounts(null, ''), {});
});
