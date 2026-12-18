import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply } from './engine';
import { customCandidates, customCompetitions, customTable } from './custom-competitions';
import { providerImage, resolvePlayer } from './real-media';
import { performanceContext } from './performance-context';
import { matchAnalysis } from './match-analysis';
import { play } from './season';
test('V1.2 : accepte seulement le CDN photo PandaScore en HTTPS', () => {
    assert.equal(providerImage('https://cdn.pandascore.co/images/player/image/1/test.png'), 'https://cdn.pandascore.co/images/player/image/1/test.png');
    for (const u of [
        'javascript:alert(1)',
        'http://cdn.pandascore.co/images/a',
        'https://cdn.pandascore.co.evil/images/a',
        'https://user@cdn.pandascore.co/images/a',
        'https://cdn.pandascore.co:81/images/a',
        'https://cdn.pandascore.co/other/a'
    ]) assert.equal(providerImage(u), null);
});
test('V1.3 : résolution stricte des homonymes, nationalité, club et identifiant', () => {
    const a = { id: 1, name: 'Caps', nationality: 'DK', current_team: { name: 'G2 Esports' } }, b = { id: 2, name: 'Caps', nationality: 'DK', current_team: { name: 'Other' } }, c = { id: 3, name: 'Caps', nationality: 'FR' };
    assert.equal(resolvePlayer([a, b, c], { alias: 'CAPS', country: 'DK' }), null);
    assert.equal(resolvePlayer([a, b, c], { alias: 'CAPS', country: 'DK', team: 'G2 Esports' })?.id, 1);
    assert.equal(resolvePlayer([a, b, c], { alias: 'CAPS', country: 'DK', providerId: 2 })?.id, 2);
    assert.equal(resolvePlayer([c], { alias: 'CAPS', country: 'DK' }), null);
});
test('V1.4 : fatigue tardive, morale et rythme tactique influencent la performance', () => {
    assert.equal(performanceContext('0', { morale: 50 }, 0, 'balanced', 0), 0);
    assert.ok(performanceContext('0', { morale: 90 }, 0, 'balanced', 0) > 0);
    assert.ok(performanceContext('0', { morale: 50 }, 90, 'aggressive', 1) < performanceContext('0', { morale: 50 }, 90, 'balanced', 1));
});
test('V1.5 : championnat personnalisé complet, calendrier, résultats et sauvegarde immuable', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
    const d = s.divisions[0], opponents = customCandidates(s, d.id).slice(0, 3).map(c => c.id);
    assert.equal(opponents.length, 3);
    const n = apply(s, { type: 'custom-create', teamId: d.id, name: 'Empire Invitational', opponents, bestOf: 1, delay: 1, interval: 3 });
    assert.equal(customCompetitions(s).length, 0);
    assert.throws(() => apply(n, { type: 'custom-create', teamId: d.id, name: 'Duplicate', opponents, bestOf: 3, delay: 1, interval: 3 }));
    const end = apply(JSON.parse(JSON.stringify(n)), { type: 'advance', days: 7 });
    const c = customCompetitions(end)[0];
    assert.equal(c.status, 'complete');
    assert.equal(c.round, 3);
    const matches = end.season!.matches.filter(m => m.league === c.id);
    assert.equal(matches.length, 6);
    assert.equal(new Set(matches.map(m => [m.home, m.away].sort().join('|'))).size, 6);
    assert.ok(matches.every(m => m.units.length <= 1));
    assert.ok(customTable(c).every(t => t.wins + t.losses + t.draws === 3));
});
test('V1.5 : validation des adversaires et annulation', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
    const d = s.divisions[0], id = customCandidates(s, d.id)[0].id;
    const a = { type: 'custom-create', teamId: d.id, name: 'Cup', opponents: [id], bestOf: 3, delay: 2, interval: 7 };
    assert.throws(() => apply(s, { ...a, opponents: [id, id, id] }));
    assert.throws(() => apply(s, { ...a, bestOf: 9 }));
    const n = apply(s, a), c = customCompetitions(n)[0];
    const end = apply(apply(n, { type: 'custom-cancel', id: c.id }), { type: 'advance', days: 3 });
    assert.equal(customCompetitions(end)[0].status, 'cancelled');
    assert.equal(end.season!.matches.filter(m => m.league === c.id).length, 0);
});
test('V1.6 : analyse du replay cohérente avec les événements et les unités', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
    const d = s.divisions[0], op = customCandidates(s, d.id).find(c => s.players.filter(p => p.club === c.id && p.game === d.game).length >= 5)!;
    const m = play(s, d.game, d.league, d.id, op.id);
    const a = matchAnalysis(m);
    assert.equal(a.events.reduce((sum, e) => sum + e.home + e.away + e.other, 0), m.timeline!.length);
    assert.ok(a.units.every(u => u.first >= 0));
    assert.ok(a.turns.every(i => i > 0 && i < m.timeline!.length));
});
