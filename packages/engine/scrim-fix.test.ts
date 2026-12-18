import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, migrate } from './engine';
import { lineup, scrimLineup, scrimReadiness, leagueOf } from './ecosystem';
import { scrimOpponents, tickManagement } from './management';
import { tickWorld } from './world';
const setup = () => createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR', seed: 2, preseason: false });
test('V1.7.8 : cinq titulaires étrangers peuvent scrim, quota officiel intact, composition périmée ignorée', () => {
    let s = setup();
    const d = s.divisions[0];
    const ps = s.players.filter(p => p.club === 'SELF' && p.game === d.game);
    ps.forEach((p, i) => {
        p.residence = 'KR';
        p.nationality = 'KR';
        p.age = 20;
        p.until = s.day + 300;
        if (i >= 5) p.reserveSquad = true;
    });
    assert.ok(leagueOf(d).minLocal > 0);
    s.world!.tactics[d.id].lineup = ['stale'];
    assert.equal(lineup(s, d, 5).length, 0);
    assert.equal(scrimLineup(s, d, 5).length, 5);
    const r = scrimReadiness(s, d, 5);
    assert.equal(r.ready, true);
    assert.equal(r.official, false);
    assert.equal(r.manualFallback, true);
    const o = scrimOpponents(d, s)[0];
    s = apply(s, { type: 'scrim-request', teamId: d.id, opponentId: o.id, day: 4, format: 3, focus: 'collectif' });
    s.day = 4;
    tickManagement(s, () => .99);
    tickWorld(s);
    const x = s.management!.scrims[0];
    assert.equal(x.status, 'complete');
    assert.equal(x.playerIds?.length, 5);
    assert.deepEqual(s.world!.reports[x.id].players.map(p => p.id), x.playerIds);
    assert.equal(lineup(s, s.divisions[0], 5).length, 0);
    assert.equal(migrate(s).management!.scrims[0].playerIds?.length, 5);
});
test('V1.7.8 : adversaires uniques, ligue active prioritaire, identifiants conservés', () => {
    const s = setup(), d = s.divisions[0], os = scrimOpponents(d, s);
    assert.ok(os.length > 0);
    assert.equal(new Set(os.map(o => o.name.toLowerCase())).size, os.length);
    assert.equal(new Set(os.map(o => o.id)).size, os.length);
    assert.equal(os[0].id, d.opponentIds![0]);
    assert.ok(os.every(o => o.region === leagueOf(d).region));
});
test('V1.7.8 : quatre joueurs actifs et réserve ne suffisent pas', () => {
    const s = setup(), d = s.divisions[0];
    s.players.filter(p => p.club === 'SELF' && p.game === d.game).forEach((p, i) => {
        p.reserveSquad = i >= 4;
    });
    assert.equal(scrimReadiness(s, d, 5).count, 4);
    assert.throws(() => apply(s, { type: 'scrim-request', teamId: d.id, opponentId: scrimOpponents(d, s)[0].id, day: 4, format: 3, focus: 'collectif' }), /4\/5 joueurs/);
});
test('V1.7.8 : pas de faux conflit officiel avant le split', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR', seed: 2, preseason: true });
    const d = s.divisions[0];
    const day = d.splitStart - 56;
    assert.ok(day >= s.day + 2);
    s = apply(s, { type: 'scrim-request', teamId: d.id, opponentId: scrimOpponents(d, s)[0].id, day, format: 3, focus: 'collectif' });
    assert.equal(s.management!.scrims[0].day, day);
});
