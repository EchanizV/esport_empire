import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, createCareer, migrate } from '../../../../packages/engine/engine';
import { age, interest, leagueOf, isLocal } from '../../../../packages/engine/ecosystem';
import { groupOpponents } from '../../../../packages/engine/group-trials';
import { recruitmentWorkspace, visibleCampaigns } from './recruitment-workspace';
import { actionCounts } from './action-counts';
const start = () => createCareer({ name: 'Atelier recrutement', game: '0', country: 'FR', status: 'fragile', role: 'owner', seed: 42 });
test('V1.7.4 : vivier dédoublonné, refus, équipe et candidature spontanée', () => {
    const s = start(), d = s.divisions[0], r = s.recruitment!;
    const [p, q, z] = s.players.filter(p => p.game === d.game && !p.club);
    r.campaigns = [
        {
            id: 'c',
            teamId: d.id,
            role: 'Tous',
            minAge: 16,
            maxAge: 30,
            minScore: 0,
            localOnly: false,
            start: s.day,
            end: s.day + 3,
            capacity: 10,
            closed: false,
            applications: [
                { playerId: p.id, day: s.day, status: 'new', motivation: '' },
                { playerId: q.id, day: s.day, status: 'rejected', motivation: '' }
            ]
        }
    ];
    r.inbound = [{ teamId: d.id, playerId: p.id, day: s.day, status: 'new' }, { teamId: d.id, playerId: z.id, day: s.day, status: 'new' }];
    r.groupSelection = { [d.id]: [p.id] };
    let v = recruitmentWorkspace(s, d.id);
    assert.equal(v.waiting.length, 2);
    assert.equal(v.newApplications, 1);
    assert.equal(v.attention, 2);
    assert.equal(actionCounts(s, d.id)['Détections & essais'], 2);
    assert.equal(v.waiting[0].player.id, p.id);
    assert.equal(v.waiting[0].origin, 'Détection / Candidature spontanée / Composition retenue');
    assert.equal(v.waiting[0].selected, true);
    assert.equal(recruitmentWorkspace(s, 'absent').waiting.length, 0);
    assert.equal(recruitmentWorkspace(null, '').waiting.length, 0);
    s.players.find(x => x.id === p.id)!.club = 'SELF';
    r.inbound[1].status = 'dismissed';
    v = recruitmentWorkspace(s, d.id);
    assert.equal(v.waiting.length, 0);
    assert.equal(v.newApplications, 0);
});
test('V1.7.4 : passage réel du tryout collectif aux entretiens, rapports conservés après sauvegarde', () => {
    let s = start();
    const d = s.divisions[0];
    const eligible = (p: typeof s.players[number]) => p.game === '0' && !p.club && p.rookie && age(s, p) >= leagueOf(d).age && isLocal(p, leagueOf(d)) && interest(s, p, d, { salary: p.salary, signing: 0, promise: 'starter' }).accepted;
    const ids = ['Top', 'Jungle', 'Mid', 'Carry', 'Support'].map(role => s.players.find(p => p.role === role && eligible(p))!.id);
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Coach local', salary: 1500 });
    for (const id of ids) s = apply(s, { type: 'group-select', teamId: d.id, id });
    assert.equal(recruitmentWorkspace(s, d.id).waiting.length, 5);
    const opp = groupOpponents(s, d)[0];
    s = apply(s, { type: 'group-start', teamId: d.id, opponentId: opp.id, days: 1 });
    let v = recruitmentWorkspace(s, d.id);
    assert.equal(v.waiting.length, 0);
    assert.equal(v.activeTrials, 1);
    assert.equal(v.interviewed.length, 0);
    s = apply(s, { type: 'advance', days: 1 });
    s = migrate(JSON.parse(JSON.stringify(s)));
    v = recruitmentWorkspace(s, d.id);
    assert.equal(v.activeTrials, 0);
    assert.equal(v.waiting.length, 0);
    assert.equal(v.interviewed.length, 5);
    assert.ok(v.interviewed.every(p => ids.includes(p.player.id) && Number.isFinite(p.score) && p.recommendation));
});
test('V1.7.4 : dernier rapport individuel et compteur des offres à traiter', () => {
    const s = start(), d = s.divisions[0], r = s.recruitment!;
    const p = s.players.find(p => p.game === d.game && !p.club)!;
    const report = { score: 62, fit: 65, recommendation: 'À approfondir', peers: 'Avis favorable', coachNote: 'Bon essai' };
    r.trials = [
        {
            id: 't1',
            teamId: d.id,
            playerId: p.id,
            start: s.day,
            days: 2,
            focus: 'balanced',
            status: 'complete',
            coach: 'Coach',
            sessions: [],
            report
        },
        {
            id: 't2',
            teamId: d.id,
            playerId: p.id,
            start: s.day + 1,
            days: 2,
            focus: 'balanced',
            status: 'complete',
            coach: 'Coach',
            sessions: [],
            report: { ...report, score: 75 }
        }
    ];
    const offer = { salary: 500, months: 12, buyout: 0, signing: 0, bonus: 0, fee: 0, promise: 'none' };
    r.negotiations = [
        { id: 'n1', teamId: d.id, playerId: p.id, offer, status: 'accepted', sent: s.day, expires: s.day + 2, reply: '' },
        { id: 'n2', teamId: d.id, playerId: p.id, offer, status: 'counter', sent: s.day, expires: s.day - 1, reply: '' }
    ];
    const v = recruitmentWorkspace(s, d.id);
    assert.equal(v.interviewed.length, 1);
    assert.equal(v.interviewed[0].score, 75);
    assert.equal(v.offers, 1);
    assert.equal(v.attention, 1);
    assert.equal(v.interviewed[0].notes.length, 2);
});
test('V1.7.5 : archivage persistant sans perte de candidatures ni de rapports', () => {
    let s = start();
    const d = s.divisions[0];
    const [p, q] = s.players.filter(p => p.game === d.game && !p.club);
    s = apply(s, {
        type: 'campaign-open',
        teamId: d.id,
        role: 'Tous',
        minAge: 16,
        maxAge: 30,
        minScore: 0,
        localOnly: false,
        days: 3,
        capacity: 10
    });
    const id = s.recruitment!.campaigns[0].id;
    s.recruitment!.campaigns[0].applications = [{ playerId: p.id, day: s.day, status: 'new', motivation: '' }, { playerId: q.id, day: s.day, status: 'trial', motivation: '' }];
    s.recruitment!.trials.push({
        id: 'trial-test',
        teamId: d.id,
        playerId: q.id,
        start: s.day,
        days: 2,
        focus: 'balanced',
        status: 'complete',
        coach: 'Coach',
        sessions: [],
        report: { score: 70, fit: 65, recommendation: 'Favorable', peers: 'Bon', coachNote: 'Bon' }
    });
    assert.throws(() => apply(s, { type: 'campaign-archive', teamId: d.id, campaignId: id }), /clôturée/);
    s = apply(s, { type: 'campaign-close', teamId: d.id, campaignId: id });
    assert.equal(visibleCampaigns(s, d.id).length, 1);
    const cash = s.cash;
    s = apply(s, { type: 'campaign-archive', teamId: d.id, campaignId: id });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(s.cash, cash);
    assert.equal(visibleCampaigns(s, d.id).length, 0);
    assert.equal(s.recruitment!.campaigns[0].applications.length, 2);
    const v = recruitmentWorkspace(s, d.id);
    assert.equal(v.newApplications, 0);
    assert.equal(v.waiting.length, 0);
    assert.equal(v.interviewed[0].player.id, q.id);
    assert.equal(v.attention, 0);
    s = apply(s, {
        type: 'campaign-open',
        teamId: d.id,
        role: 'Tous',
        minAge: 16,
        maxAge: 30,
        minScore: 0,
        localOnly: false,
        days: 3,
        capacity: 10
    });
    assert.equal(visibleCampaigns(s, d.id).length, 1);
    assert.notEqual(s.recruitment!.campaigns[1].id, id);
});
test('V1.7.5 : archive uniquement une campagne clôturée de la division concernée', () => {
    let s = start();
    const d = s.divisions[0];
    s = apply(s, {
        type: 'campaign-open',
        teamId: d.id,
        role: 'Tous',
        minAge: 16,
        maxAge: 30,
        minScore: 0,
        localOnly: false,
        days: 3,
        capacity: 10
    });
    const c = s.recruitment!.campaigns[0];
    c.closed = true;
    assert.throws(() => apply(s, { type: 'campaign-archive', teamId: 'unknown', campaignId: c.id }), /Équipe inconnue/);
    assert.throws(() => apply(s, { type: 'campaign-archive', teamId: d.id, campaignId: 'unknown' }), /clôturée/);
    assert.equal(visibleCampaigns(s, d.id).length, 1);
});
