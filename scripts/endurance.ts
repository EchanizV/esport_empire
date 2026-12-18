import assert from 'node:assert/strict';
import { createCareer, apply, migrate, enabledDisciplines } from '../packages/engine/engine';
import { talentProfile } from '../packages/engine/talent';
const game = process.argv[2] ?? '0', days = Number(process.argv[3] ?? 1095), discipline = enabledDisciplines.find(g => g.id === game);
if (!discipline || !Number.isSafeInteger(days) || days < 1 || days > 1095) throw Error('Usage: npm run test:endurance -- <game ID> <1-1095 jours>');
// Controlled fixture: a solvent owner, a complete roster with three-year contracts.
// This tests engine continuity, not the difficulty of recruitment or balancing.
let s = createCareer({ name: 'Recette endurance', mode: 'new', role: 'owner', game, cash: 10000000, seed: 7919 });
const d = s.divisions[0], roles = talentProfile(game).roles;
const roster = s.players.filter(p => p.game === game && !p.club && p.nationality === s.country).slice(0, discipline.size);
assert.equal(roster.length, discipline.size);
roster.forEach((p, i) => Object.assign(p, {
    club: 'SELF',
    divisionId: d.id,
    currentLeague: d.league,
    until: 1500,
    role: roles[i % roles.length],
    salary: 1000,
    age: 23,
    birthday: 0
}));
s = migrate(s);
const target = s.day + days;
let lastReport = s.day;
const initial = Date.now();
while (s.day < target) {
    const before = s.day;
    s = apply(s, { type: 'advance', days: Math.min(30, target - s.day) });
    assert.ok(s.day > before && s.day <= target);
    assert.equal(s.director?.status, 'employed');
    assert.ok(Number.isFinite(s.cash));
    assert.equal(new Set(s.players.map(p => p.id)).size, s.players.length);
    assert.equal(new Set(s.divisions.map(d => d.id)).size, s.divisions.length);
    assert.ok(s.players.every(p => Number.isFinite(p.rating) && Number.isFinite(p.morale) && p.morale >= 0 && p.morale <= 100));
    if (s.day - lastReport >= 180 || s.day === target) {
        const old = s;
        s = migrate(JSON.parse(JSON.stringify(s)));
        assert.equal(s.cash, old.cash);
        assert.equal(s.players.length, old.players.length);
        assert.equal(s.day, old.day);
        assert.equal(s.divisions[0].wins, old.divisions[0].wins);
        assert.equal(s.divisions[0].losses, old.divisions[0].losses);
        console.log(JSON.stringify({
            game,
            day: s.day,
            cash: s.cash,
            players: s.players.length,
            wins: s.divisions[0].wins,
            losses: s.divisions[0].losses,
            bytes: Buffer.byteLength(JSON.stringify(s))
        }));
        lastReport = s.day;
    }
}
console.log(`PASS ${game} ${days} jours (${Date.now() - initial} ms)`);
