import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, createCareer, migrate } from './engine';
import { customCandidates, customCompetitions, customFixtures, customRounds } from './custom-competitions';
const start = () => createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
function setup(format: 'league' | 'double' | 'cup', count = 3) {
    const s = start(), d = s.divisions[0];
    return apply(s, {
        type: 'custom-create',
        teamId: d.id,
        name: 'Empire Cup',
        format,
        opponents: customCandidates(s, d.id).filter(c => c.league === d.league).slice(0, count).map(c => c.id),
        bestOf: 1,
        delay: 1,
        interval: 3
    });
}
test('aller-retour : six journées et deux rencontres inversées par paire', () => {
    let s = setup('double');
    const c = customCompetitions(s)[0];
    assert.equal(customRounds(c), 6);
    assert.equal(customFixtures(s).length, 6);
    s = apply(s, { type: 'advance', days: 7 });
    s = apply(s, { type: 'advance', days: 9 });
    const result = customCompetitions(s)[0], matches = s.season!.matches.filter(m => m.league === c.id);
    assert.equal(result.status, 'complete');
    assert.equal(matches.length, 12);
    for (const m of matches) assert.ok(matches.some(x => x.home === m.away && x.away === m.home));
    assert.ok(result.teams.every(t => t.wins + t.losses + t.draws === 6));
});
test('coupe : tableau persistant et vainqueur après deux tours', () => {
    let s = setup('cup');
    const c = customCompetitions(s)[0];
    assert.equal(customRounds(c), 2);
    assert.equal(customFixtures(s).length, 1);
    s = apply(s, { type: 'advance', days: 1 });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(customCompetitions(s)[0].bracket?.length, 2);
    s = apply(s, { type: 'advance', days: 3 });
    const result = customCompetitions(s)[0];
    assert.equal(result.status, 'complete');
    assert.equal(result.cupResults?.length, 3);
    assert.equal(result.winner, result.bracket?.[0]);
    assert.ok(!result.winner || result.teams.some(t => t.id === result.winner));
});
test('édition avant début et validation des formats', () => {
    let s = setup('league');
    const c = customCompetitions(s)[0];
    s = apply(s, { type: 'custom-edit', id: c.id, name: 'New Cup', format: 'cup', bestOf: 3, delay: 2, interval: 7 });
    assert.equal(customCompetitions(s)[0].name, 'New Cup');
    assert.equal(customCompetitions(s)[0].start, s.day + 2);
    assert.equal(customRounds(customCompetitions(s)[0]), 2);
    assert.throws(() => apply(s, { type: 'custom-edit', id: c.id, name: 'X', format: 'unknown', bestOf: 3, delay: 2, interval: 7 }));
    s = apply(s, { type: 'advance', days: 2 });
    assert.throws(() => apply(s, { type: 'custom-edit', id: c.id, name: 'X', bestOf: 3, delay: 2, interval: 7 }), /commencée/);
});
test('éditeur de clubs : trésorerie et stratégie isolées, cohérence des noms', () => {
    const s = setup('league'), comp = customCompetitions(s)[0], id = comp.teams[1].id, c = s.world!.clubs.find(c => c.id === id)!;
    const a = { type: 'edit-club', id, name: 'Club personnalisé', reputation: 77, cash: 123456, strategy: 'formation' };
    const n = apply(s, a), edited = n.world!.clubs.find(c => c.id === id)!;
    assert.equal(edited.cash, 123456);
    assert.equal(edited.strategy, 'formation');
    assert.equal(n.cash, s.cash);
    assert.equal(c.name, comp.teams[1].name);
    assert.equal(customCompetitions(n)[0].teams[1].name, a.name);
    assert.throws(() => apply(s, { ...a, cash: -1 }));
    assert.throws(() => apply(s, { ...a, strategy: 'invalid' }));
});
