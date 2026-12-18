import assert from 'node:assert/strict';
import { createCareer, apply, enabledDisciplines, migrate } from '../packages/engine/engine';
import { talentProfile } from '../packages/engine/talent';
const subset = process.argv.slice(2);
for (const g of enabledDisciplines.filter(g => !subset.length || subset.includes(g.id))) {
    let s = createCareer({ name: 'Recette ' + g.name, game: g.id, role: 'owner', cash: 1000000, seed: 7919 });
    const d = s.divisions[0], roles = talentProfile(g.id).roles;
    const roster = s.players.filter(p => p.game === g.id && !p.club && p.nationality === s.country).slice(0, g.size);
    assert.equal(roster.length, g.size);
    roster.forEach((p, i) => Object.assign(p, {
        club: 'SELF',
        divisionId: d.id,
        currentLeague: d.league,
        until: 500,
        role: roles[i % roles.length],
        salary: 1000,
        age: 23,
        birthday: 0
    }));
    s = migrate(s);
    for (const days of [30, 30, 25]) s = apply(s, { type: 'advance', days });
    assert.equal(s.day, 86);
    assert.ok(Number.isFinite(s.cash));
    assert.ok(s.divisions[0].wins + s.divisions[0].losses > 0);
    assert.ok(s.season?.honours.some(x => x.team === d.id));
    assert.equal(new Set(s.players.map(p => p.id)).size, s.players.length);
    console.log('PASS', g.id, g.name, s.divisions[0].wins, s.divisions[0].losses);
}
