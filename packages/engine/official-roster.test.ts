import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, migrate } from './engine';
import { officialReadiness, lineup, scrimLineup, region } from './ecosystem';
const setup = () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR', seed: 2, preseason: true });
    const d = s.divisions[0];
    const ps = s.players.filter(p => p.club === 'SELF' && p.game === '0');
    const nats = ['SE', 'DK', 'KR', 'KR', 'AE'];
    ps.forEach((p, i) => {
        p.nationality = nats[i];
        p.residence = region('0', nats[i]);
        p.age = i % 2 ? 18 : 16;
        p.birthday = 0;
        p.until = s.day + 365;
    });
    return { s, d, ps };
};
test('trois résidents et cinq postes : trois permis pendants, puis composition éligible après approbation', () => {
    const { s, d, ps } = setup();
    s.world!.permits = ps.slice(2).map(p => ({ playerId: p.id, country: 'FR', status: 'pending', ready: 46, until: 0, cost: 900 }));
    let r = officialReadiness(s, d, 5);
    assert.equal(r.count, 2);
    assert.equal(r.local, 2);
    assert.equal(r.ready, false);
    assert.equal(r.rows.filter(p => p.permit?.status === 'pending').length, 3);
    assert.equal(scrimLineup(s, d, 5).length, 5);
    s.day = 46;
    s.world!.permits.forEach(v => {
        v.status = 'approved';
        v.until = 730;
    });
    r = officialReadiness(s, d, 5);
    assert.equal(r.local, 3);
    assert.equal(r.ready, true);
    assert.equal(lineup(migrate(s), d, 5).length, 5);
});
test('composition manuelle obsolète : retour à la sélection réglementaire automatique', () => {
    const { s, d } = setup();
    s.world!.tactics[d.id].lineup = ['stale'];
    const r = officialReadiness(s, d, 5);
    assert.equal(r.manualFallback, true);
    assert.equal(r.ready, true);
    assert.equal(r.selected.length, 5);
});
test('contrat expiré et quota : aucun contournement des règles', () => {
    const { s, d, ps } = setup();
    ps[0].until = s.day;
    let r = officialReadiness(s, d, 5);
    assert.equal(r.ready, false);
    assert.ok(r.rows.find(p => p.id === ps[0].id)?.reasons.includes('Contrat expiré'));
    ps[0].until = 365;
    ps[0].residence = 'KR';
    r = officialReadiness(s, d, 5);
    assert.equal(r.count, 5);
    assert.equal(r.local, 2);
    assert.equal(r.ready, false);
});
