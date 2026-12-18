import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, migrate } from './engine';
import { age, interest, leagueOf, isLocal } from './ecosystem';
import { groupOpponents } from './group-trials';
import { projectCost, validateProject } from './project-terms';
import { messageContent } from './messages';
import { coachOpinion } from './management';
const start = () => createCareer({ name: 'Tryout club', game: '0', country: 'FR', status: 'fragile', role: 'owner', seed: 42 });
test('V1.7.1 : essai collectif avec ADC signé, quatre candidats et rapport individuel par mail', () => {
    let s = start();
    const d = s.divisions[0];
    const eligible = (p: typeof s.players[number]) => p.game === '0' && !p.club && p.rookie && age(s, p) >= leagueOf(d).age && isLocal(p, leagueOf(d)) && interest(s, p, d, { salary: p.salary, signing: 0, promise: 'starter' }).accepted;
    const adc = s.players.find(p => p.role === 'Carry' && eligible(p))!;
    assert.ok(adc);
    s = apply(s, {
        type: 'sign',
        id: adc.id,
        divisionId: d.id,
        salary: adc.salary,
        months: 12,
        buyout: 0,
        signing: 0,
        bonus: 0,
        fee: 0,
        promise: 'starter'
    });
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Coach local', salary: 1500 });
    const ids = [adc.id, ...['Top', 'Jungle', 'Mid', 'Support'].map(role => s.players.find(p => p.role === role && eligible(p))!.id)];
    assert.equal(new Set(ids).size, 5);
    for (const id of ids) s = apply(s, { type: 'group-select', teamId: d.id, id });
    const opponent = groupOpponents(s, d)[0];
    assert.ok(opponent);
    assert.throws(() => apply(s, { type: 'group-start', teamId: d.id, opponentId: 'invalid', days: 1 }));
    const cash = s.cash;
    s = apply(s, { type: 'group-start', teamId: d.id, opponentId: opponent.id, days: 2 });
    assert.equal(s.cash, cash - 200);
    assert.throws(() => apply(s, { type: 'group-start', teamId: d.id, opponentId: opponent.id, days: 1 }));
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(s.recruitment!.groupSelection![d.id].length, 5);
    s = apply(s, { type: 'advance', days: 2 });
    const t = s.recruitment!.groups![0];
    assert.equal(t.status, 'complete');
    assert.equal(t.sessions.length, 2);
    assert.equal(t.reports.length, 4);
    assert.ok(t.reports.every(r => r.peers.some(x => x.id === adc.id)));
    assert.ok(t.sessions.every(x => Math.max(x.home, x.away) === 2));
    assert.equal(s.players.filter(p => p.club === 'SELF').length, 1);
    const mail = s.season!.inbox.filter(m => m.data?.kind === 'tryout');
    assert.equal(mail.length, 2);
    assert.ok(mail.some(m => messageContent(m, s.name).sender === adc.name));
    assert.ok(coachOpinion(s, d, s.players.find(p => p.id === t.reports[0].playerId)!)?.observed);
});
test('V1.7.1 : engagements cumulables, devis et signature persistante', () => {
    let s = start();
    const d = s.divisions[0], p = s.players.find(p => p.game === '0' && !p.club && p.rookie && isLocal(p, leagueOf(d)) && interest(s, p, d, { salary: p.salary, signing: 0, promise: 'starter' }).accepted)!;
    const project = { english: true, higherLeague: true, equipment: true };
    assert.equal(projectCost(project), 550);
    assert.throws(() => validateProject({ unknown: true }));
    const offer = { salary: p.salary, signing: 0, promise: 'starter' };
    assert.ok(interest(s, p, d, { ...offer, project }).score >= interest(s, p, d, offer).score);
    const cash = s.cash;
    s = apply(s, { type: 'sign', id: p.id, divisionId: d.id, ...offer, months: 12, buyout: 0, bonus: 0, fee: 0, project });
    assert.equal(s.cash, cash - 550);
    assert.deepEqual(s.players.find(x => x.id === p.id)?.projectTerms, project);
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.players.find(x => x.id === p.id)?.projectTrainingDays, 3);
});
test('V1.7.1 : offre de projet négociée puis confirmée par le manager', () => {
    let s = start();
    const d = s.divisions[0];
    const p = s.players.find(p => p.game === '0' && !p.club && p.rookie && p.salary === 500 && isLocal(p, leagueOf(d)) && interest(s, p, d, { salary: 500, signing: 0, promise: 'starter', project: { equipment: true, higherLeague: true } }).accepted)!;
    assert.ok(p);
    s = apply(s, {
        type: 'negotiate',
        teamId: d.id,
        id: p.id,
        salary: 500,
        signing: 0,
        promise: 'starter',
        project: { equipment: true, higherLeague: true },
        months: 12,
        buyout: 0,
        bonus: 0,
        fee: 0
    });
    assert.equal(s.players.find(x => x.id === p.id)?.club, '');
    s = apply(s, { type: 'advance', days: 2 });
    const n = s.recruitment!.negotiations[0];
    assert.equal(n.status, 'accepted');
    const cash = s.cash;
    s = apply(s, { type: 'offer-confirm', offerId: n.id });
    assert.equal(s.players.find(x => x.id === p.id)?.club, 'SELF');
    assert.equal(s.cash, cash - 250);
    assert.equal(s.recruitment!.negotiations[0].status, 'signed');
    assert.equal(s.players.find(x => x.id === p.id)?.projectTerms?.higherLeague, true);
});
