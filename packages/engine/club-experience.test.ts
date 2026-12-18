import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, migrate } from './engine';
import { visibleWidgets, mediaStories, synergyRows, synergyBonus, trainingAvailability } from './club-experience';
import { staffMarket } from './staff';
import { interest, isLocal, leagueOf } from './ecosystem';
const start = () => createCareer({ name: 'Club 187', game: '0', country: 'FR', status: 'fragile', role: 'owner', seed: 42 });
test('dashboard : choix persistants et validation du widget', () => {
    let s = start();
    s = apply(s, { type: 'experience-widget', widget: 'news', visible: false });
    assert.ok(!visibleWidgets(migrate(JSON.parse(JSON.stringify(s)))).includes('news'));
    assert.throws(() => apply(s, { type: 'experience-widget', widget: 'bad', visible: false }), /Widget/);
});
test('staff : délégation opt-in et aucune signature autonome', () => {
    let s = start();
    for (const role of ['Scout', 'Commercial']) {
        const c = staffMarket(s, role, '')[0];
        s = apply(s, { type: 'staff-hire', id: c.id, role, teamId: '', salary: c.salary, months: 6 });
    }
    s = apply(s, { type: 'delegate', task: 'recruitment', mode: 'auto' });
    s = apply(s, { type: 'delegate', task: 'commerce', mode: 'auto' });
    s = apply(s, { type: 'advance', days: 6 });
    assert.ok(s.shortlist.length > 0);
    assert.ok(s.treasury!.sponsors.some(x => x.origin === 'tender'));
    assert.ok(!s.treasury!.sponsors.some(x => x.status === 'active'));
    assert.equal(s.players.filter(p => p.club === 'SELF').length, 0);
});
test('presse : entretien hebdomadaire, réponse unique, archive du courrier', () => {
    let s = apply(start(), { type: 'advance', days: 6 });
    const i = mediaStories(s).find(x => x.kind === 'interview')!;
    assert.ok(i);
    const fans = s.fans;
    s = apply(s, { type: 'experience-interview', id: i.id, answer: 'collective' });
    assert.equal(s.fans, fans + 6);
    assert.throws(() => apply(s, { type: 'experience-interview', id: i.id, answer: 'collective' }), /indisponible/);
    const m = s.season!.inbox[0];
    s = apply(s, { type: 'experience-mail', id: m.id, archived: true });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(s.season!.inbox.find(x => x.id === m.id)?.archived, true);
    assert.equal(s.season!.inbox.find(x => x.id === m.id)?.read, true);
    s = apply(s, { type: 'experience-mail', id: m.id, archived: false });
    assert.equal(s.season!.inbox.find(x => x.id === m.id)?.archived, false);
});
test('duos : atelier limité, bonus sportif et conservation des liens', () => {
    let s = start(), d = s.divisions[0];
    for (const p of s.players.filter(p => p.game === d.game && !p.club).slice(0, 2)) {
        Object.assign(p, { club: 'SELF', divisionId: d.id, until: 360 });
    }
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Coach', salary: 1500 });
    const row = synergyRows(s, d)[0];
    assert.ok(row);
    s = apply(s, { type: 'experience-pair', teamId: d.id, id: row.a.id, otherId: row.b.id });
    assert.equal(synergyRows(s, d)[0].practice, 4);
    assert.ok(synergyBonus(s, [row.a, row.b]) > 0);
    assert.throws(() => apply(s, { type: 'experience-pair', teamId: d.id, id: row.a.id, otherId: row.b.id }), /semaine/);
});
test('contrat études : intérêt, offre différée puis signature, salaire inchangé', () => {
    let s = start();
    const d = s.divisions[0];
    const p = s.players.find(p => p.game === '0' && !p.club && p.rookie && p.age <= 23 && isLocal(p, leagueOf(d)) && interest(s, p, d, { salary: Math.max(500, p.salary), signing: 0, promise: 'starter', schedule: 'study' }).accepted)!;
    assert.ok(p);
    const terms = { salary: p.salary, months: 12, buyout: 0, signing: 0, bonus: 0, fee: 0, promise: 'starter', schedule: 'study' as const };
    assert.ok(interest(s, p, d, { ...terms, schedule: 'study' }).score >= interest(s, p, d, { ...terms, schedule: 'full' }).score);
    s = apply(s, { type: 'negotiate', teamId: d.id, id: p.id, ...terms });
    s = apply(s, { type: 'advance', days: 2 });
    const n = s.recruitment!.negotiations.at(-1)!;
    assert.equal(n.status, 'accepted');
    s = apply(s, { type: 'offer-confirm', offerId: n.id });
    const signed = s.players.find(x => x.id === p.id)!;
    assert.equal(signed.schedule, 'study');
    assert.equal(signed.salary, p.salary);
    assert.equal(trainingAvailability(signed), .65);
});
test('délégation sans personnel : aucun appel d’offres ni shortlist automatique', () => {
    let s = start();
    s = apply(s, { type: 'delegate', task: 'commerce', mode: 'auto' });
    s = apply(s, { type: 'delegate', task: 'recruitment', mode: 'auto' });
    s = apply(s, { type: 'advance', days: 6 });
    assert.equal(s.shortlist.length, 0);
    assert.ok(!s.treasury!.sponsors.some(x => x.origin === 'tender'));
});
test('rumeur liée à un dossier réel de la carrière et fil limité au mandat', () => {
    let s = start(), d = s.divisions[0];
    const p = s.players.find(p => p.game === d.game && !p.club)!;
    Object.assign(p, { club: 'SELF', divisionId: d.id, until: 360 });
    const c = s.world!.clubs.find(c => c.game === d.game)!;
    s.world!.bids.push({
        id: 'rumour-bid',
        clubId: c.id,
        teamId: d.id,
        playerId: p.id,
        seller: 'SELF',
        fee: 1000,
        salary: 500,
        day: s.day,
        expires: s.day + 10,
        status: 'pending'
    });
    s = apply(s, { type: 'advance', days: 6 });
    assert.ok(mediaStories(s).some(x => x.kind === 'rumour' && x.title.includes(p.name)));
    s.name = 'Autre club';
    assert.equal(mediaStories(s).length, 0);
});
