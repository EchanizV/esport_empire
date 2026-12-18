import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, migrate, enabledDisciplines } from './engine';
import { leagues, countries, options, opponentName, leagueSize } from './ecosystem';
import { clubNameKey, documentedNames, fictionalClubName } from './club-catalog';
import { seedLeague } from './world';
import { scrimOpponents } from './management';

const career = () => createCareer({ name: 'Test catalogue', game: '0', country: 'FR', cash: 100000, seed: 42 });

test('V2.0.3 : aucun nom fictif identique dans les circuits actifs, y compris les circuits génériques', () => {
    const all = [...new Map([...leagues, ...enabledDisciplines.flatMap(g => countries.flatMap(c => options(g.id, c.id)))].map(l => [l.game + ':' + l.id, l])).values()];
    const names = new Set<string>();
    for (const l of all) for (let i = 0; i < leagueSize(l.id); i++) {
        const name = clubNameKey(fictionalClubName(l, i, leagues));
        assert.ok(!names.has(name), `${l.id}: ${name}`);
        names.add(name);
    }
    assert.ok(names.size > 10000);
});
test('V2.0.3 : circuits académiques présents et noms exacts, sans inventer des identités réelles', () => {
    const s = career();
    for (const id of ['lckcl', 'nacl', 'cd', 'lfl', 'lfl-2']) {
        const l = leagues.find(l => l.id === id)!;
        const clubs = s.world!.clubs.filter(c => c.league === id);
        assert.equal(clubs.length, 10);
        assert.deepEqual(clubs.map(c => c.name), documentedNames(l));
        for (const c of clubs.filter(c => c.rosterKind === 'simulated')) {
            assert.ok(s.players.filter(p => p.club === c.id).length >= 5);
            assert.ok(s.players.filter(p => p.club === c.id).every(p => p.identityKind === 'fictional'));
        }
    }
    assert.match(options('0', 'US').find(l => l.id === 'nacl')!.name, /LCS Academy/);
    assert.match(options('0', 'BR').find(l => l.id === 'cd')!.name, /CBLOL Academy/);
    assert.ok(s.world!.clubs.filter(c => c.game === '0').every(c => c.name !== 'Aegis'));
});
test('V2.0.3 : migration conserve IDs, contrats, classements et noms personnalisés', () => {
    const s = career(), d = s.divisions[0];
    const c = s.world!.clubs.find(c => c.id === d.opponentIds![0])!;
    const other = s.world!.clubs.find(c => c.id === 'lckcl:1')!;
    c.name = other.name = 'Aegis';
    const custom = s.world!.clubs.find(c => c.id === d.opponentIds![1])!;
    custom.name = 'Mon club personnalisé';
    d.opponents[0].name = 'Aegis';
    d.opponents[0].wins = 3;
    const before = JSON.parse(JSON.stringify(s.players));
    const migrated = migrate(s);
    assert.equal(migrated.world!.clubs.find(x => x.id === other.id)?.name, 'Nongshim Esports Academy');
    assert.equal(migrated.world!.clubs.find(x => x.id === custom.id)?.name, custom.name);
    assert.equal(migrated.divisions[0].opponents[0].name, opponentName(leagues.find(l => l.id === d.league)!, 0));
    assert.equal(migrated.divisions[0].opponents[0].wins, 3);
    assert.deepEqual(migrated.players, before);
    assert.equal(migrated.cash, s.cash);
    assert.deepEqual(migrate(migrated).world!.clubs, migrated.world!.clubs);
});
test('V2.0.3 : les scrims gardent tous les adversaires et le nom affiché correspond au club créé', () => {
    const s = career(), d = s.divisions[0], opponents = scrimOpponents(d, s);
    assert.ok(opponents.length > 100);
    assert.equal(new Set(opponents.map(o => clubNameKey(o.name))).size, opponents.length);
    for (const o of opponents.filter(x => !s.world!.clubs.some(c => c.id === x.id)).slice(0, 20)) {
        const pos = o.id.lastIndexOf(':'), l = leagues.find(l => l.id === o.id.slice(0, pos))!;
        seedLeague(s, l, l.countries[0], Number(o.id.slice(pos + 1)) + 1);
        assert.equal(s.world!.clubs.find(c => c.id === o.id)?.name, o.name);
    }
});
test('V2.0.3 : pas de doublon de T1 Academy quand T1 est le club joué', () => {
    const s = createCareer({ mode: 'real', club: 'T1', seed: 42 });
    const academy = s.divisions.find(d => d.league === 'lckcl')!;
    const rivals = s.world!.clubs.filter(c => c.league === 'lckcl');
    assert.equal(rivals.length, 9);
    assert.ok(rivals.every(c => c.name !== academy.name));
    assert.equal(new Set(rivals.map(c => c.name)).size, 9);
});

test('V2.0.3 : les clubs majeurs CBLOL et LCP sont présents et un nom personnalisé est protégé', () => {
    const s = career();
    for (const id of ['cblol', 'lcp']) {
        const l = leagues.find(l => l.id === id)!;
        assert.equal(s.world!.clubs.filter(c => c.league === id).length, 8);
        assert.deepEqual(s.world!.clubs.filter(c => c.league === id).map(c => c.name), documentedNames(l));
    }
    const c = s.world!.clubs.find(c => c.league === 'lfl-open')!;
    c.name = 'Aegis';
    c.nameKind = 'custom';
    assert.equal(migrate(s).world!.clubs.find(x => x.id === c.id)?.name, 'Aegis');
});
