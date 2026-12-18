import { test } from 'node:test';
import assert from 'node:assert/strict';
import { organizationForTeam } from './organization-catalog';
import { documentedNames, clubNameKey } from './club-catalog';
import { leagues } from './ecosystem';
import { previewRoster } from './roster-preview';
import { createCareer, migrate } from './engine';

test('V2.1: exact academy affiliations, no guess for fictitious names', () => {
    assert.equal(organizationForTeam('T1 Esports Academy', '0', 'lckcl'), 'T1');
    assert.equal(organizationForTeam('T1 Esports Academy', '7', 'lckcl'), null);
    assert.equal(organizationForTeam('T1 Esports Academy', '0', 'prime'), null);
    assert.equal(organizationForTeam('Vitality.Bee', '0', 'lfl'), 'Team Vitality');
    assert.equal(organizationForTeam('Aegis', '0', 'lckcl'), null);
});
test('V2.1: league-specific team names, no duplicate keys in documented list', () => {
    for (const id of ['prime', 'nlc', 'vct-AM', 'vct-EMEA', 'vct-PAC', 'vct-CN', 'cs-ranked-EU']) {
        const list = documentedNames(leagues.find(l => l.id === id)!);
        assert.ok(list.length >= 10);
        assert.equal(new Set(list.map(clubNameKey)).size, list.length);
    }
    assert.ok(documentedNames(leagues.find(l => l.id === 'prime')!).includes('G2 NORD'));
    assert.ok(documentedNames(leagues.find(l => l.id === 'vct-CN')!).includes('EDward Gaming'));
});
test('V2.1: roster preview rejects homonyms and never fabricates unknown dates', () => {
    assert.equal(previewRoster([{id: 1, name: 'T1'}, {id: 2, name: 'T1'}], 'T1').status, 'ambiguous');
    assert.equal(previewRoster([{id: 1, name: 'T1 Academy'}], 'T1').status, 'missing');
    const record = previewRoster([{id: 1, name: 'T1', image_url: 'https://other.invalid/img', players: [{id: 10, name: 'Faker', birthday: 'not a date'}, {id: 10, name: 'Faker', birthday: null}]}], 'T1');
    assert.equal(record.status, 'review');
    assert.ok('players' in record);
    assert.equal(record.players!.length, 1);
    assert.equal(record.players![0].birthday, null);
    assert.equal(record.image, null);
});
test('V2.1: existing career identifiers and contracts preserved', () => {
    const state = createCareer({ name: 'Test Imperial', game: '0', country: 'FR', cash: 100000, seed: 42 });
    const before = JSON.parse(JSON.stringify(state.players));
    const loaded = migrate(JSON.parse(JSON.stringify(state)));
    assert.deepEqual(loaded.players, before);
    assert.equal(loaded.cash, state.cash);
    assert.deepEqual(loaded.world!.clubs.map(c => c.id), state.world!.clubs.map(c => c.id));
});
