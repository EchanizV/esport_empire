import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, disciplines, enabledDisciplines, isEnabledGame } from './engine';
const start = () => createCareer({ name: 'Test', mode: 'new', game: '0', cash: 100000, seed: 42 });
test('catalogue : 32 disciplines actives, 71 identifiants historiques', () => {
    assert.equal(enabledDisciplines.length, 32);
    assert.equal(disciplines.length, 71);
});
test('recrutement et sauvegarde immuable', () => {
    const s = start(), p = s.players.find(p => p.game === '0' && !p.club)!;
    const n = apply(s, { type: 'sign', id: p.id, salary: p.salary, months: 12, buyout: 10000, signing: 1000, bonus: 0, fee: 0 });
    assert.equal(n.cash, 99000);
    assert.equal(n.players.find(x => x.id === p.id)?.club, 'SELF');
    assert.equal(p.club, '');
});
test('refus si trésorerie insuffisante', () => assert.throws(() => apply(start(), { type: 'product', name: 'Test', qty: 10000, cost: 100, price: 150 })));
test('simulation déterministe', () => assert.deepEqual(apply(start(), { type: 'advance', days: 30 }), apply(start(), { type: 'advance', days: 30 })));
test('reprise avec effectif', () => assert.equal(createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' }).players.filter(p => p.club === 'SELF').length, 5));
test('expansion et infrastructure', () => {
    let s = apply(start(), { type: 'expand', game: '7' });
    s = apply(s, { type: 'room', index: 0 });
    assert.equal(s.divisions.length, 2);
    assert.equal(s.cash, 78000);
});
import { leagueOf, lineup, options, configure, leagues, countries, opponentName } from './ecosystem';
import { migrate, recruitmentReport } from './engine';
test('France : entrée amateur, accès LEC fermé, Nexus League', () => {
    const s = start();
    assert.equal(s.divisions[0].league, 'lfl-open');
    assert.ok(options('0', 'FR').some(l => l.id === 'lfl-2'));
    assert.equal(options('0', 'FR').find(l => l.id === 'lec')?.access, 'partner');
    assert.throws(() => apply(s, { type: 'slot', game: '0', league: 'lec' }));
});
test('slot LEC avec financement et réputation', () => {
    const s = start();
    s.cash = 30000000;
    s.fans = 6000;
    const n = apply(s, { type: 'slot', game: '0', league: 'lec' });
    assert.equal(n.divisions[0].league, 'lec');
    assert.equal(n.cash, 5000000);
});
test('implantation Corée et circuits spécifiques', () => {
    const s = createCareer({ name: 'KR', game: '0', country: 'KR', cash: 100000 });
    assert.equal(leagueOf(s.divisions[0]).region, 'KR');
    assert.equal(options('21', 'FR')[0].minLocal, 2);
    assert.equal(options('6', 'FR')[0].minLocal, 0);
});
test('quota LoL sur la composition, pas sur les contrats', () => {
    const s = start(), d = s.divisions[0], ps = s.players.filter(p => p.game === '0').slice(0, 6);
    ps.forEach((p, i) => {
        p.club = 'SELF';
        p.until = s.day + 365;
        p.residence = i < 2 ? 'EMEA' : 'KR';
        p.rating = 80 + i;
    });
    assert.equal(lineup(s, d, 5).length, 0);
    ps[2].residence = 'EMEA';
    const team = lineup(s, d, 5);
    assert.equal(team.length, 5);
    assert.equal(team.filter(p => p.residence === 'EMEA').length, 3);
});
test('résidence : 2 ans insuffisants en mode strict, mode simplifié possible', () => {
    const s = start(), d = s.divisions[0], p = s.players[0];
    Object.assign(p, { club: 'SELF', nationality: 'KR', residence: 'KR', legalRegions: ['KR'], history: { EMEA: 730 }, residenceSince: 1 });
    s.day = 731;
    d.splitStart = 731;
    assert.throws(() => apply(s, { type: 'residency', id: p.id }));
    s.residencyMode = 'two-years';
    const n = apply(s, { type: 'residency', id: p.id });
    assert.equal(n.players[0].residence, 'EMEA');
    assert.equal(n.players[0].nationality, 'KR');
});
test('star coréenne refuse amateur européen mais accepte un projet LEC fort', () => {
    const s = start(), p = s.players.find(p => p.id === '0-14')!;
    Object.assign(p, { rating: 96, nationality: 'KR', residence: 'KR', currentLeague: 'lck', loyalty: 85, salary: 18000 });
    assert.equal(recruitmentReport(s, p, { salary: 18000, signing: 0, promise: 'none' }).accepted, false);
    configure(s.divisions[0], leagues.find(l => l.id === 'lec')!, s.day);
    s.fans = 1000000;
    s.rooms[0] = 5;
    assert.equal(recruitmentReport(s, p, { salary: 40000, signing: 100000, promise: 'title' }).accepted, true);
});
test('promotion depuis un circuit amateur, classement et historique', () => {
    let s = start();
    const d = s.divisions[0];
    d.splitStart = 1;
    d.played = 9;
    d.splitWins = 9;
    d.opponents.forEach(o => {
        o.wins = 4;
        o.losses = 5;
    });
    s.day = 84;
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(s.divisions[0].league, 'lfl-2');
    assert.equal(s.divisions[0].lastRank, 1);
});
test('migration ancienne sauvegarde conserve finances, effectif et résultats', () => {
    const s = start();
    s.cash = 12345;
    const old = JSON.parse(JSON.stringify(s));
    delete old.country;
    delete old.divisions[0].league;
    delete old.players[0].nationality;
    const n = migrate(old);
    assert.equal(n.cash, 12345);
    assert.equal(n.country, 'FR');
    assert.equal(n.divisions[0].league, 'lfl-open');
    assert.ok(n.players[0].nationality);
});
test('catalogue des ligues sans références orphelines', () => {
    assert.equal(new Set(leagues.map(l => l.id)).size, leagues.length);
    for (const l of leagues) {
        if (l.next) assert.ok(leagues.some(x => x.id === l.next));
        assert.ok(l.countries.every(c => countries.some(x => x.id === c)));
    }
});
test('circuits supplémentaires par pays', () => {
    assert.equal(options('7', 'FR').find(l => l.id === 'val-fr')?.name, 'Challengers France Revolution');
    assert.equal(options('15', 'FR').length, 5);
    assert.ok(options('16', 'JP').some(l => l.id === 'algs-pro-APAC-N'));
    assert.ok(options('8', 'BR').some(l => l.id === 'r6-pro-SAL'));
    assert.ok(options('10', 'KR').some(l => l.id === 'ow-pro-KR'));
});
import { talentProfile, scoutRange, teamFor, belongs, replenish } from './talent';
import { age } from './ecosystem';
test('tous les jeux ont un ladder, des rôles et des pseudos distincts', () => {
    const s = start();
    assert.ok(s.players.length > 2500);
    for (const g of enabledDisciplines) {
        const ps = s.players.filter(p => p.game === g.id);
        assert.ok(ps.some(p => p.id.startsWith('prospect-')));
        assert.equal(new Set(ps.map(p => p.name.toLowerCase())).size, ps.length);
        assert.ok(ps.every(p => p.ladder && p.role && !/-\d+-\d+$/.test(p.name)));
        assert.ok(talentProfile(g.id).unit);
    }
});
test('plusieurs équipes même jeu, ligue unique, séparation des rosters et entraînements', () => {
    let s = start();
    s.cash = 3000000;
    s = apply(s, { type: 'expand', game: '0', country: 'FR', league: 'lfl-2', name: 'Academy', acquisition: true });
    assert.equal(s.divisions.length, 2);
    assert.throws(() => apply(s, { type: 'expand', game: '0', country: 'FR', league: 'lfl-2', acquisition: true }));
    const p = s.players[0];
    Object.assign(p, { club: 'SELF', divisionId: s.divisions[1].id });
    assert.equal(belongs(s, p, s.divisions[0]), false);
    assert.equal(belongs(s, p, s.divisions[1]), true);
    const n = apply(s, { type: 'train', divisionId: s.divisions[1].id });
    assert.equal(n.divisions[0].training, 50);
    assert.equal(n.divisions[1].training, 60);
});
test('signature pour équipe précise et réaffectation sans double inscription', () => {
    let s = start();
    s.cash = 3000000;
    s = apply(s, { type: 'expand', game: '0', country: 'FR', league: 'lfl-2', name: 'Academy', acquisition: true });
    const p = s.players[0];
    s = apply(s, {
        type: 'sign',
        divisionId: s.divisions[1].id,
        id: p.id,
        salary: p.salary * 2,
        months: 12,
        buyout: 10000,
        signing: 1000,
        bonus: 0,
        fee: 0
    });
    let x = s.players.find(x => x.id === p.id)!;
    assert.equal(teamFor(s, x)?.id, s.divisions[1].id);
    s = apply(s, { type: 'assign', id: p.id, divisionId: s.divisions[0].id });
    x = s.players.find(x => x.id === p.id)!;
    assert.equal(teamFor(s, x)?.id, s.divisions[0].id);
});
test('scouting exige un scout, coût et rapport différé avec incertitude', () => {
    let s = start();
    const p = s.players[0], d = s.divisions[0];
    assert.equal(scoutRange(s, p, d.id).rating, '?');
    assert.throws(() => apply(s, { type: 'scout', id: p.id, divisionId: d.id, days: 7 }));
    s = apply(s, { type: 'staff', role: 'Scout' });
    s = apply(s, { type: 'scout', id: p.id, divisionId: d.id, days: 7 });
    assert.equal(s.cash, 99475);
    s = apply(s, { type: 'advance', days: 6 });
    assert.equal(s.scouting[0].status, 'active');
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(s.scouting[0].status, 'complete');
    assert.equal(scoutRange(s, s.players[0], d.id).confidence, 'Moyenne');
});
test('shortlist persistante et classement évolutif', () => {
    let s = start();
    const p = s.players[0];
    s = apply(s, { type: 'shortlist', id: p.id });
    assert.ok(s.shortlist.includes(p.id));
    const n = apply(s, { type: 'advance', days: 7 });
    assert.ok(n.players.some((p, i) => p.ladder!.games > s.players[i].ladder!.games));
    assert.ok(n.shortlist.includes(p.id));
});
test('âge minimum refuse une signature trop jeune et anniversaire indépendant', () => {
    const s = start(), p = s.players[0];
    p.age = 13;
    p.birthday = 364;
    assert.equal(age(s, p), 13);
    assert.throws(() => apply(s, { type: 'sign', id: p.id, salary: 100000, months: 12, buyout: 10000, signing: 0, bonus: 0, fee: 0 }));
    s.day = 2;
    assert.equal(age(s, p), 14);
});
test('pyramide générique conserve ID de ligue ancien et promotion', () => {
    let s = createCareer({ name: 'Test', game: '34', cash: 100000 });
    const d = s.divisions[0];
    assert.equal(options('34', 'FR').length, 3);
    d.played = 9;
    d.splitWins = 9;
    d.opponents.forEach(o => {
        o.wins = 4;
        o.losses = 5;
    });
    s.day = 84;
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(leagueOf(s.divisions[0]).tier, 2);
});
test('nouvelle génération annuelle : profils jeunes, identifiants uniques', () => {
    const s = start();
    s.day = 366;
    const n = s.players.length;
    replenish(s);
    assert.ok(s.players.length > n);
    assert.ok(s.players.slice(n).every(p => age(s, p) >= 16 && age(s, p) <= 21));
    const count = s.players.length;
    replenish(s);
    assert.equal(s.players.length, count);
});
test('migration V0.2 conserve contrats et ajoute des talents sans duplication', () => {
    const s = start();
    const old = JSON.parse(JSON.stringify(s));
    delete old.talentVersion;
    delete old.scouting;
    delete old.shortlist;
    old.players = old.players.filter((p: any) => !p.id.startsWith('prospect-'));
    delete old.divisions[0].id;
    delete old.divisions[0].name;
    const p = old.players[0];
    p.name = 'Raven-0-0';
    p.club = 'SELF';
    p.salary = 999;
    delete p.divisionId;
    delete p.ladder;
    const n = migrate(old);
    assert.equal(n.players[0].salary, 999);
    assert.equal(n.players[0].divisionId, n.divisions[0].id);
    assert.ok(n.players[0].ladder);
    assert.ok(n.players.length > 2500);
    assert.equal(migrate(n).players.length, n.players.length);
});
test('scouting mondial avant implantation, rapport valable pour toute organisation', () => {
    let s = start();
    const p = s.players.find(p => p.game === '46')!;
    s = apply(s, { type: 'staff', role: 'Scout' });
    s = apply(s, { type: 'scout', id: p.id, days: 3 });
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.scouting[0].divisionId, '');
    assert.equal(scoutRange(s, s.players.find(x => x.id === p.id)!, 'future-team').confidence, 'Faible');
});
import { coachFor } from './recruitment';
test('détection : candidatures différées, libres, âge et résidence respectés', () => {
    let s = start();
    const d = s.divisions[0];
    s = apply(s, {
        type: 'campaign-open',
        teamId: d.id,
        role: 'Tous',
        minAge: 16,
        maxAge: 30,
        days: 7,
        capacity: 10,
        minScore: 0,
        localOnly: true
    });
    assert.equal(s.recruitment!.campaigns[0].applications.length, 0);
    assert.equal(s.cash, 99575);
    s = apply(s, { type: 'advance', days: 7 });
    const c = s.recruitment!.campaigns[0];
    assert.ok(c.applications.length > 0 && c.applications.length <= 10);
    assert.ok(c.closed);
    for (const a of c.applications) {
        const p = s.players.find(p => p.id === a.playerId)!;
        assert.equal(p.club, '');
        assert.equal(p.residence, 'EMEA');
        assert.ok(age(s, p) >= 16 && age(s, p) <= 30);
    }
    s = apply(s, { type: 'application', campaignId: c.id, id: c.applications[0].playerId, status: 'shortlisted' });
    assert.ok(s.shortlist.includes(c.applications[0].playerId));
});
test('tryout exige coach, coût, rapport différé et historique des sessions', () => {
    let s = start();
    const p = s.players[0], d = s.divisions[0];
    const a = { type: 'trial-start', teamId: d.id, id: p.id, days: 3, focus: 'balanced' };
    assert.throws(() => apply(s, a), /coach/);
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Coach Alex', salary: 2200 });
    assert.equal(coachFor(s, d)?.name, 'Coach Alex');
    s = apply(s, a);
    assert.equal(s.cash, 99200);
    assert.throws(() => apply(s, a));
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.recruitment!.trials[0].status, 'active');
    s = apply(s, { type: 'advance', days: 1 });
    const t = s.recruitment!.trials[0];
    assert.equal(t.status, 'complete');
    assert.equal(t.sessions.length, 3);
    assert.ok(t.report!.score >= 0 && t.report!.score <= 100);
    assert.match(t.report!.peers, /Aucun titulaire/);
});
test('discussion persistante, relation influence l’offre, pas de répétition quotidienne', () => {
    let s = start();
    const p = s.players[0], d = s.divisions[0];
    const offer = { salary: p.salary, signing: 0, promise: 'none', divisionId: d.id };
    const before = recruitmentReport(s, p, offer).score;
    s = apply(s, { type: 'talk', teamId: d.id, id: p.id, topic: 'project' });
    assert.equal(s.recruitment!.conversations[0].messages.length, 2);
    assert.ok(recruitmentReport(s, s.players[0], offer).score >= before);
    assert.ok(recruitmentReport(s, s.players[0], offer).factors.some(f => f.label === 'Relation et intégration' && f.value > 0));
    assert.throws(() => apply(s, { type: 'talk', teamId: d.id, id: p.id, topic: 'project' }));
});
test('offre différée : accord puis confirmation, sans transfert prématuré', () => {
    let s = start();
    const p = s.players[0], d = s.divisions[0];
    s = apply(s, {
        type: 'negotiate',
        teamId: d.id,
        id: p.id,
        salary: p.salary * 2,
        months: 12,
        buyout: 50000,
        signing: 1000,
        bonus: 0,
        fee: 0,
        promise: 'starter'
    });
    assert.equal(s.recruitment!.negotiations[0].status, 'pending');
    assert.throws(() => apply(s, { type: 'offer-confirm', offerId: 'offer-1' }));
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.recruitment!.negotiations[0].status, 'accepted');
    assert.equal(s.players[0].club, '');
    s = apply(s, { type: 'offer-confirm', offerId: 'offer-1' });
    assert.equal(s.players[0].club, 'SELF');
    assert.equal(s.recruitment!.negotiations[0].status, 'signed');
    assert.equal(s.cash, 99000);
});
test('contre-offre club et expiration', () => {
    let s = start();
    const p = s.players.find(p => p.game === '0' && p.club && p.rating < 80)!;
    const d = s.divisions[0];
    s = apply(s, {
        type: 'negotiate',
        teamId: d.id,
        id: p.id,
        salary: p.salary * 2,
        months: 12,
        buyout: 50000,
        signing: 0,
        bonus: 0,
        fee: 0,
        promise: 'starter'
    });
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.recruitment!.negotiations[0].status, 'counter');
    assert.ok(s.recruitment!.negotiations[0].counter!.fee > 0);
    s = apply(s, { type: 'advance', days: 6 });
    assert.equal(s.recruitment!.negotiations[0].status, 'expired');
});
test('réunion joueur-joueur-coach limitée à la même équipe', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const d = s.divisions[0], ps = s.players.filter(p => p.club === 'SELF');
    const a = { type: 'team-meeting', teamId: d.id, id: ps[0].id, otherId: ps[1].id, topic: 'mediation' };
    s = apply(s, a);
    assert.equal(s.recruitment!.meetings.length, 1);
    assert.equal(s.recruitment!.cohesion[d.id], s.recruitment!.meetings[0].delta);
    assert.throws(() => apply(s, a));
    assert.throws(() => apply(s, { ...a, otherId: ps[0].id }));
});
test('migration V0.3 initialise uniquement les données recrutement', () => {
    const s = start();
    delete s.recruitment;
    const n = migrate(s);
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
    assert.equal(n.recruitment!.campaigns.length, 0);
});
test('détection et tryout sur une discipline individuelle', () => {
    let s = createCareer({ name: 'Solo', game: '34', cash: 100000 });
    const d = s.divisions[0], p = s.players.find(p => p.game === '34' && !p.club)!;
    s = apply(s, { type: 'staff', role: 'Coach' });
    s = apply(s, {
        type: 'campaign-open',
        teamId: d.id,
        role: 'Tous',
        minAge: leagueOf(d).age,
        maxAge: 35,
        days: 3,
        capacity: 10,
        minScore: 0,
        localOnly: false
    });
    s = apply(s, { type: 'trial-start', teamId: d.id, id: p.id, days: 2, focus: 'mechanics' });
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.recruitment!.trials[0].status, 'complete');
    assert.ok(s.recruitment!.campaigns[0].applications.length > 0);
});
test('essai sous contrat exige permission et coach indisponible sur un autre essai', () => {
    let s = start();
    const d = s.divisions[0], p = s.players.find(p => p.game === '0' && p.club)!;
    s = apply(s, { type: 'staff', role: 'Coach' });
    assert.throws(() => apply(s, { type: 'trial-start', teamId: d.id, id: p.id, days: 3, focus: 'balanced' }), /autorisation|refuse/);
    s = apply(s, { type: 'trial-start', teamId: d.id, id: s.players[0].id, days: 3, focus: 'balanced' });
    assert.throws(() => apply(s, { type: 'trial-start', teamId: d.id, id: s.players[1].id, days: 3, focus: 'balanced' }), /occupé/);
});
import { coachPlan, coachOpinion, scrimOpponents, teamPayroll, closureCost, relocationCost } from './management';
test('propriété LoL : LEC + LCK interdit, LCK CL possible via affiliation explicite', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', league: 'lec', country: 'FR' });
    s.cash = 50000000;
    assert.throws(() => apply(s, { type: 'expand', game: '0', country: 'KR', league: 'lck' }), /Conflit/);
    assert.throws(() => apply(s, { type: 'expand', game: '0', country: 'KR', league: 'lckcl' }), /qualification/);
    s = apply(s, { type: 'expand', game: '0', country: 'KR', league: 'lckcl', acquisition: true });
    assert.equal(s.divisions.length, 2);
    assert.equal(s.cash, 49740000);
    assert.throws(() => apply(s, { type: 'slot', divisionId: s.divisions[1].id, league: 'lck' }));
});
test('coach : besoins, avis sans révéler le niveau caché, validation et override', () => {
    let s = start();
    const d = s.divisions[0];
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Mika', salary: 2200 });
    s = apply(s, { type: 'coach-plan', teamId: d.id, authority: 'approval' });
    const p = s.players.find(p => p.game === '0' && !p.club && p.role !== coachPlan(s, d).role)!;
    const o = coachOpinion(s, d, p)!;
    assert.ok(o.score < 70);
    assert.equal(o.observed, false);
    const a = { type: 'sign', divisionId: d.id, id: p.id, salary: p.salary * 2, months: 12, buyout: 10000, signing: 0, bonus: 0, fee: 0 };
    assert.throws(() => apply(s, a), /coach/);
    s = apply(s, { ...a, overrideCoach: true });
    assert.equal(s.management!.decisions[0].override, true);
    assert.equal(s.management!.plans[d.id].trust, 65);
});
test('budget équipe : plafond salaire, dépenses, reset mensuel', () => {
    let s = start();
    const d = s.divisions[0], p = s.players[0];
    s = apply(s, { type: 'team-budget', teamId: d.id, monthly: 100, market: 200 });
    assert.throws(() => apply(s, { type: 'sign', divisionId: d.id, id: p.id, salary: p.salary * 2, months: 12, buyout: 10000, signing: 0, bonus: 0, fee: 0 }), /mensuel/);
    s = apply(s, { type: 'staff', role: 'Scout' });
    assert.throws(() => apply(s, { type: 'scout', divisionId: d.id, id: p.id, days: 3 }), /discrétionnaire/);
    s = apply(s, { type: 'team-budget', teamId: d.id, monthly: 0, market: 500 });
    s = apply(s, { type: 'scout', divisionId: d.id, id: p.id, days: 3 });
    assert.equal(s.management!.budgets[d.id].spent, 225);
    s = apply(s, { type: 'advance', days: 29 });
    assert.equal(s.management!.budgets[d.id].spent, 0);
});
test('scrims : clubs régionaux, coach, date, refus de doublon et résultat privé', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' });
    const d = s.divisions[0], o = scrimOpponents(d)[0];
    assert.equal(o.region, leagueOf(d).region);
    assert.equal(o.name, d.opponents[0].name);
    const a = { type: 'scrim-request', teamId: d.id, opponentId: o.id, day: 4, format: 3, focus: 'collectif' };
    assert.throws(() => apply(s, { ...a, opponentId: 'lck:1' }), /hors région/);
    assert.throws(() => apply(s, { ...a, day: 8 }), /occupé/);
    s = apply(s, a);
    assert.throws(() => apply(s, a), /occupé/);
    s = apply(s, { type: 'advance', days: 3 });
    const x = s.management!.scrims[0];
    assert.ok(['complete', 'refused'].includes(x.status));
    assert.equal(s.divisions[0].played, 0);
    if (x.status === 'complete') {
        assert.equal(x.ours + x.theirs, 3);
        assert.ok(x.lessons.length);
    }
});
test('déménagement préserve contrat et résidence, annule les activités et archive', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' });
    s.cash = 50000000;
    const d = s.divisions[0], p = s.players.find(x => x.club === 'SELF')!, l = options('0', 'KR').find(x => x.id === 'lck')!, cost = relocationCost(d, l, 'KR');
    s = apply(s, { type: 'team-move', teamId: d.id, country: 'KR', league: 'lck' });
    const q = s.players.find(x => x.id === p.id)!;
    assert.equal(s.cash, 50000000 - cost);
    assert.equal(s.divisions[0].country, 'KR');
    assert.equal(q.residence, p.residence);
    assert.equal(q.until, p.until);
    assert.equal(q.currentLeague, 'lck');
    assert.equal(s.management!.archive[0].league, d.league);
});
test('fermeture avec indemnités, pas de réutilisation ID et réouverture après zéro équipe', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const d = s.divisions[0], cost = closureCost(s, d), cash = s.cash;
    assert.throws(() => apply(s, { type: 'team-close', teamId: d.id }), /Confirmation/);
    s = apply(s, { type: 'team-close', teamId: d.id, confirm: true });
    assert.equal(s.cash, cash - cost);
    assert.equal(s.divisions.length, 0);
    assert.equal(s.players.filter(p => p.club === 'SELF').length, 0);
    s = apply(s, { type: 'expand', game: '7' });
    assert.notEqual(s.divisions[0].id, d.id);
});
test('migration V0.4 : budgets non limitatifs sans perte des données', () => {
    const s = start();
    delete s.management;
    const n = migrate(s);
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
    assert.equal(n.management!.budgets[n.divisions[0].id].market, 0);
    assert.equal(n.management!.nextTeam, 2);
});
test('scrim joué : coût, trois manches, préparation et classement officiel inchangé', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR', seed: 2 });
    const d = s.divisions[0], o = scrimOpponents(d)[0], cash = s.cash;
    s = apply(s, { type: 'scrim-request', teamId: d.id, opponentId: o.id, day: 4, format: 3, focus: 'collectif' });
    s = apply(s, { type: 'advance', days: 3 });
    const x = s.management!.scrims[0];
    assert.equal(x.status, 'complete');
    assert.equal(x.ours + x.theirs, 3);
    assert.equal(s.cash, cash - 300);
    assert.equal(s.divisions[0].training, 57);
    assert.equal(s.divisions[0].played, 0);
    assert.equal(s.management!.budgets[d.id].spent, 300);
});
import { countryProfile, visaEligible, needsPermit, agentFor, tickWorld } from './world';
test('V0.6 : adversaires persistants et rosters complets dans la ligue active', () => {
    const s = start(), d = s.divisions[0], cs = s.world!.clubs.filter(c => c.league === d.league);
    assert.equal(cs.length, 9);
    assert.ok(cs.every(c => s.players.filter(p => p.club === c.id).length >= 5));
    const n = apply(s, { type: 'advance', days: 7 });
    assert.ok(n.world!.clubs.every(c => c.wins + c.losses >= 1));
    assert.ok(n.world!.clubs.some(c => c.cash !== s.world!.clubs.find(x => x.id === c.id)?.cash));
});
test('V0.6 : coach libre, contrat, salaire, indemnité et départ', () => {
    let s = start();
    const d = s.divisions[0], c = s.world!.coaches.find(c => !c.club && c.game === '0' && c.skill < 80)!;
    s = apply(s, { type: 'coach-hire', teamId: d.id, id: c.id, salary: c.salary * 2, months: 12 });
    assert.equal(coachFor(s, d)?.name, c.name);
    const hired = s.world!.coaches.find(x => x.id === c.id)!;
    assert.equal(hired.until, 361);
    const cash = s.cash;
    s = apply(s, { type: 'coach-fire', teamId: d.id });
    assert.equal(s.cash, cash - hired.salary * 12);
    assert.equal(coachFor(s, d), undefined);
    assert.equal(s.world!.coaches.find(x => x.id === c.id)?.club, '');
});
test('V0.6 : offre interclub différée, commission et crédit vendeur', () => {
    let s = start();
    s.cash = 10000000;
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === d.league)!;
    const p = s.players.find(p => p.club === c.id)!;
    const fee = p.buyout;
    const salary = p.salary * 2;
    s = apply(s, { type: 'world-bid', teamId: d.id, id: p.id, fee, salary });
    assert.equal(s.world!.bids[0].status, 'pending');
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.world!.bids[0].status, 'accepted');
    const cash = s.cash, cc = s.world!.clubs.find(x => x.id === c.id)!.cash, commission = Math.round(fee * agentFor(s, p)!.commission / 100);
    s = apply(s, { type: 'sign', divisionId: d.id, id: p.id, fee, salary, months: 12, buyout: fee, bonus: 0, signing: 0, promise: 'starter' });
    assert.equal(s.cash, cash - fee - commission);
    assert.equal(s.world!.clubs.find(x => x.id === c.id)!.cash, cc + fee);
    assert.equal(s.world!.bids[0].status, 'signed');
});
test('V0.6 : enchère slot avec validation et paiement au vendeur', () => {
    let s = start();
    s.cash = 100000000;
    s.fans = 10000;
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s.world!.slots.push({
        id: 'slot-test',
        game: '0',
        league: 'lec',
        country: 'FR',
        seller: c.id,
        ask: 10000000,
        end: 4,
        status: 'open',
        bids: [],
        note: 'test'
    });
    s = apply(s, { type: 'slot-bid', teamId: d.id, id: 'slot-test', amount: 12000000 });
    const before = s.cash;
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.world!.slots[0].status, 'sold');
    assert.equal(s.divisions[0].league, 'lec');
    assert.equal(s.cash, before - 12000000);
    assert.notEqual(s.world!.clubs.find(x => x.id === c.id)?.league, 'lec');
});
test('V0.6 : visa après signature étrangère bloque la sélection tant que non approuvé', () => {
    let s = start();
    s.cash = 1000000;
    const d = s.divisions[0], p = s.players[0];
    Object.assign(p, { nationality: 'KR', residence: 'KR', loyalty: 20 });
    s = apply(s, {
        type: 'sign',
        divisionId: d.id,
        id: p.id,
        fee: 0,
        salary: p.salary * 3,
        months: 12,
        buyout: 50000,
        bonus: 0,
        signing: 0,
        promise: 'starter'
    });
    const q = s.players.find(x => x.id === p.id)!;
    assert.equal(needsPermit(q, d.country), true);
    assert.equal(visaEligible(s, q, d), false);
    const v = s.world!.permits[0];
    assert.equal(v.status, 'pending');
    v.status = 'approved';
    v.until = s.day + 730;
    assert.equal(visaEligible(s, q, d), true);
    assert.equal(q.residence, 'KR');
});
test('V0.6 : composition manuelle et capitaine persistants', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const d = s.divisions[0], ps = s.players.filter(p => p.club === 'SELF');
    assert.throws(() => apply(s, { type: 'tactics', teamId: d.id, style: 'agressif', lineup: [ps[0].id] }));
    s = apply(s, { type: 'tactics', teamId: d.id, style: 'agressif', lineup: ps.map(p => p.id) });
    s = apply(s, { type: 'leader', teamId: d.id, id: ps[0].id });
    assert.deepEqual(lineup(s, d, 5).map(p => p.id), ps.map(p => p.id));
    assert.equal(s.world!.leaders[d.id], ps[0].id);
});
test('V0.6 : relations, demande de départ et réponse', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!;
    p.morale = 10;
    s = apply(s, { type: 'advance', days: 6 });
    assert.ok(Object.values(s.world!.relations).length > 0);
    assert.ok(s.world!.requests.some(x => x.playerId === p.id));
    s = apply(s, { type: 'departure-response', id: p.id, accept: true });
    assert.equal(s.world!.requests.find(x => x.playerId === p.id)?.status, 'listed');
});
test('V0.6 : rapports individuels de scrim et statistiques adaptées au MOBA', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 2 });
    const d = s.divisions[0];
    s = apply(s, { type: 'scrim-request', teamId: d.id, opponentId: scrimOpponents(d)[0].id, day: 4, format: 3, focus: 'collectif' });
    s = apply(s, { type: 'advance', days: 3 });
    const r = s.world!.reports[s.management!.scrims[0].id];
    assert.equal(r.maps.length, 3);
    assert.equal(r.players.length, 5);
    assert.ok(r.players.every(p => 'Kills' in p.stats && 'CS' in p.stats));
});
test('V0.6 : migration du monde préserve les anciens joueurs et finances', () => {
    const s = start(), old = structuredClone(s);
    delete old.world;
    old.players = old.players.filter(p => !p.id.startsWith('world-'));
    const n = migrate(old);
    assert.equal(n.cash, old.cash);
    assert.deepEqual(n.players.slice(0, old.players.length), old.players);
    assert.equal(n.world!.clubs.filter(c => c.league === n.divisions[0].league).length, 9);
});

import { roundPairs, fixtures, attributes } from './season';
test('V0.7 : round robin sans adversaires dupliqués', () => {
    const ids = Array.from({ length: 10 }, (_, i) => String(i)), seen = new Set<string>();
    for (let r = 0; r < 9; r++) {
        const pairs = roundPairs(ids, r);
        assert.equal(pairs.length, 5);
        assert.equal(new Set(pairs.flat()).size, 10);
        for (const p of pairs) {
            const key = p.slice().sort().join(':');
            assert.ok(!seen.has(key));
            seen.add(key);
        }
    }
    assert.equal(seen.size, 45);
});
test('V0.7 : rencontre programmée, résultats persistants et classement', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' });
    const d = s.divisions[0], f = fixtures(s, d)[0];
    assert.equal(f.day, 8);
    s = apply(s, { type: 'advance', days: 7 });
    const ms = s.season!.matches.filter(m => m.league === d.league);
    assert.equal(ms.length, 5);
    assert.equal(s.divisions[0].played, 1);
    assert.ok(ms.some(m => m.home === d.id || m.away === d.id));
    assert.equal(fixtures(s, s.divisions[0]).length, 8);
    assert.ok(ms.some(m => m.players.length > 0));
});
test('V0.7 : boîte de réception et lecture persistante', () => {
    let s = start();
    assert.ok(s.season!.inbox.length);
    const id = s.season!.inbox[0].id;
    s = apply(s, { type: 'inbox-read', id });
    assert.ok(s.season!.inbox.find(m => m.id === id)!.read);
});
test('V0.7 : édition isolée, bornes et règles personnalisées', () => {
    const s = start(), p = s.players[0], d = s.divisions[0];
    let n = apply(s, { type: 'edit-player', id: p.id, name: 'Talent', rating: 80, potential: 92 });
    assert.equal(n.players[0].name, 'Talent');
    assert.notEqual(s.players[0].name, 'Talent');
    assert.throws(() => apply(n, { type: 'edit-player', id: p.id, name: 'X', rating: 90, potential: 80 }));
    n = apply(n, { type: 'edit-circuit', teamId: d.id, name: 'Circuit custom', age: 18, minLocal: 3 });
    assert.equal(leagueOf(n.divisions[0]).name, 'Circuit custom');
    assert.equal(leagueOf(n.divisions[0]).age, 18);
    assert.equal(leagueOf(n.divisions[0]).minLocal, 3);
});
test('V0.7 : entraînement et spécialité affectée au joueur', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' });
    const d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!, pick = Object.keys(attributes(s, p).specialties)[0];
    s = apply(s, { type: 'specialty', teamId: d.id, id: p.id, pick });
    s = apply(s, { type: 'training-plan', teamId: d.id, plan: 'repos' });
    assert.equal(s.season!.picks[p.id], pick);
    assert.equal(s.season!.plans[d.id], 'repos');
    s = apply(s, { type: 'advance', days: 6 });
    assert.ok(s.players.find(x => x.id === p.id)!.morale >= p.morale);
});
test('V0.7 : migration sans effacer les contrats ou la trésorerie', () => {
    const s = start();
    delete s.season;
    const n = migrate(s);
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
    assert.ok(n.season);
});
import { qualifyEvent } from './season';
test('V0.7 : qualification internationale et résultats séparés des ligues', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR', league: 'lfl' });
    const d = s.divisions[0];
    qualifyEvent(s, d, 'EMEA Masters');
    assert.equal(s.season!.events.length, 1);
    s = apply(s, { type: 'advance', days: 4 });
    const e = s.season!.events[0];
    assert.equal(e.status, 'complete');
    assert.ok(s.season!.matches.filter(m => m.league === e.id).length >= 2);
    assert.equal(s.divisions[0].played, 0);
});

test('V0.8 : statuts financiers imposent capital et popularité, sans saisie libre', () => {
    const a = createCareer({ name: 'Fragile', game: '0', status: 'fragile', cash: 99999999 });
    const b = createCareer({ name: 'Stable', game: '0', status: 'stable' });
    assert.equal(a.cash, 25000);
    assert.equal(b.cash, 100000);
    assert.ok(b.fans > a.fans);
    assert.throws(() => createCareer({ name: 'X', game: '0', status: 'unknown' }));
});
test('V0.8 : reprise réelle KC inclut trois rosters LoL, Rocket League et Valorant, sans doublons LEC', () => {
    const s = createCareer({ mode: 'real', club: 'Karmine Corp' });
    assert.equal(s.divisions.length, 5);
    const own = s.players.filter(p => p.club === 'SELF');
    assert.equal(own.length, 23);
    assert.ok(own.some(p => p.name === 'Caliste' && p.currentLeague === 'lec'));
    assert.ok(own.some(p => p.name === 'Vatira' && p.game === '21'));
    assert.ok(own.some(p => p.name === 'N4RRATE' && p.game === '7'));
    assert.equal(s.players.filter(p => p.game === '0' && p.name === 'Caliste').length, 1);
    assert.equal(s.world!.clubs.filter(c => c.league === 'lec').length, 9);
    assert.ok(s.world!.clubs.some(c => c.name === 'G2 Esports' && c.league === 'lec'));
});
test('V0.8 : qualification ouverte avec roster éligible, frais, résultat persistant et accès sans achat', () => {
    let s = createCareer({ name: 'Open', game: '0', status: 'stable', seed: 42 });
    const d = s.divisions[0];
    assert.throws(() => apply(s, { type: 'open-register', teamId: d.id, league: 'lfl-2' }), /Effectif/);
    const players = s.players.filter(p => p.game === '0' && !p.club).slice(0, 5);
    players.forEach((p, i) => Object.assign(p, {
        club: 'SELF',
        divisionId: d.id,
        rating: 99,
        potential: 99,
        nationality: 'FR',
        residence: 'EMEA',
        age: 25,
        until: 500,
        role: ['Top', 'Jungle', 'Mid', 'ADC', 'Support'][i],
        salary: 500,
        currentLeague: d.league
    }));
    s = apply(s, { type: 'open-register', teamId: d.id, league: 'lfl-2' });
    assert.equal(s.cash, 99800);
    assert.throws(() => apply(s, { type: 'open-register', teamId: d.id, league: 'lfl-2' }));
    const day = s.careerOptions!.opens[0].day;
    s = apply(s, { type: 'advance', days: day - s.day });
    assert.ok(['qualified', 'eliminated'].includes(s.careerOptions!.opens[0].status));
    assert.ok(s.careerOptions!.opens[0].rounds.length > 0);
    if (s.careerOptions!.opens[0].status === 'qualified') assert.equal(s.divisions[0].league, 'lfl-2');
});
test('V0.8 : accord futur signé, frais réservés, joueur absent avant le split et arrivée au jour prévu', () => {
    let s = createCareer({ name: 'Future', game: '0', status: 'stable', seed: 42 });
    const d = s.divisions[0], p = s.players.find(p => p.game === '0' && !p.club && p.nationality === 'FR')!;
    Object.assign(p, { rating: 48, salary: 500, age: 21, loyalty: 20 });
    s = apply(s, {
        type: 'future-offer',
        teamId: d.id,
        id: p.id,
        start: 85,
        salary: 3000,
        months: 12,
        buyout: 50000,
        signing: 200,
        bonus: 0,
        fee: 0,
        promise: 'starter'
    });
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.careerOptions!.future[0].status, 'accepted');
    const cash = s.cash;
    s = apply(s, { type: 'future-confirm', offerId: s.careerOptions!.future[0].id });
    assert.equal(s.cash, cash - 200);
    assert.equal(s.players.find(x => x.id === p.id)!.club, '');
    assert.throws(() => apply(s, {
        type: 'sign',
        id: p.id,
        divisionId: d.id,
        salary: 3000,
        months: 12,
        buyout: 50000,
        signing: 0,
        bonus: 0,
        fee: 0,
        promise: 'starter'
    }), /futur/);
    while (s.day < 85) s = apply(s, { type: 'advance', days: Math.min(30, 85 - s.day) });
    assert.equal(s.careerOptions!.future[0].status, 'signed');
    assert.equal(s.players.find(x => x.id === p.id)!.club, 'SELF');
    assert.equal(s.players.find(x => x.id === p.id)!.until, 445);
});
test('V0.8 : prospection de slots hors disciplines actives et délai anti-spam', () => {
    let s = createCareer({ name: 'Slots', game: '21', status: 'stable' });
    s = apply(s, { type: 'slot-prospect', game: '0', country: 'FR', league: 'lec' });
    assert.equal(s.divisions.length, 1);
    assert.equal(s.divisions[0].game, '21');
    assert.ok(s.world!.clubs.some(c => c.league === 'lec'));
    assert.throws(() => apply(s, { type: 'slot-prospect', game: '0', country: 'FR', league: 'lec' }), /récemment|annonce/);
});
test('V0.8 : fermeture annule un accord futur et rembourse la réservation', () => {
    let s = createCareer({ name: 'Close', game: '0', status: 'stable' });
    const d = s.divisions[0], p = s.players.find(p => p.game === '0' && !p.club && p.nationality === 'FR')!;
    Object.assign(p, { age: 22, rating: 48, salary: 500, loyalty: 20 });
    s = apply(s, {
        type: 'future-offer',
        teamId: d.id,
        id: p.id,
        start: 85,
        salary: 3000,
        months: 12,
        buyout: 50000,
        signing: 200,
        bonus: 0,
        fee: 0,
        promise: 'starter'
    });
    s = apply(s, { type: 'advance', days: 2 });
    s = apply(s, { type: 'future-confirm', offerId: s.careerOptions!.future[0].id });
    const cash = s.cash;
    const cost = closureCost(s, d);
    s = apply(s, { type: 'team-close', teamId: d.id, confirm: true });
    assert.equal(s.cash, cash - cost + 200);
    assert.equal(s.careerOptions!.future[0].status, 'cancelled');
    assert.equal(s.divisions.length, 0);
});

test('V0.9 : catalogue réduit, pas de joueurs retirés dans une nouvelle carrière', () => {
    const s = start();
    assert.ok(s.players.every(p => isEnabledGame(p.game)));
    assert.throws(() => createCareer({ name: 'Old', game: '2', cash: 100000 }), /retirée/);
    assert.throws(() => apply(s, { type: 'expand', game: '2' }), /retirée/);
    assert.throws(() => apply(s, { type: 'slot-prospect', game: '2', country: 'FR', league: 'x' }), /retirée/);
});
test('V0.9 : une division historique reste jouable sans ouvrir de nouvelle division retirée', () => {
    let s = start();
    const d = s.divisions[0];
    d.game = '2';
    configure(d, options('2', 'FR').find(l => l.access === 'open')!, s.day);
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(s.divisions[0].game, '2');
    assert.ok(s.players.some(p => p.game === '2'));
    assert.throws(() => apply(s, { type: 'expand', game: '2' }), /retirée/);
});

test('V0.9.1 : NHL actif, Chess retiré, identifiants historiques inchangés', () => {
    assert.equal(disciplines[25].name, 'NHL');
    assert.equal(disciplines[50].name, 'Chess');
    assert.ok(isEnabledGame('25'));
    assert.ok(!isEnabledGame('50'));
    const s = createCareer({ name: 'Hockey', game: '25', status: 'stable', seed: 42 });
    assert.equal(s.divisions[0].game, '25');
    assert.ok(s.players.some(p => p.game === '25' && p.role === 'Gardien'));
    assert.ok(!s.players.some(p => p.game === '50'));
    assert.throws(() => createCareer({ name: 'Chess', game: '50', status: 'stable' }), /retirée/);
    assert.throws(() => apply(s, { type: 'expand', game: '50' }), /retirée/);
});
test('V0.9.1 : migration ajoute NHL et garde une division Chess historique', () => {
    let s = start();
    s.players = s.players.filter(p => p.game !== '25');
    s.divisions[0].game = '50';
    configure(s.divisions[0], options('50', 'FR').find(l => l.access === 'open')!, s.day);
    const n = migrate(s);
    assert.equal(n.divisions[0].game, '50');
    assert.ok(n.players.some(p => p.game === '50'));
    assert.ok(n.players.some(p => p.game === '25' && p.ladder));
    assert.equal(n.cash, s.cash);
});

import { messageContent } from './messages';
test('V0.9.2 : les noms générés sont courts et les anciens noms sont migrés sans changer les IDs', () => {
    const s = start(), d = s.divisions[0], c = s.world!.clubs.find(c => c.league === d.league)!;
    const expected = opponentName(leagueOf(d), 0);
    assert.equal(d.opponents[0].name, expected);
    assert.equal(c.name, expected);
    c.name = 'Aegis EMEA · Qualifications amateurs';
    d.opponents[0].name = c.name;
    const n = migrate(s);
    assert.equal(n.world!.clubs.find(x => x.id === c.id)?.name, expected);
    assert.equal(n.divisions[0].opponents[0].name, expected);
    assert.equal(n.cash, s.cash);
});
test('V0.9.2 : messages ouvrables avec modèles éditables, annonce structurée et lien exact', () => {
    let s = createCareer({ name: 'Test', game: '0', cash: 100000, seed: 1 });
    assert.ok(messageContent(s.season!.inbox[0], s.name).body.includes(s.name));
    s = apply(s, { type: 'slot-prospect', game: '0', country: 'FR', league: 'lec' });
    const x = s.world!.slots.find(x => x.league === 'lec');
    assert.ok(x);
    const m = s.season!.inbox.find(m => m.data?.slotId === x!.id)!;
    assert.ok(m);
    assert.equal(m.data!.amount, x!.ask);
    assert.ok(messageContent(m, s.name).body.includes('prix de réserve'));
    s = apply(s, { type: 'inbox-read', id: m.id });
    assert.ok(s.season!.inbox.find(x => x.id === m.id)?.read);
});
test('V0.9.2 : annuaire LEC et approche confidentielle, contre-offre et cession effective', () => {
    let s = start();
    s.cash = 100000000;
    s.fans = 10000;
    const d = s.divisions[0];
    s = apply(s, { type: 'slot-directory', teamId: d.id, league: 'lec' });
    const clubs = s.world!.clubs.filter(c => c.league === 'lec' && c.active);
    assert.equal(clubs.length, 10);
    assert.ok(clubs.some(c => c.name === 'G2 Esports'));
    const c = clubs[0];
    s = apply(s, { type: 'slot-contact', teamId: d.id, id: c.id, amount: 0 });
    assert.equal(s.world!.slotNegotiations![0].status, 'pending');
    assert.equal(s.world!.slots.length, 0);
    s = apply(s, { type: 'advance', days: 2 });
    let n = s.world!.slotNegotiations![0];
    assert.equal(n.status, 'counter');
    assert.ok(s.season!.inbox.some(m => m.data?.dealId === n.id && m.day === 3));
    s = apply(s, { type: 'slot-counter', teamId: d.id, id: n.id, amount: n.counter });
    s = apply(s, { type: 'advance', days: 2 });
    n = s.world!.slotNegotiations![0];
    assert.equal(n.status, 'accepted');
    const cash = s.cash;
    s = apply(s, { type: 'slot-confirm', teamId: d.id, id: n.id });
    assert.equal(s.cash, cash);
    assert.equal(s.world!.slots[0].mode, 'private');
    assert.throws(() => apply(s, { type: 'slot-bid', teamId: d.id, id: s.world!.slots[0].id, amount: n.offer + 10000 }));
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(s.world!.slotNegotiations![0].status, 'sold');
    assert.equal(s.divisions[0].league, 'lec');
    assert.equal(s.cash, cash - n.offer - (c.country === d.country ? 0 : 20000));
    assert.equal(s.world!.clubs.find(x => x.id === c.id)?.league, entryLeague(d.game, c.country).id);
});
test('V0.9.2 : enchères publiques, montant croissant et échéance indépendante de la validation', () => {
    let s = start();
    s.cash = 100000000;
    s.fans = 10000;
    s.day = 20;
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s.world!.slots.push({
        id: 'public',
        game: '0',
        league: 'lec',
        country: 'FR',
        seller: c.id,
        ask: 10000000,
        end: 22,
        status: 'open',
        bids: [],
        note: 'test'
    });
    s = apply(s, { type: 'slot-bid', teamId: d.id, id: 'public', amount: 12000000 });
    assert.equal(s.world!.slots[0].end, 22);
    assert.throws(() => apply(s, { type: 'slot-bid', teamId: d.id, id: 'public', amount: 12000000 }));
    s = apply(s, { type: 'slot-bid', teamId: d.id, id: 'public', amount: 13000000 });
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.world!.slots[0].status, 'pending-approval');
    assert.equal(s.world!.slots[0].settleOn, 85);
    assert.equal(s.world!.slots[0].end, 22);
    assert.throws(() => apply(s, { type: 'slot-bid', teamId: d.id, id: 'public', amount: 14000000 }));
});
test('V0.9.2 : pas de contact privé si une cession publique est déjà ouverte', () => {
    let s = start();
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s.world!.slots.push({
        id: 'public',
        game: '0',
        league: 'lec',
        country: 'FR',
        seller: c.id,
        ask: 10000000,
        end: 10,
        status: 'open',
        bids: [],
        note: 'test'
    });
    assert.throws(() => apply(s, { type: 'slot-contact', teamId: d.id, id: c.id, amount: 0 }), /cession/);
});
test('V0.9.2 : les anciens clubs LEC générés sont identifiés dans l’annuaire sans perdre leurs joueurs', () => {
    let s = start();
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.id === 'lec:0')!;
    c.name = 'Aegis EMEA · LEC';
    const players = s.players.filter(p => p.club === c.id).map(p => p.id);
    s = apply(s, { type: 'slot-directory', teamId: d.id, league: 'lec' });
    assert.equal(s.world!.clubs.find(c => c.id === 'lec:0')?.name, 'Fnatic');
    assert.deepEqual(s.players.filter(p => p.club === c.id).map(p => p.id), players);
    assert.equal(new Set(s.world!.clubs.filter(c => c.league === 'lec').map(c => c.name)).size, 10);
});
test('V0.9.2 : les anciens détenteurs sortent du calendrier après acquisition d’un slot', () => {
    let s = start();
    s.cash = 100000000;
    s.fans = 10000;
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s.world!.slots.push({
        id: 'public',
        game: '0',
        league: 'lec',
        country: 'FR',
        seller: c.id,
        ask: 10000000,
        end: 4,
        status: 'open',
        bids: [],
        note: 'test'
    });
    s = apply(s, { type: 'slot-bid', teamId: d.id, id: 'public', amount: 12000000 });
    s = apply(s, { type: 'advance', days: 3 });
    const team = s.divisions[0];
    assert.equal(team.opponentIds?.length, 9);
    assert.ok(!team.opponentIds?.includes(c.id));
    assert.ok(!fixtures(s, team).some(f => f.opponent === c.name));
    assert.ok(team.opponentIds?.every(id => s.world!.clubs.find(c => c.id === id)?.league === 'lec'));
});
test('V0.9.2 : refus d’une offre privée insuffisante et aucune sortie de trésorerie', () => {
    let s = start();
    const cash = s.cash, d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s = apply(s, { type: 'slot-contact', teamId: d.id, id: c.id, amount: 1000 });
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.world!.slotNegotiations![0].status, 'refused');
    assert.equal(s.cash, cash);
    assert.equal(s.world!.slots.length, 0);
});

import { jobFit, jobClubs, tickDirector } from './director';
test('V0.9.3 : rédaction variée et stable pour chaque message', () => {
    const messages = Array.from({ length: 24 }, (_, i) => ({ id: 'm-' + i, day: i, text: 'Rapport de scrim disponible', read: false }));
    const texts = messages.map(m => messageContent(m, 'NOVA').body);
    assert.ok(new Set(texts).size >= 6);
    assert.equal(messageContent(messages[0], 'NOVA').body, texts[0]);
    assert.ok(texts.every(t => t.includes('Rapport de scrim disponible')));
});
test('V0.9.3 : propriétaire protégé, salarié évalué et licencié après deux bilans défavorables', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', role: 'director' });
    const d = s.divisions[0], player = s.players.find(p => p.club === 'SELF')!, id = d.id;
    for (let i = 0; i < 2; i++) {
        s.day = s.director!.nextReview;
        d.losses += 6;
        s.cash = 1000;
        tickDirector(s);
    }
    assert.equal(s.director!.status, 'unemployed');
    assert.equal(s.divisions.length, 0);
    assert.equal(s.players.find(p => p.id === player.id)!.club, id);
    assert.ok(s.world!.clubs.some(c => c.id === id && c.active));
    assert.equal(s.cash, 0);
    assert.equal(s.director!.archives[0].cash, 1000);
    assert.throws(() => apply(s, { type: 'expand', game: '7' }), /sans poste/);
    const n = apply(s, { type: 'advance', days: 1 });
    assert.equal(n.day, s.day + 1);
    assert.equal(n.director!.status, 'unemployed');
    const owner = start();
    for (let i = 0; i < 2; i++) {
        owner.day = owner.director!.nextReview;
        owner.divisions[0].losses += 6;
        owner.cash = -100;
        tickDirector(owner);
    }
    assert.equal(owner.director!.status, 'employed');
});
test('V0.9.3 : bilan et réputation conditionnent l’intérêt des clubs, réponse différée et changement de projet', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', role: 'director' });
    const d = s.divisions[0];
    for (let i = 0; i < 2; i++) {
        s.day = s.director!.nextReview;
        d.losses += 6;
        s.cash = 1000;
        tickDirector(s);
    }
    const jobs = jobClubs(s), elite = jobs.find(c => c.tier === 1 && c.score < c.threshold)!, small = jobs.find(c => c.tier >= 3 && c.score >= c.threshold)!;
    assert.ok(elite && small);
    const strong = structuredClone(s);
    strong.director!.reputation = 95;
    assert.ok(jobFit(strong, elite).score >= jobFit(strong, elite).threshold);
    s = apply(s, { type: 'job-apply', id: elite.id });
    s = apply(s, { type: 'job-apply', id: small.id });
    assert.ok(s.director!.jobs.every(j => j.status === 'pending'));
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.director!.jobs[0].status, 'refused');
    assert.equal(s.director!.jobs[1].status, 'offered');
    const c = s.world!.clubs.find(c => c.id === small.id)!;
    const roster = s.players.filter(p => p.club === c.id).map(p => p.id);
    const cash = c.cash, day = s.day;
    const j = s.director!.jobs[1];
    s = apply(s, { type: 'job-accept', id: j.id });
    assert.equal(s.name, c.name);
    assert.equal(s.day, day);
    assert.equal(s.cash, cash);
    assert.deepEqual(s.players.filter(p => p.club === 'SELF').map(p => p.id), roster);
    assert.equal(s.director!.status, 'employed');
    assert.equal(s.director!.history.length, 1);
    assert.equal(s.director!.dismissals, 1);
    assert.ok(s.season!.inbox.some(m => m.data?.kind === 'job-hired'));
    s = apply(s, { type: 'advance', days: 7 });
    assert.equal(s.day, day + 7);
});
test('V0.9.3 : migration initialise la carrière personnelle sans modifier les contrats', () => {
    const s = createCareer({ mode: 'real', club: 'Team Vitality' });
    delete s.director;
    const n = migrate(s);
    assert.equal(n.director!.role, 'director');
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
});

test('V0.9.4 : création indépendante des droits de propriété et financement du projet', () => {
    for (const role of ['owner', 'director'] as const) {
        const s = createCareer({ mode: 'new', name: 'Orion', game: '0', country: 'FR', status: 'fragile', role, seed: 42 });
        assert.equal(s.name, 'Orion');
        assert.equal(s.director!.role, role);
        assert.equal(s.cash, 25000);
        assert.equal(s.players.filter(p => p.club === 'SELF').length, 0);
        assert.equal(migrate(structuredClone(s)).director!.role, role);
    }
});
test('V0.9.4 : un créateur salarié peut perdre son projet et poursuivre sa carrière', () => {
    const s = createCareer({ mode: 'new', name: 'Orion', game: '0', country: 'FR', status: 'stable', role: 'director', seed: 42 });
    const d = s.divisions[0];
    for (let i = 0; i < 2; i++) {
        s.day = s.director!.nextReview;
        d.losses += 6;
        s.cash = 1000;
        tickDirector(s);
    }
    assert.equal(s.director!.status, 'unemployed');
    assert.equal(s.director!.formerClub, 'Orion');
    assert.equal(s.director!.archives[0].cash, 1000);
    assert.equal(s.cash, 0);
    assert.ok(s.world!.clubs.some(c => c.id === d.id && c.name === 'Orion' && c.active));
    assert.ok(jobClubs(s).length > 0);
});

import { staffMarket, staffSkill, staffIndemnity } from './staff';
import { tacticalBonus } from './world';
const hireSpecialist = (s: ReturnType<typeof start>, role: string, teamId: string) => {
    const c = staffMarket(s, role, teamId)[0];
    return apply(s, { type: 'staff-hire', id: c.id, role, teamId, salary: Math.ceil(c.salary * 1.3), months: 12 });
};
test('staff : recrutement nominatif, rémunération, contrat et poste unique par équipe', () => {
    let s = start();
    const id = s.divisions[0].id;
    const candidate = staffMarket(s, 'Analyste', id)[0];
    const salary = Math.ceil(candidate.salary * 1.3);
    s = apply(s, { type: 'staff-hire', id: candidate.id, role: 'Analyste', teamId: id, salary, months: 12 });
    assert.equal(s.cash, 100000 - Math.ceil(salary * .25));
    assert.equal(s.staff[0].until, s.day + 360);
    assert.equal(s.staff[0].name, candidate.name);
    assert.equal(staffSkill(s, 'Analyste', id), candidate.skill);
    assert.ok(tacticalBonus(s, s.divisions[0]) > 0);
    assert.throws(() => hireSpecialist(s, 'Analyste', id), /occupé/);
});
test('staff : plafonds budgétaires, candidatures invalides et refus salarial', () => {
    let s = start();
    const id = s.divisions[0].id, c = staffMarket(s, 'Scout', id)[0];
    assert.throws(() => apply(s, { type: 'staff-hire', id: c.id, role: 'Scout', teamId: id, salary: 500, months: 12 }), /refuse/);
    assert.throws(() => apply(s, { type: 'staff-hire', id: c.id, role: 'Scout', teamId: 'inconnu', salary: 10000, months: 12 }), /indisponible/);
    s = apply(s, { type: 'team-budget', teamId: id, monthly: 100, market: 0 });
    assert.throws(() => hireSpecialist(s, 'Scout', id), /mensuel/);
});
test('staff : scout spécialisé, mission affectée, rapport différé', () => {
    let s = start();
    const d = s.divisions[0], p = s.players.find(p => p.game === d.game && !p.club)!;
    s = hireSpecialist(s, 'Scout', d.id);
    assert.throws(() => apply(s, { type: 'scout', id: p.id, days: 3 }), /scout/);
    s = apply(s, { type: 'scout', id: p.id, divisionId: d.id, days: 3 });
    assert.equal(s.scouting[0].scoutId, s.staff[0].id);
    assert.equal(s.scouting[0].scoutSkill, s.staff[0].skill);
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.scouting[0].status, 'complete');
});
test('staff : renouvellement, indemnité et départ sans perte de sauvegarde', () => {
    let s = hireSpecialist(start(), 'Team manager', 'team-1');
    const x = s.staff[0], salary = x.salary + 100;
    s = apply(s, { type: 'staff-renew', id: x.id, salary, months: 6 });
    assert.equal(s.staff[0].salary, salary);
    assert.equal(s.staff[0].until, s.day + 180);
    const fee = staffIndemnity(s, s.staff[0]), cash = s.cash;
    s = apply(s, { type: 'staff-fire', id: x.id });
    assert.equal(s.staff.length, 0);
    assert.equal(s.cash, cash - fee);
});
test('staff : échéance du contrat et migration des anciens scouts', () => {
    let s = apply(start(), { type: 'staff', role: 'Scout' });
    s = migrate(s);
    assert.ok(s.staff[0].id);
    assert.equal(s.staff[0].skill, 60);
    s = hireSpecialist(s, 'Analyste', 'team-1');
    s.staff[1].until = s.day + 1;
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(s.staff.length, 1);
    assert.equal(s.staff[0].role, 'Scout');
});
test('staff : siège commercial et isolation des compétences entre divisions', () => {
    let s = start();
    s = hireSpecialist(s, 'Commercial', '');
    assert.ok(staffSkill(s, 'Commercial', '') > 0);
    s = apply(s, { type: 'expand', game: '7' });
    s = hireSpecialist(s, 'Analyste', s.divisions[0].id);
    assert.equal(staffSkill(s, 'Analyste', s.divisions[1].id), 0);
    assert.equal(staffMarket(s, 'Commercial', s.divisions[0].id).length, 0);
});

import { financeForecast, financeDirector } from './finance';
const withCFO = () => hireSpecialist(start(), 'Directeur financier', '');
test('finance : directeur financier au siège uniquement, contrat et charges', () => {
    let s = withCFO();
    const df = financeDirector(s)!;
    assert.ok(df.name && df.salary > 0);
    assert.equal(staffMarket(s, 'Directeur financier', s.divisions[0].id).length, 0);
    assert.equal(financeForecast(s).wages, df.salary);
    assert.throws(() => hireSpecialist(s, 'Directeur financier', ''), /occupé/);
    s = apply(s, { type: 'staff-fire', id: df.id });
    assert.equal(financeDirector(s), undefined);
});
test('finance : sans directeur financier, achat risqué possible mais découvert interdit', () => {
    let s = start();
    s.fans = 10000;
    s.cash = 25010000;
    const d = s.divisions[0], l = options('0', 'FR').find(x => x.id === 'lec')!;
    const f = financeForecast(s, { teamId: d.id, league: l, country: 'FR', amount: 25000000 });
    assert.equal(f.affordable, true);
    assert.equal(f.sustainable, false);
    assert.equal(f.allowed, true);
    assert.ok(f.provision > 0);
    const n = apply(s, { type: 'slot', game: '0', league: 'lec' });
    assert.equal(n.cash, 10000);
    assert.equal(n.divisions[0].league, 'lec');
    s.cash = 24999999;
    assert.throws(() => apply(s, { type: 'slot', game: '0', league: 'lec' }), /Trésorerie/);
});
test('finance : veto atomique sur slot non soutenable et validation avec réserve suffisante', () => {
    let s = withCFO();
    s.fans = 10000;
    s.cash = 25010000;
    const before = structuredClone(s);
    assert.throws(() => apply(s, { type: 'slot', game: '0', league: 'lec' }), /Refus du directeur financier/);
    assert.deepEqual(s, before);
    s.cash = 30000000;
    const n = apply(s, { type: 'slot', game: '0', league: 'lec' });
    assert.equal(n.divisions[0].league, 'lec');
    assert.equal(n.cash, 5000000);
    assert.ok(financeForecast(n).sustainable);
});
test('finance : enchères et contre-offres privées soumises au contrôle des charges', () => {
    let s = withCFO();
    s.fans = 10000;
    s.cash = 25010000;
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s.world!.slots.push({
        id: 'cfo-auction',
        game: '0',
        league: 'lec',
        country: 'FR',
        seller: c.id,
        ask: 25000000,
        end: 8,
        status: 'open',
        bids: [],
        note: 'test'
    });
    assert.throws(() => apply(s, { type: 'slot-bid', teamId: d.id, id: 'cfo-auction', amount: 25000000 }), /Refus du directeur financier/);
    s.world!.slots = [];
    s.cash += c.country === d.country ? 0 : 20000;
    assert.throws(() => apply(s, { type: 'slot-contact', teamId: d.id, id: c.id, amount: 25000000 }), /Refus du directeur financier/);
    s = apply(s, { type: 'slot-contact', teamId: d.id, id: c.id, amount: 0 });
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(s.world!.slotNegotiations![0].status, 'counter');
    s.cash = 25010000 + (c.country === d.country ? 0 : 20000);
    assert.throws(() => apply(s, { type: 'slot-counter', teamId: d.id, id: s.world!.slotNegotiations![0].id, amount: 25000000 }), /Refus du directeur financier/);
});
test('finance : nouvelle validation à la clôture, notification et absence de paiement si refus', () => {
    let s = withCFO();
    s.fans = 10000;
    s.cash = 30000000;
    const d = s.divisions[0], c = s.world!.clubs.find(c => c.league === 'lec')!;
    s.world!.slots.push({
        id: 'cfo-auction',
        game: '0',
        league: 'lec',
        country: 'FR',
        seller: c.id,
        ask: 25000000,
        end: 2,
        status: 'open',
        bids: [],
        note: 'test'
    });
    s = apply(s, { type: 'slot-bid', teamId: d.id, id: 'cfo-auction', amount: 25000000 });
    assert.equal(financeForecast(s).reserved, 25000000);
    s.cash = 25010000;
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(s.world!.slots[0].status, 'rejected');
    assert.equal(s.divisions[0].league, 'lfl-open');
    assert.equal(s.cash, 25010000);
    assert.ok(s.season!.inbox.some(m => m.data?.kind === 'finance-review' && messageContent(m, s.name).sender === 'Direction financière'));
});
test('finance : investissements matériels et masse salariale, sans anticiper les gains sportifs', () => {
    let s = withCFO();
    s.cash = 15000;
    const before = structuredClone(s);
    assert.throws(() => apply(s, { type: 'room', index: 0 }), /Refus du directeur financier/);
    assert.deepEqual(s, before);
    s.cash = 100000;
    s.sponsor = true;
    const f = financeForecast(s);
    assert.equal(f.income, 3000);
    assert.equal(f.expenses, f.wages + f.futureWages + f.leagueFees + f.employer + f.provision + f.premises);
    const n = apply(s, { type: 'room', index: 0 });
    assert.equal(n.rooms[0], 1);
    assert.ok(financeForecast(n).premises > 0);
});
test('finance : engagements futurs pris en compte, sans compter deux fois la réservation payée', () => {
    const s = withCFO();
    const d = s.divisions[0], p = s.players.find(p => p.game === '0' && !p.club)!;
    const initial = financeForecast(s);
    s.careerOptions!.future.push({
        id: 'future-test',
        teamId: d.id,
        playerId: p.id,
        seller: '',
        start: 85,
        sent: 1,
        expires: 15,
        offer: { salary: 2000, months: 12, buyout: 0, signing: 1000, bonus: 0, fee: 0, promise: 'none' },
        status: 'committed',
        reply: 'test',
        reserved: 1000
    });
    s.cash -= 1000;
    const f = financeForecast(s);
    assert.equal(f.futureWages, 2000);
    assert.equal(f.available, initial.available - 1000);
    assert.ok(f.required > initial.required);
});
test('finance : expiration du mandat du directeur financier supprime son veto', () => {
    let s = withCFO();
    financeDirector(s)!.until = s.day + 1;
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(financeDirector(s), undefined);
    s.fans = 10000;
    s.cash = 25010000;
    assert.equal(apply(s, { type: 'slot', game: '0', league: 'lec' }).cash, 10000);
});
import { fundingValuation } from './funding';
const fundingInput = {
    type: 'funding-request',
    amount: 50000,
    equity: 2500,
    investorId: 'seed',
    purpose: 'Nouvelle division',
    teamId: '',
    plan: 'Financer la prochaine division et son staff.'
};
function fundingReply(s: ReturnType<typeof start>) {
    return apply(s, { type: 'advance', days: 5 });
}
test('levée de fonds propriétaire : réponse différée, dilution et encaissement unique', () => {
    let s = start();
    const cash = s.cash;
    s = apply(s, fundingInput);
    assert.equal(s.cash, cash);
    s = fundingReply(s);
    const d = s.funding!.deals[0];
    assert.ok(['offered', 'counter'].includes(d.status));
    const before = s.cash;
    s = apply(s, { type: 'funding-accept', id: d.id });
    assert.equal(s.cash, before + d.amount);
    assert.equal(s.funding!.shareholders.reduce((n, h) => n + h.bps, 0), 10000);
    assert.equal(s.funding!.shareholders.find(h => h.id === 'SELF')!.bps, 10000 - d.share);
    assert.equal(s.funding!.totalRaised, d.amount);
    assert.throws(() => apply(s, { type: 'funding-accept', id: d.id }));
    assert.throws(() => apply(s, fundingInput));
});
test('dirigeant salarié : demande au conseil sans dilution ni revenus récurrents', () => {
    let s = createCareer({ name: 'Board', game: '0', cash: 100000, role: 'director', seed: 42 });
    const initial = s.funding!.boardRemaining;
    s = apply(s, fundingInput);
    assert.equal(s.funding!.deals[0].kind, 'board');
    s = fundingReply(s);
    const d = s.funding!.deals[0];
    assert.ok(['offered', 'counter'].includes(d.status));
    const cash = s.cash, baseline = s.director!.baselineCash, rev = financeForecast(s).income;
    s = apply(s, { type: 'funding-accept', id: d.id });
    assert.equal(s.cash, cash + d.amount);
    assert.equal(s.director!.baselineCash, baseline + d.amount);
    assert.equal(s.funding!.boardRemaining, initial - d.amount);
    assert.equal(s.funding!.shareholders[0].id, 'BOARD');
    assert.equal(financeForecast(s).income, rev);
});
test('conseil refuse un dirigeant qui a perdu sa confiance', () => {
    let s = createCareer({ name: 'Board', game: '0', cash: 100000, role: 'director', seed: 42 });
    s.director!.trust = 10;
    s = apply(s, fundingInput);
    s = fundingReply(s);
    assert.equal(s.funding!.deals[0].status, 'refused');
    assert.throws(() => apply(s, { type: 'funding-accept', id: 'fund-1' }));
    assert.ok(s.season!.inbox.some(m => m.data?.kind === 'funding-reply'));
});
test('perte de majorité rend le propriétaire révocable', () => {
    let s = start();
    s = apply(s, { ...fundingInput, equity: 6000 });
    s = fundingReply(s);
    s = apply(s, { type: 'funding-accept', id: 'fund-1' });
    assert.equal(s.director!.role, 'director');
    assert.equal(s.funding!.shareholders.find(h => h.id === 'SELF')!.bps, 4000);
});
test('migration financement : aucune création de trésorerie ni de revenus', () => {
    const old = start();
    delete old.funding;
    const s = migrate(old);
    assert.equal(s.cash, old.cash);
    assert.equal(s.funding!.shareholders[0].bps, 10000);
    assert.ok(fundingValuation(s) > 0);
});
test('offres expirées, montants invalides et retrait sans encaissement', () => {
    let s = start();
    assert.throws(() => apply(s, { ...fundingInput, amount: -1 }));
    assert.throws(() => apply(s, { ...fundingInput, plan: 'x' }));
    s = apply(s, fundingInput);
    s = fundingReply(s);
    s = apply(s, { type: 'advance', days: 15 });
    assert.equal(s.funding!.deals[0].status, 'expired');
    assert.throws(() => apply(s, { type: 'funding-accept', id: 'fund-1' }));
    let n = apply(start(), fundingInput);
    const cash = n.cash;
    n = apply(n, { type: 'funding-cancel', id: 'fund-1' });
    assert.equal(n.cash, cash);
    assert.equal(n.funding!.deals[0].status, 'cancelled');
});

import { debtBalance, monthlyPayment, commercialIncome } from './treasury';
test('sponsoring : contre-offre, confirmation unique, versements et expiration', () => {
    let s = start();
    s.fans = 1000;
    s = apply(s, { type: 'commercial-request', brandId: 'gear', amount: 5000, months: 3 });
    const id = s.treasury!.sponsors[0].id;
    assert.equal(s.treasury!.sponsors[0].status, 'pending');
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(s.treasury!.sponsors[0].status, 'counter');
    s = apply(s, { type: 'commercial-confirm', id });
    const monthly = s.treasury!.sponsors[0].monthly;
    assert.equal(commercialIncome(s), monthly);
    assert.throws(() => apply(s, { type: 'commercial-confirm', id }));
    for (let i = 0; i < 3; i++)s = apply(s, { type: 'advance', days: 30 });
    assert.equal(s.treasury!.sponsors[0].paid, 3 * monthly);
    assert.equal(s.treasury!.sponsors[0].status, 'expired');
    assert.equal(commercialIncome(s), 0);
});
test('crédit : versement unique et amortissement avec intérêts', () => {
    let s = start();
    s.sponsor = true;
    s = apply(s, { type: 'bank-request', bankId: 'local', amount: 6000, months: 12 });
    s = apply(s, { type: 'advance', days: 4 });
    const l = s.treasury!.loans[0];
    assert.equal(l.status, 'offered');
    const cash = s.cash;
    s = apply(s, { type: 'bank-confirm', id: l.id });
    assert.equal(s.cash, cash + 6000);
    assert.equal(debtBalance(s), 6000);
    assert.equal(financeForecast(s).debtService, monthlyPayment(6000, 8, 12));
    assert.throws(() => apply(s, { type: 'bank-confirm', id: l.id }));
    s = apply(s, { type: 'advance', days: 30 });
    assert.ok(debtBalance(s) < 6000);
    assert.ok(s.treasury!.loans[0].paidInterest > 0);
    const remaining = debtBalance(s), before = s.cash;
    s = apply(s, { type: 'bank-repay', id: l.id });
    assert.equal(s.cash, before - remaining);
    assert.equal(debtBalance(s), 0);
});
test('banque refuse une structure sans revenus récurrents', () => {
    let s = start();
    s = apply(s, { type: 'bank-request', bankId: 'local', amount: 25000, months: 24 });
    s = apply(s, { type: 'advance', days: 4 });
    assert.equal(s.treasury!.loans[0].status, 'refused');
    assert.throws(() => apply(s, { type: 'bank-confirm', id: s.treasury!.loans[0].id }));
});
test('prévision tient compte de la fin de sponsoring avant six mois', () => {
    let s = start();
    s = apply(s, { type: 'commercial-request', brandId: 'gear', amount: 500, months: 3 });
    s = apply(s, { type: 'advance', days: 3 });
    s = apply(s, { type: 'commercial-confirm', id: s.treasury!.sponsors[0].id });
    const f = financeForecast(s);
    assert.equal(f.commercialRevenue, 500);
    assert.equal(f.projected, f.available - 6 * f.expenses + 1500);
});
test('avancer jusqu’à décision s’arrête à la réponse bancaire', () => {
    let s = start();
    s = apply(s, { type: 'bank-request', bankId: 'local', amount: 25000, months: 24 });
    const day = s.day;
    s = apply(s, { type: 'advance', days: 30, stopOnDecision: true });
    assert.equal(s.day, day + 4);
    assert.ok(s.season!.inbox.some(m => m.data?.kind === 'treasury' && m.day === s.day));
});
test('migration trésorerie et alerte de découvert sans perte de fonds', () => {
    const old = start();
    delete old.treasury;
    old.cash = -500;
    const s = migrate(old);
    assert.equal(s.cash, -500);
    assert.equal(s.treasury!.loans.length, 0);
    const n = apply(s, { type: 'advance', days: 1 });
    assert.equal(n.treasury!.crisisSince, n.day);
    assert.ok(n.season!.inbox.some(m => m.text === 'Alerte de trésorerie'));
});
test('démission volontaire : confirme, conserve la réputation, archive les dettes et ne compte pas comme licenciement', () => {
    let s = createCareer({ name: 'Orion', game: '0', cash: 100000, role: 'director', seed: 42 });
    s.sponsor = true;
    s = apply(s, { type: 'bank-request', bankId: 'local', amount: 6000, months: 12 });
    s = apply(s, { type: 'advance', days: 4 });
    s = apply(s, { type: 'bank-confirm', id: s.treasury!.loans[0].id });
    const r = s.director!.reputation;
    assert.throws(() => apply(s, { type: 'director-resign' }));
    const n = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(n.director!.status, 'unemployed');
    assert.equal(n.director!.dismissals, 0);
    assert.equal(n.director!.reputation, r);
    assert.equal(n.director!.archives.at(-1)?.treasury?.loans[0].balance, 6000);
    assert.equal(debtBalance(n), 0);
    assert.throws(() => apply(start(), { type: 'director-resign', confirm: true }));
});

import {
    geographicRegions,
    subregions,
    subregionFor,
    flag,
    currencyFor,
    toLocal,
    toEuros,
    formatMoney,
    localizeEuroText
} from './geography';
import { banks, banksFor, bankCap } from './treasury';
import { regionalStartingCash } from './career-options';
test('géographie : chaque pays possède une seule sous-région, drapeau et devise', () => {
    const mapped = subregions.flatMap(r => r.countries);
    assert.equal(new Set(mapped).size, mapped.length);
    assert.equal(mapped.length, countries.length);
    for (const c of countries) {
        assert.ok(subregionFor(c.id));
        assert.ok(geographicRegions.some(r => r.id === subregionFor(c.id)?.region));
        assert.ok(flag(c.id));
        assert.ok(currencyFor(c.id).rate > 0);
    }
    assert.equal(flag('KR'), '🇰🇷');
    assert.equal(subregionFor('AE')?.id, 'MENA');
    assert.ok(options('0', 'AE').some(l => l.id === 'arabian-open'));
});
test('devises : KRW et équivalent EUR, arrondi, conversion inverse et texte des mails', () => {
    assert.equal(currencyFor('KR').code, 'KRW');
    assert.equal(toLocal(1000, 'KR'), 1600000);
    assert.equal(toEuros(1600000, 'KR'), 1000);
    assert.match(formatMoney(1000, 'KR'), /₩.*\(1[\s\u202f]000[\s\u202f]€\)/);
    assert.equal(formatMoney(1000, 'FR').includes('('), false);
    assert.match(localizeEuroText('Montant : 1 000 €.', 'KR'), /₩.*€/);
    assert.match(formatMoney(-1000, 'GB'), /-/);
    assert.equal(formatMoney(NaN, 'KR'), '—');
});
test('catalogue bancaire régional : 45 banques, plafond local et restrictions serveur', () => {
    assert.equal(banks.length, 45);
    assert.equal(new Set(banks.map(b => b.id)).size, banks.length);
    const s = createCareer({ name: 'Seoul', game: '0', country: 'KR', cash: 100000 });
    const list = banksFor('KR');
    assert.equal(list.length, 4);
    assert.ok(list.some(b => b.id === 'kr-0'));
    assert.ok(!list.some(b => b.id === 'local'));
    assert.throws(() => apply(s, { type: 'bank-request', bankId: 'local', amount: 5000, months: 12 }), /région/);
    assert.throws(() => apply(s, { type: 'bank-request', bankId: 'kr-2', amount: 5000, months: 12 }), /Critères/);
    const b = list.find(b => b.id === 'kr-0')!;
    assert.equal(bankCap(b, 'KR'), 630000);
    assert.throws(() => apply(s, { type: 'bank-request', bankId: b.id, amount: bankCap(b, 'KR') + 1, months: 12 }));
});
test('prêt régional coréen : devise de référence du dossier, délai et remboursement en EUR interne', () => {
    let s = createCareer({ name: 'Seoul', game: '0', country: 'KR', cash: 100000 });
    s.sponsor = true;
    s = apply(s, { type: 'bank-request', bankId: 'kr-0', amount: 6000, months: 12 });
    let l = s.treasury!.loans[0];
    assert.equal(l.country, 'KR');
    assert.equal(l.rate, 5.5);
    assert.equal(l.ready, s.day + 4);
    s = apply(s, { type: 'advance', days: 4 });
    l = s.treasury!.loans[0];
    assert.equal(l.status, 'offered');
    const before = s.cash;
    s = apply(s, { type: 'bank-confirm', id: l.id });
    assert.equal(s.cash, before + 6000);
    assert.equal(debtBalance(s), 6000);
    assert.equal(toLocal(s.treasury!.loans[0].balance, 'KR'), 9600000);
});
test('statuts financiers régionaux : les nouvelles carrières sont ajustées, anciennes sauvegardes inchangées', () => {
    const fr = createCareer({ name: 'FR', game: '0', country: 'FR', status: 'stable' });
    const kr = createCareer({ name: 'KR', game: '0', country: 'KR', status: 'stable' });
    assert.equal(fr.cash, 100000);
    assert.equal(kr.cash, regionalStartingCash(100000, 'KR'));
    assert.equal(kr.cash, 105000);
    kr.cash = 123456;
    assert.equal(migrate(kr).cash, 123456);
});
test('migration des anciens emprunts conserve capital taux échéancier et attribue le pays', () => {
    let s = start();
    s.sponsor = true;
    s = apply(s, { type: 'bank-request', bankId: 'local', amount: 6000, months: 12 });
    s = apply(s, { type: 'advance', days: 4 });
    s = apply(s, { type: 'bank-confirm', id: s.treasury!.loans[0].id });
    const l = s.treasury!.loans[0];
    delete l.country;
    const n = migrate(s);
    assert.equal(n.cash, s.cash);
    assert.equal(n.treasury!.loans[0].country, 'FR');
    assert.equal(n.treasury!.loans[0].balance, l.balance);
    assert.equal(n.treasury!.loans[0].payment, l.payment);
    assert.equal(n.treasury!.loans[0].rate, l.rate);
});

import { brandCatalog } from './commercial-data';
import { allBrands, displayClubName, displayTeamName, activeNaming } from './treasury';
test('catalogue commercial étendu : identifiants uniques et marchés chinois et européens', () => {
    assert.equal(brandCatalog.length, 473);
    assert.equal(new Set(brandCatalog.map(b => b.id)).size, brandCatalog.length);
    assert.ok(brandCatalog.some(b => b.name === 'Orange' && b.market === 'EUW'));
    assert.ok(brandCatalog.some(b => b.name === 'Tencent' && b.market === 'CN'));
});
test('levée internationale : siège français, investisseurs chinois, fonds et dilution', () => {
    let s = start();
    assert.equal(s.funding!.investors.length, 45);
    const investor = s.funding!.investors.find(i => i.market === 'CN')!;
    const input = { ...fundingInput, market: 'CN', investorId: investor.id, purpose: 'Expansion internationale' };
    assert.throws(() => apply(s, { ...input, market: 'KR' }));
    s = apply(s, input);
    s = fundingReply(s);
    const d = s.funding!.deals[0];
    assert.equal(d.market, 'CN');
    assert.ok(['offered', 'counter'].includes(d.status));
    const oldCash = s.cash;
    s = apply(s, { type: 'funding-accept', id: d.id });
    assert.equal(s.country, 'FR');
    assert.equal(s.cash, oldCash + d.amount);
    assert.ok(s.funding!.shareholders.some(h => h.id === investor.id));
});
test('investisseur régional étranger exige un projet de développement local', () => {
    let s = start();
    const inv = s.funding!.investors.find(i => i.market === 'CN')!;
    s = apply(s, { ...fundingInput, investorId: inv.id, market: 'CN', purpose: 'Redressement financier' });
    s = fundingReply(s);
    assert.equal(s.funding!.deals[0].status, 'refused');
});
test('naming Orange : identité historique inchangée, exclusivité, paiements et restitution', () => {
    let s = start();
    s.fans = 700000;
    s.name = 'Nova Esports';
    const b = brandCatalog.find(b => b.name === 'Orange')!;
    s = apply(s, { type: 'commercial-request', brandId: b.id, kind: 'naming', market: 'EUW', placement: 'prefix', amount: 4000, months: 3 });
    s = apply(s, { type: 'advance', days: 3 });
    const d = s.treasury!.sponsors[0];
    s = apply(s, { type: 'commercial-confirm', id: d.id });
    assert.equal(displayClubName(s), 'Orange Nova Esports');
    assert.equal(displayTeamName(s, 'Académie'), 'Orange Académie');
    assert.equal(s.name, 'Nova Esports');
    assert.equal(commercialIncome(s), d.monthly);
    assert.throws(() => apply(s, { type: 'commercial-request', brandId: 'gear', kind: 'naming', amount: 2000, months: 3 }));
    for (let i = 0; i < 3; i++)s = apply(s, { type: 'advance', days: 30 });
    assert.equal(s.treasury!.sponsors[0].paid, d.monthly * 3);
    assert.equal(displayClubName(s), 'Nova Esports');
    assert.equal(activeNaming(s), undefined);
});
test('marque personnalisée persistante, validation, naming suffixe et sponsoring simultané', () => {
    let s = start();
    s.fans = 3000;
    s = apply(s, { type: 'commercial-add-brand', name: 'Atelier local', category: 'Autres', market: 'CN' });
    assert.throws(() => apply(s, { type: 'commercial-add-brand', name: 'Atelier LOCAL', category: 'Autres', market: 'CN' }));
    assert.throws(() => apply(s, { type: 'commercial-add-brand', name: 'Test', category: 'invalid', market: 'CN' }));
    const b = allBrands(s).find(b => b.name === 'Atelier local')!;
    s = apply(s, { type: 'commercial-request', brandId: b.id, kind: 'naming', market: 'CN', placement: 'suffix', amount: 500, months: 3 });
    s = apply(s, { type: 'advance', days: 3 });
    s = apply(s, { type: 'commercial-confirm', id: 'sponsor-0' });
    assert.equal(displayClubName(s), 'Test Atelier local');
    s = apply(s, { type: 'advance', days: 14 });
    s = apply(s, { type: 'commercial-request', brandId: 'gear', amount: 100, months: 3 });
    s = apply(s, { type: 'advance', days: 3 });
    s = apply(s, { type: 'commercial-confirm', id: s.treasury!.sponsors.find(x => x.brandId === 'gear' && x.origin === 'direct')!.id });
    assert.equal(commercialIncome(s), s.treasury!.sponsors[0].monthly + 100);
    assert.equal(displayClubName(migrate(s)), 'Test Atelier local');
});
test('migration commerciale conserve anciennes capacités, dossiers et contrats', () => {
    let s = start();
    s.funding!.investors = s.funding!.investors.slice(0, 3);
    s.funding!.investors[0].capacity = 12345;
    delete s.funding!.investors[0].market;
    delete s.treasury!.customBrands;
    s = apply(s, { type: 'commercial-request', brandId: 'gear', amount: 100, months: 3 });
    delete s.treasury!.sponsors[0].kind;
    delete s.treasury!.sponsors[0].market;
    const n = migrate(s);
    assert.equal(n.funding!.investors.length, 45);
    assert.equal(n.funding!.investors[0].capacity, 12345);
    assert.equal(n.treasury!.sponsors[0].kind, 'standard');
    assert.equal(n.treasury!.sponsors[0].requested, 100);
});

import { tickTreasury, jerseySponsors, facilityName } from './treasury';
import { audienceFor, creatorCosts, marketingPolicy } from './marketing';
function commercialSign(s: ReturnType<typeof start>, brandId: string, extra: any = {}) {
    s = apply(s, { type: 'commercial-request', brandId, amount: 100, months: 3, ...extra });
    const x = s.treasury!.sponsors.at(-1)!;
    s.day = x.ready;
    tickTreasury(s);
    return apply(s, { type: 'commercial-confirm', id: x.id });
}
test('V0.11 : contrats par division, exclusivité sectorielle et emplacements maillot', () => {
    let s = start();
    s.fans = 700000;
    s = apply(s, { type: 'expand', game: '7' });
    const [a, b] = s.divisions;
    const orange = brandCatalog.find(b => b.name === 'Orange')!, free = brandCatalog.find(b => b.name === 'Free')!;
    s = commercialSign(s, orange.id, { scope: a.id, tier: 'main', exclusive: true, jerseySlot: 'chest' });
    s.day += 14;
    assert.throws(() => apply(s, { type: 'commercial-request', brandId: free.id, amount: 100, months: 3, scope: a.id }), /Conflit/);
    s = commercialSign(s, free.id, { scope: b.id, tier: 'main', jerseySlot: 'chest' });
    assert.equal(jerseySponsors(s, a.id)[0].name, 'Orange');
    assert.equal(jerseySponsors(s, b.id)[0].name, 'Free');
    assert.equal(commercialIncome(s), 200);
    s = apply(s, { type: 'marketing-logo', brandId: orange.id, logo: 'data:image/png;base64,iVBORw0KGgo=' });
    assert.ok(jerseySponsors(s, a.id)[0].logo.startsWith('data:image/'));
    assert.throws(() => apply(s, { type: 'marketing-logo', brandId: orange.id, logo: 'https://invalid.test' }));
});
test('V0.11 : naming division et infrastructure distincts du club', () => {
    let s = start();
    s.fans = 700000;
    s = apply(s, { type: 'room', index: 0 });
    const id = s.divisions[0].id, n = s.divisions[0].name;
    const orange = brandCatalog.find(b => b.name === 'Orange')!;
    s = commercialSign(s, orange.id, { scope: id, kind: 'naming' });
    assert.equal(displayClubName(s), s.name);
    assert.equal(displayTeamName(s, n), 'Orange ' + n);
    s.day += 14;
    s = commercialSign(s, 'gear', { kind: 'facility', facility: -1 });
    assert.notEqual(facilityName(s, -1, 'Gaming house'), 'Gaming house');
    assert.equal(facilityName(s, 0, 'Salle'), 'Salle');
});
test('V0.11 : campagne internationale, audience par pays et discipline, contrôle de trésorerie', () => {
    let s = start();
    const cash = s.cash, initial = s.fans;
    s = apply(s, { type: 'marketing-campaign', market: 'CN', country: 'CN', game: '0', budget: 1000 });
    assert.equal(s.cash, cash - 1000);
    assert.throws(() => apply(s, { type: 'marketing-campaign', market: 'CN', country: 'FR', game: '0', budget: 1000 }));
    s.day += 14;
    tickTreasury(s);
    assert.equal(audienceFor(s, 'CN', '0'), 350);
    assert.equal(s.fans, initial + 350);
    assert.equal(audienceFor(s, 'GLOBAL'), s.fans);
    assert.equal(s.treasury!.marketing!.campaigns[0].status, 'completed');
});
test('V0.11 : créateurs, charges, publications et revenus médias', () => {
    let s = start();
    const fields = { market: 'EUW', country: 'FR', game: '0' };
    const before = financeForecast(s).expenses;
    s = apply(s, { type: 'marketing-creator', ...fields, profile: 0 });
    assert.equal(creatorCosts(s), 150);
    assert.equal(financeForecast(s).expenses, before + 150);
    s = apply(s, { type: 'marketing-stream', ...fields });
    assert.throws(() => apply(s, { type: 'marketing-stream', ...fields }));
    s.day = 30;
    tickTreasury(s);
    assert.ok(s.treasury!.marketing!.monthlyRevenue > 0);
    s.day = 31;
    tickTreasury(s);
    assert.equal(s.treasury!.marketing!.creators[0].paid, 150);
    assert.ok(s.ledger.some(x => x.label.includes('Créateur de contenu')));
});
test('V0.11 : avertissement puis rupture, retrait des revenus et du logo', () => {
    let s = start();
    s.fans = 100000;
    s = commercialSign(s, 'gear', { tier: 'main', obligations: true, jerseySlot: 'chest' });
    let x = s.treasury!.sponsors[0];
    s.day = x.nextReview!;
    s.divisions[0].losses += 4;
    tickTreasury(s);
    assert.equal(x.breaches, 1);
    assert.equal(x.status, 'active');
    s.day = x.nextReview!;
    s.divisions[0].losses += 4;
    tickTreasury(s);
    assert.equal(x.status, 'cancelled');
    assert.equal(commercialIncome(s), 0);
    assert.equal(jerseySponsors(s, s.divisions[0].id).length, 0);
});
test('V0.11 : incident de réputation non traité peut rompre un sponsor principal', () => {
    let s = start();
    s.fans = 100000;
    s = commercialSign(s, 'gear', { tier: 'main', obligations: true });
    const x = s.treasury!.sponsors[0];
    s.day = x.nextReview!;
    s.treasury!.marketing!.incidents.push({ day: s.day - 1, reason: 'Incident fictif' });
    s.treasury!.marketing!.lastIncident = s.day - 1;
    tickTreasury(s);
    assert.equal(x.status, 'cancelled');
});
test('V0.11 : migration audience et contrats historiques sans modification de trésorerie', () => {
    let s = start();
    s = commercialSign(s, 'gear');
    delete s.treasury!.marketing;
    delete s.treasury!.sponsors[0].scope;
    delete s.treasury!.sponsors[0].tier;
    const n = migrate(s);
    assert.equal(n.cash, s.cash);
    assert.equal(n.treasury!.sponsors[0].scope, 'club');
    assert.equal(n.treasury!.sponsors[0].tier, 'secondary');
    assert.equal(audienceFor(n, 'GLOBAL'), n.fans);
    assert.equal(commercialIncome(n), 100);
});

import { play } from './season';
import { makeDraft, styleEdge, academyRows, pressMatches, sportPlan, tickSport, academyPolicy } from './sport';
import { loanCandidates, loanMinimum, tickLoans } from './loans';
test('V0.12 : veto cartes unique et avantage tactique opposé', () => {
    const a = { style: 'contrôle', ban: 'Mirage', prefer: 'Nuke', automatic: false } as const, b = { style: 'agressif', ban: 'Inferno', prefer: 'Ancient', automatic: false } as const;
    const d = makeDraft('6', a, b);
    assert.equal(d.maps.length, 3);
    assert.equal(new Set([...d.homeBan, ...d.awayBan, ...d.maps]).size, 7);
    assert.equal(d.maps[0], 'Nuke');
    assert.equal(d.maps[1], 'Ancient');
    assert.ok(styleEdge(a.style, b.style) > 0);
    assert.equal(styleEdge(a.style, b.style), -styleEdge(b.style, a.style));
});
test('V0.12 : plans manuels persistants, validation des choix et rapport CS2 cohérent', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '6', country: 'FR' }), d = s.divisions[0];
    s = apply(s, { type: 'sport-plan', teamId: d.id, style: 'contrôle', ban: 'Mirage', prefer: 'Nuke', automatic: false });
    assert.equal(sportPlan(s, s.divisions[0]).prefer, 'Nuke');
    assert.throws(() => apply(s, { type: 'sport-plan', teamId: d.id, style: 'contrôle', ban: 'fake', prefer: 'Nuke', automatic: false }));
    const m = play(s, '6', d.league, d.id, d.opponentIds![0]);
    assert.equal(m.status, 'played');
    assert.ok(m.draft!.homeBan.includes('Mirage'));
    assert.ok(!m.draft!.maps.includes('Mirage'));
    assert.ok(m.units.every(u => m.draft!.maps.includes(u.name)));
    assert.equal(m.timeline!.length, m.units.reduce((n, u) => n + u.home + u.away, 0));
    assert.deepEqual(m, play(s, '6', d.league, d.id, d.opponentIds![0]));
});
test('V0.12 : draft LoL sans doublon ni champion banni, événements de fin cohérents', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' }), d = s.divisions[0];
    s = apply(s, { type: 'sport-plan', teamId: d.id, style: 'agressif', ban: 'Aatrox', prefer: 'Ahri', automatic: false });
    const m = play(s, '0', d.league, d.id, d.opponentIds![0]);
    assert.equal(m.status, 'played');
    assert.equal(new Set(m.players.map(p => p.pick)).size, 10);
    assert.ok(m.players.every(p => !m.draft!.homeBan.includes(p.pick) && !m.draft!.awayBan.includes(p.pick)));
    assert.equal(m.timeline!.filter(e => e.text === 'Base adverse détruite' && e.team === m.home).length, m.score[0]);
});
test('V0.12 : académie payante, coach requis, promotion soumise à l’âge et contrat', () => {
    let s = start(), d = s.divisions[0];
    const a = { type: 'academy-intake', teamId: d.id, role: 'Mid' };
    assert.throws(() => apply(s, a), /coach/);
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Formation', salary: 2200 });
    const cash = s.cash;
    s = apply(s, a);
    assert.equal(s.cash, cash - academyPolicy.cost);
    let q = academyRows(s, s.divisions[0])[0], initial = q.player.rating;
    assert.ok(!s.players.some(p => p.id === q.id));
    assert.throws(() => apply(s, { type: 'academy-promote', teamId: d.id, id: q.id }));
    q.player.age = 13;
    q.player.birthday = 0;
    for (let i = 0; i < 4; i++) {
        s.day += 7;
        tickSport(s);
    }
    assert.equal(q.status, 'ready');
    assert.ok(q.player.rating > initial);
    assert.throws(() => apply(s, { type: 'academy-promote', teamId: d.id, id: q.id }), /Âge/);
    q.player.age = 18;
    s = apply(s, { type: 'academy-promote', teamId: d.id, id: q.id });
    assert.equal(s.players.find(p => p.id === q.id)!.club, 'SELF');
    assert.equal(s.players.find(p => p.id === q.id)!.divisionId, d.id);
    assert.equal(academyRows(s, s.divisions[0])[0].status, 'promoted');
    assert.throws(() => apply(s, { type: 'academy-promote', teamId: d.id, id: q.id }));
});
test('V0.12 : conférence unique et impact audience cohérent', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' }), d = s.divisions[0];
    s = apply(s, { type: 'advance', days: 7 });
    const m = pressMatches(s, s.divisions[0])[0];
    assert.ok(m);
    const fans = s.fans;
    s = apply(s, { type: 'press-conference', teamId: d.id, matchId: m.id, stance: 'honest' });
    assert.equal(s.fans, fans + 25);
    assert.equal(s.season!.sport!.press!.length, 1);
    assert.throws(() => apply(s, { type: 'press-conference', teamId: d.id, matchId: m.id, stance: 'honest' }));
});
function loanSetup() {
    let s = start(), d = s.divisions[0], p = loanCandidates(s, d).find(p => p.until > s.day + 60)!;
    assert.ok(p);
    const c = s.world!.clubs.find(c => c.id === p.club)!;
    const extra = s.players.find(q => q.game === p.game && !q.club && q.id !== p.id)!;
    Object.assign(extra, { club: c.id, currentLeague: c.league, until: s.day + 360 });
    return { s, d, p, c };
}
test('V0.12 : prêt entrant, frais, protection du contrat et retour au club', () => {
    let { s, d, p, c } = loanSetup();
    const parent = p.club, until = p.until, buyout = p.buyout, fee = loanMinimum(s, p, 30) * 3, cash = s.cash;
    s = apply(s, { type: 'loan-request', teamId: d.id, id: p.id, days: 30, fee });
    let l = s.season!.sport!.loans![0];
    s.day = l.ready;
    tickLoans(s);
    assert.equal(l.status, 'offered');
    s = apply(s, { type: 'loan-confirm', id: l.id });
    l = s.season!.sport!.loans![0];
    assert.equal(s.cash, cash - fee);
    assert.equal(s.players.find(x => x.id === p.id)!.club, 'SELF');
    assert.equal(s.world!.clubs.find(x => x.id === c.id)!.cash, c.cash + fee);
    assert.throws(() => apply(s, { type: 'sell', id: p.id }), /prêt/);
    s.day = l.end;
    tickLoans(s);
    const back = s.players.find(x => x.id === p.id)!;
    assert.equal(back.club, parent);
    assert.equal(back.until, until);
    assert.equal(back.buyout, buyout);
    assert.equal(l.status, 'returned');
});
test('V0.12 : refus du prêteur et absence de débit', () => {
    let { s, d, p } = loanSetup();
    const cash = s.cash;
    s = apply(s, { type: 'loan-request', teamId: d.id, id: p.id, days: 30, fee: 0 });
    let l = s.season!.sport!.loans![0];
    s.day = l.ready;
    tickLoans(s);
    assert.equal(l.status, 'refused');
    assert.equal(s.cash, cash);
    assert.throws(() => apply(s, { type: 'loan-confirm', id: l.id }));
});
test('V0.12 : migration des anciens matchs et finances sans réécriture', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', country: 'FR' });
    s = apply(s, { type: 'advance', days: 7 });
    delete s.season!.sport;
    for (const m of s.season!.matches) {
        delete m.timeline;
        delete m.draft;
    }
    const n = migrate(s);
    assert.deepEqual(n.season!.matches, s.season!.matches);
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.season!.sport!.academy, []);
});
test('V0.12 : prêt terminé au départ du dirigeant et aucun jeune transféré au nouvel employeur', () => {
    let { s, d, p } = loanSetup();
    s.director!.role = 'director';
    s = apply(s, { type: 'hire-team-coach', teamId: d.id, name: 'Formation', salary: 2200 });
    s = apply(s, { type: 'academy-intake', teamId: d.id, role: 'Mid' });
    const parent = p.club;
    s = apply(s, { type: 'loan-request', teamId: d.id, id: p.id, days: 30, fee: loanMinimum(s, p, 30) * 3 });
    let l = s.season!.sport!.loans![0];
    s.day = l.ready;
    tickLoans(s);
    s = apply(s, { type: 'loan-confirm', id: l.id });
    s = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(s.players.find(x => x.id === p.id)!.club, parent);
    assert.equal(s.season!.sport!.loans![0].status, 'returned');
    assert.equal(s.director!.status, 'unemployed');
    assert.equal(s.divisions.length, 0);
    s.day++;
    tickSport(s);
    assert.equal(s.season!.sport!.academy[0].status, 'archived');
});

import { realClubs } from './real-data';
import { transferWindow, entry as entryLeague } from './ecosystem';
import { tickPlayoffs, ownRound, competitiveRanking, regionalCoefficients } from './season';
test('V0.13 : filtre régional, T1 et ses cinq équipes documentées, sans rival T1 en LCK', () => {
    assert.throws(() => createCareer({ mode: 'real', club: 'T1', realRegion: 'EMEA' }), /hors région/);
    const s = createCareer({ mode: 'real', club: 'T1', realRegion: 'APAC' });
    assert.equal(s.country, 'KR');
    assert.equal(s.divisions.length, 5);
    const d = s.divisions.find(d => d.league === 'lck')!;
    assert.equal(d.opponents.length, 9);
    assert.ok(lineup(s, d, 5).some(p => p.name === 'Faker'));
    assert.ok(!d.opponents.some(o => o.name === 'T1'));
    assert.equal(s.world!.clubs.filter(c => c.league === 'lck').length, 9);
    assert.ok(s.world!.clubs.some(c => c.name === 'Gen.G'));
});
test('V0.13 : Fnatic en LoL, Valorant et CS2 avec rosters séparés', () => {
    const s = createCareer({ mode: 'real', club: 'Fnatic', realRegion: 'EMEA' });
    assert.deepEqual(s.divisions.map(d => d.game), ['0', '7', '6']);
    assert.ok(s.players.some(p => p.club === 'SELF' && p.name === 'Boaster' && p.game === '7'));
    assert.ok(s.players.some(p => p.club === 'SELF' && p.name === 'jambo' && p.game === '6'));
    assert.equal(s.divisions.filter(d => lineup(s, d, 5).length === 5).length, 3);
});
test('V0.13 : catalogue régional et tailles LPL/LCS', () => {
    assert.equal(realClubs.length, 57);
    for (const [club, league, count] of [['Bilibili Gaming', 'lpl', 11], ['Cloud9', 'lcs', 7]] as const) {
        const s = createCareer({ mode: 'real', club });
        const d = s.divisions.find(d => d.league === league)!;
        assert.equal(d.opponents.length, count);
        assert.equal(d.opponentIds!.length, count);
        assert.equal(s.world!.clubs.filter(c => c.league === league).length, count);
    }
});
test('V0.13 : playoffs à quatre et récompense persistante', () => {
    const s = createCareer({ mode: 'real', club: 'T1' }), d = s.divisions[0];
    d.played = d.opponents.length;
    d.splitWins = 9;
    s.day = d.splitStart + 70;
    tickPlayoffs(s, d);
    assert.equal(s.season!.playoffs![0].teams.length, 4);
    assert.equal(s.season!.playoffs![0].status, 'semifinal');
    s.day = d.splitStart + 77;
    tickPlayoffs(s, d);
    assert.equal(s.season!.playoffs![0].status, 'complete');
    assert.ok(s.season!.records!.some(x => x.name.includes('playoffs')));
});
test('V0.13 : Worlds à huit, coefficients et palmarès', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    qualifyEvent(s, s.divisions[0], 'Worlds (simulation)');
    assert.equal(s.season!.events[0].teams.length, 8);
    s = apply(s, { type: 'advance', days: 4 });
    assert.equal(s.season!.events[0].status, 'complete');
    assert.ok(s.season!.records!.some(x => x.name === 'Worlds (simulation)'));
    assert.ok(regionalCoefficients(s, '0').length >= 2);
    assert.ok(competitiveRanking(s, '0').length > 20);
});
test('V0.13 : lobby complet, score cumulatif et aucun doublon', () => {
    const s = createCareer({ mode: 'real', club: 'T1' }), d = s.divisions.find(d => d.game === '17')!;
    ownRound(s, d);
    const r = s.season!.lobbies![0].results;
    assert.equal(r.length, d.opponents.length + 1);
    assert.equal(new Set(r.map(x => x.id)).size, r.length);
    assert.equal(d.lobbyPoints, r.find(x => x.id === d.id)!.points);
    assert.equal(d.opponents.reduce((a, x) => a + (x.lobbyPoints ?? 0), 0), r.filter(x => x.id !== d.id).reduce((a, x) => a + x.points, 0));
});
test('V0.13 : fenêtres de transfert et contrats futurs', () => {
    const s = createCareer({ mode: 'real', club: 'T1' }), d = s.divisions[0];
    assert.equal(transferWindow(s, d).open, true);
    s.day = 20;
    assert.equal(transferWindow(s, d).open, false);
    const p = s.players.find(p => p.game === '0' && p.club && p.club !== 'SELF')!;
    assert.throws(() => apply(s, { type: 'sign', divisionId: d.id, id: p.id, salary: 50000, months: 12, buyout: 10000, signing: 0, bonus: 0, fee: 10000000 }), /Fenêtre de transfert fermée/);
    s.day = 78;
    assert.equal(transferWindow(s, d).open, true);
});

import { directorContractPolicy, tickDirectorContract } from './director';
test('V0.13.1 : contrat initial d’une saison pour T1 et projet salarié, propriétaire indépendant exempté', () => {
    const t = createCareer({ mode: 'real', club: 'T1', role: 'owner' });
    assert.equal(t.director!.role, 'director');
    assert.deepEqual(t.director!.contract, { club: 'T1', start: 1, end: 366, renewal: 'pending', salary: 18000 });
    const x = createCareer({ name: 'Projet', game: '0', cash: 100000, role: 'director' });
    assert.equal(x.director!.contract!.end - x.day, directorContractPolicy.seasonDays);
    assert.equal(start().director!.contract, undefined);
});
test('V0.13.1 : offre de prolongation explicite, nouveau mandat sans perte du club', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    const x = s.director!, end = x.contract!.end, cash = s.cash, players = s.players.filter(p => p.club === 'SELF').map(p => p.id);
    s.day = end - 30;
    tickDirectorContract(s);
    assert.equal(x.contract!.renewal, 'offered');
    assert.throws(() => apply(s, { type: 'director-renew-accept' }));
    s = apply(s, { type: 'director-renew-accept', confirm: true });
    assert.equal(s.director!.contract!.end, end);
    assert.throws(() => apply(s, { type: 'director-renew-accept', confirm: true }));
    s.day = end;
    tickDirectorContract(s);
    assert.equal(s.director!.contract!.start, end);
    assert.equal(s.director!.contract!.end, end + 365);
    assert.equal(s.director!.contractHistory![0].outcome, 'renewed');
    assert.equal(s.cash, cash);
    assert.deepEqual(s.players.filter(p => p.club === 'SELF').map(p => p.id), players);
    assert.equal(s.director!.status, 'employed');
});
test('V0.13.1 : non-renouvellement laisse le dirigeant en poste jusqu’à échéance, puis libre sans licenciement', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' }), x = s.director!, end = x.contract!.end, team = s.divisions[0].id;
    s.day = end - 30;
    x.trust = 45;
    tickDirectorContract(s);
    assert.equal(x.contract!.renewal, 'refused');
    assert.equal(x.status, 'employed');
    assert.throws(() => apply(s, { type: 'director-renew-accept', confirm: true }));
    s.day = end;
    tickDirectorContract(s);
    assert.equal(x.status, 'unemployed');
    assert.equal(x.dismissals, 0);
    assert.equal(x.contractHistory![0].outcome, 'expired');
    assert.equal(s.divisions.length, 0);
    assert.ok(s.world!.clubs.some(c => c.id === team && c.active));
    assert.ok(jobClubs(s).length);
});
test('V0.13.1 : refus volontaire ou offre ignorée ne renouvelle pas automatiquement', () => {
    for (const decline of [true, false]) {
        let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
        const end = s.director!.contract!.end;
        s.day = end - 30;
        tickDirectorContract(s);
        if (decline) s = apply(s, { type: 'director-renew-decline', confirm: true });
        s.day = end;
        tickDirectorContract(s);
        assert.equal(s.director!.status, 'unemployed');
        assert.equal(s.director!.dismissals, 0);
        assert.equal(s.director!.contractHistory![0].renewal, decline ? 'declined' : 'offered');
    }
});
test('V0.13.1 : migration des anciens mandats sans expiration rétroactive et arrêt sur offre de prolongation', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    delete s.director!.contract;
    delete s.director!.contractHistory;
    s.day = 800;
    const n = migrate(s);
    assert.equal(n.director!.contract!.end, 830);
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
    s = createCareer({ mode: 'real', club: 'T1' });
    const end = s.director!.contract!.end;
    s.day = end - 31;
    s.director!.nextReview = end;
    s = apply(s, { type: 'advance', days: 7, stopOnDecision: true });
    assert.equal(s.day, end - 30);
    assert.equal(s.director!.contract!.renewal, 'offered');
    assert.ok(s.season!.inbox.some(m => m.data?.kind === 'director-contract'));
});
test('V0.13.1 : démission et licenciement archivent le contrat, nouvelle embauche crée un contrat neuf', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    s = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(s.director!.contractHistory![0].outcome, 'resigned');
    assert.equal(s.director!.contract, undefined);
    const c = jobClubs(s).find(c => c.score >= c.threshold)!;
    s = apply(s, { type: 'job-apply', id: c.id });
    s = apply(s, { type: 'advance', days: 3 });
    s = apply(s, { type: 'job-accept', id: s.director!.jobs[0].id });
    assert.equal(s.director!.contract!.start, s.day);
    assert.equal(s.director!.contract!.end, s.day + 365);
    const d = s.divisions[0];
    for (let i = 0; i < 2; i++) {
        s.day = s.director!.nextReview;
        d.losses += 10;
        s.cash = -1000;
        tickDirector(s);
    }
    assert.equal(s.director!.status, 'unemployed');
    assert.equal(s.director!.contractHistory!.at(-1)?.outcome, 'dismissed');
    assert.equal(s.director!.dismissals, 1);
});

import { grantLimit, tickPay, baseDirectorSalary, salePrice } from './director-wealth';
function excellentMandate(s: ReturnType<typeof createCareer>) {
    const x = s.director!, c = x.contract!;
    x.trust = 100;
    x.reputation = 100;
    x.warnings = 0;
    s.cash = 100_000_000;
    s.day = c.end - 30;
    for (let i = 1; i <= 7; i++)x.reviews.push({
        day: c.start + i * 42,
        club: s.name,
        wins: 10,
        losses: 0,
        target: x.target,
        cash: s.cash,
        score: 99,
        trust: 100,
        note: 'Excellent'
    });
    tickDirectorContract(s);
    return s;
}
test('V0.13.2 : salaire initial négocié et versé depuis le club sans confusion de trésoreries', () => {
    const base = baseDirectorSalary(100000, 'FR');
    const s = createCareer({ name: 'Test salarié', game: '0', cash: 100000, role: 'director', directorSalary: Math.floor(base * 1.1) });
    const salary = s.director!.contract!.salary!, cash = s.cash;
    assert.equal(s.director!.wealth!.cash, 0);
    for (let i = 0; i < 30; i++) {
        s.day++;
        tickPay(s);
    }
    assert.equal(s.cash, cash - salary);
    assert.equal(s.director!.wealth!.cash, salary);
    assert.equal(s.ledger[0].amount, -salary);
    assert.throws(() => createCareer({ name: 'Test', game: '0', cash: 100000, role: 'director', directorSalary: base * 2 }));
});
test('V0.13.2 : aucune part sans réussite, offre salariale seule', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    s.day = s.director!.contract!.end - 30;
    tickDirectorContract(s);
    assert.equal(grantLimit(s), 0);
    s = apply(s, { type: 'director-renegotiate', salary: 20000, bps: 300 });
    assert.equal(s.director!.contract!.nextEquity, 0);
    assert.throws(() => apply(s, { type: 'director-renegotiate', salary: 19000, bps: 300 }));
});
test('V0.13.2 : plafond par renouvellement puis plafond à vie de 10 %, conservation du capital', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    for (const expected of [300, 600, 900, 1000, 1000]) {
        excellentMandate(s);
        assert.throws(() => apply(s, { type: 'director-renegotiate', salary: 18000, bps: 301 }));
        s = apply(s, { type: 'director-renegotiate', salary: 18000, bps: 300 });
        s = apply(s, { type: 'director-renew-accept', confirm: true });
        const before = s.funding!.shareholders.find(x => x.id === 'SELF')?.bps ?? 0;
        assert.ok(before <= expected);
        s.day = s.director!.contract!.end;
        tickDirectorContract(s);
        assert.equal(s.funding!.shareholders.find(x => x.id === 'SELF')!.bps, expected);
        assert.equal(s.funding!.shareholders.reduce((n, h) => n + h.bps, 0), 10000);
    }
    assert.equal(s.director!.wealth!.holdings[0].granted, 1000);
    assert.equal(s.director!.wealth!.holdings[0].locked, true);
});
test('V0.13.2 : cession refusée sans résultats et rachat uniquement sur fonds privés', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    s.director!.wealth!.cash = 1_000_000_000;
    const plan = 'Je souhaite construire un projet sportif durable à long terme.';
    const req = { type: 'director-share-offer', seller: 'BOARD', bps: 100, price: 100000000, plan };
    s = apply(s, req);
    assert.equal(s.director!.wealth!.sale!.status, 'refused');
    excellentMandate(s);
    const price = salePrice(s, 100);
    s.director!.wealth!.cash = 0;
    assert.throws(() => apply(s, { ...req, price }), /personnel/);
    s.director!.wealth!.cash = price * 2;
    const cash = s.cash;
    s = apply(s, { ...req, price });
    assert.equal(s.director!.wealth!.sale!.status, 'offered');
    s = apply(s, { type: 'director-share-accept', confirm: true });
    assert.equal(s.cash, cash);
    assert.equal(s.director!.wealth!.cash, price);
    assert.equal(s.funding!.shareholders.find(h => h.id === 'SELF')!.bps, 100);
    assert.throws(() => apply(s, { type: 'director-share-accept', confirm: true }));
    s = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(s.director!.wealth!.cash, price);
    assert.equal(s.director!.wealth!.holdings[0].shareholders.find(h => h.id === 'SELF')!.bps, 100);
});
test('V0.13.2 : prise de contrôle par achat et non par attribution, maintien de la trésorerie', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    excellentMandate(s);
    s.funding!.shareholders = [{ id: 'SELF', name: 'Vous', bps: 4900 }, { id: 'BOARD', name: 'Conseil', bps: 5100 }];
    const price = Math.ceil(salePrice(s, 200) * 1.5), cash = s.cash;
    s.director!.wealth!.cash = price;
    s = apply(s, {
        type: 'director-share-offer',
        seller: 'BOARD',
        bps: 200,
        price,
        plan: 'Projet de développement international à long terme.'
    });
    assert.equal(s.director!.wealth!.sale!.status, 'offered');
    s = apply(s, { type: 'director-share-accept', confirm: true });
    assert.equal(s.director!.role, 'owner');
    assert.equal(s.director!.contract, undefined);
    assert.equal(s.cash, cash);
    assert.equal(s.director!.wealth!.cash, 0);
    assert.equal(s.funding!.shareholders.find(h => h.id === 'SELF')!.bps, 5100);
});
test('V0.13.2 : anciennes sauvegardes sans patrimoine migrées sans salaire rétroactif', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    delete s.director!.wealth;
    delete s.director!.contract!.salary;
    s.day = 120;
    const n = migrate(s);
    assert.equal(n.cash, s.cash);
    assert.equal(n.director!.wealth!.cash, 0);
    assert.equal(n.director!.wealth!.accrued, 0);
    assert.ok(n.director!.contract!.salary! > 0);
});
test('V0.13.2 : départ et retour dans une ancienne organisation sans réinitialiser les parts ni le plafond', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    excellentMandate(s);
    s = apply(s, { type: 'director-renegotiate', salary: 18000, bps: 300 });
    s = apply(s, { type: 'director-renew-accept', confirm: true });
    s.day = s.director!.contract!.end;
    tickDirectorContract(s);
    const team = s.divisions[0].id, key = s.director!.wealth!.currentKey;
    s = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(s.director!.wealth!.holdings[0].granted, 300);
    s.director!.jobs.push({
        id: 'return-test',
        clubId: team,
        club: 'T1',
        league: 'lck',
        day: s.day,
        ready: s.day,
        expires: s.day + 10,
        score: 100,
        threshold: 80,
        status: 'offered',
        reason: 'Retour'
    });
    s = apply(s, { type: 'job-accept', id: 'return-test' });
    assert.equal(s.director!.wealth!.currentKey, key);
    assert.equal(s.funding!.shareholders.find(h => h.id === 'SELF')!.bps, 300);
    assert.equal(s.director!.wealth!.holdings[0].granted, 300);
});
test('V0.13.2 : salaire débité par le vrai calendrier et provisionné dans les charges mensuelles', () => {
    let s = createCareer({ name: 'Test salarié', game: '0', cash: 500000, role: 'director' });
    const salary = s.director!.contract!.salary!, c = s.director!.wealth!.cash;
    const owner = structuredClone(s);
    owner.director!.role = 'owner';
    assert.equal(financeForecast(s).wages - financeForecast(owner).wages, salary);
    s = apply(s, { type: 'advance', days: 30 });
    assert.equal(s.director!.wealth!.cash, c + salary);
    assert.ok(s.ledger.some(t => t.label === 'Rémunération du directeur général' && t.amount === -salary));
});

test('V0.14 : renégociation pluriannuelle avec clauses et plafonds de capital conservés', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    excellentMandate(s);
    const c = s.director!.contract!, end = c.end;
    s = apply(s, { type: 'director-renegotiate', salary: 18000, bps: 300, years: 3, bonus: 18000, severance: 2, objective: 65, autoTitle: true });
    assert.equal(s.director!.contract!.nextTerms!.years, 3);
    s = apply(s, { type: 'director-renew-accept', confirm: true });
    s.day = end;
    tickDirectorContract(s);
    assert.equal(s.director!.contract!.end, end + 1095);
    assert.equal(s.director!.target, 65);
    assert.equal(s.funding!.shareholders.find(h => h.id === 'SELF')!.bps, 300);
});
test('V0.14 : prime annuelle unique et clause automatique après titre', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    excellentMandate(s);
    const c = s.director!.contract!;
    c.terms = { years: 1, salary: c.salary!, bonus: 10000, severance: 2, objective: 60, autoTitle: true };
    s.season!.honours.push({ day: s.day, team: s.divisions[0].id, league: s.divisions[0].league, rank: 1 });
    tickDirectorContract(s);
    assert.equal(c.renewal, 'signed');
    const cash = s.director!.wealth!.cash;
    s.day = c.end;
    tickDirectorContract(s);
    assert.equal(s.director!.wealth!.cash, cash + 10000);
    assert.equal(s.director!.contract!.terms!.autoTitle, false);
    tickDirectorContract(s);
    assert.equal(s.director!.wealth!.cash, cash + 10000);
});
test('V0.14 : indemnité payée lors du licenciement', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    const x = s.director!, c = x.contract!;
    c.terms = { years: 1, salary: c.salary!, bonus: 0, objective: 60, severance: 2, autoTitle: false };
    const expected = c.salary! * 2;
    for (let i = 0; i < 2; i++) {
        s.day = x.nextReview;
        s.divisions[0].losses += 20;
        s.cash = -1000;
        tickDirector(s);
    }
    assert.equal(x.status, 'unemployed');
    assert.equal(x.wealth!.cash, expected);
    assert.ok(x.wealth!.transactions.some(t => t.label === 'Indemnité de licenciement'));
});
test('V0.14 : entretien puis contrat futur sans interrompre le mandat', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    const x = s.director!;
    x.reputation = 100;
    x.trust = 100;
    s.day = x.contract!.end - 40;
    x.nextReview = x.contract!.end + 1;
    const c = jobClubs(s).find(c => c.score >= c.threshold + 12)!;
    s = apply(s, { type: 'job-apply', id: c.id });
    s.day += 3;
    tickDirector(s);
    const j = s.director!.jobs.find(j => j.clubId === c.id)!;
    assert.equal(j.status, 'offered');
    s = apply(s, { type: 'job-interview', id: j.id, strategy: c.strategy, years: 2, salary: baseDirectorSalary(c.cash, c.country) });
    assert.equal(s.director!.jobs.find(a => a.id === j.id)!.terms!.years, 2);
    s = apply(s, { type: 'job-accept', id: j.id });
    const end = s.director!.contract!.end;
    assert.equal(s.name, 'T1');
    assert.equal(s.director!.jobs.find(a => a.id === j.id)!.status, 'scheduled');
    s.day = end;
    tickDirectorContract(s);
    assert.equal(s.name, c.name);
    assert.equal(s.director!.contract!.end, end + 730);
});
test('V0.14 : offre spontanée pendant le mandat', () => {
    const s = createCareer({ mode: 'real', club: 'T1' });
    const x = s.director!;
    x.reputation = 100;
    x.trust = 95;
    s.day = x.started + 90;
    x.nextReview = s.day + 1;
    tickDirector(s);
    assert.ok(x.jobs.some(j => j.spontaneous && j.status === 'offered'));
});
test('V0.14 : actionnaires individualisés sans dilution et vote pondéré', () => {
    let s = createCareer({ mode: 'real', club: 'T1' });
    s = apply(s, { type: 'board-individualize' });
    assert.equal(s.funding!.shareholders.length, 3);
    assert.equal(s.funding!.shareholders.reduce((n, h) => n + h.bps, 0), 10000);
    s.director!.trust = 100;
    s = apply(s, { type: 'board-motion', kind: 'pact' });
    s.day += 7;
    s.director!.nextReview = s.day + 1;
    tickDirector(s);
    const m = s.director!.governance!.motions[0];
    assert.equal(m.votes.reduce((n, h) => n + h.bps, 0), 10000);
    assert.ok(['passed', 'rejected'].includes(m.status));
});
test('V0.14 : dividendes votés sur excédents, trésorerie et patrimoine séparés', () => {
    let s = start();
    s.day = 400;
    s.director!.nextReview = 500;
    s.cash = 1000000;
    s.ledger.unshift({ day: 300, label: 'Revenus commerciaux', amount: 200000 });
    s = apply(s, { type: 'board-motion', kind: 'dividend', amount: 50000 });
    s.day += 7;
    tickDirector(s);
    assert.equal(s.director!.governance!.motions[0].status, 'passed');
    assert.equal(s.cash, 950000);
    assert.equal(s.director!.wealth!.cash, 50000);
    tickDirector(s);
    assert.equal(s.cash, 950000);
    assert.throws(() => apply(s, { type: 'board-motion', kind: 'dividend', amount: 1000 }));
});
test('V0.14 : investissement passif et revente, sans toucher aux comptes du club', () => {
    let s = start();
    s.director!.reputation = 100;
    s.director!.wealth!.cash = 1000000000;
    const c = s.world!.clubs.find(c => c.active && c.league !== s.divisions[0].league)!;
    const cash = s.cash;
    s = apply(s, { type: 'holding-create', name: 'Nova Capital' });
    s = apply(s, { type: 'portfolio-invest', id: c.id, bps: 500, price: 100000000 });
    const h = s.director!.wealth!.holdings.find(h => h.teamIds.includes(c.id))!;
    assert.equal(h.shareholders[0].bps, 500);
    assert.equal(s.cash, cash);
    assert.throws(() => apply(s, { type: 'portfolio-sell', key: h.key, bps: 100 }));
    s.day += 90;
    const before = s.director!.wealth!.cash;
    s = apply(s, { type: 'portfolio-sell', key: h.key, bps: 100 });
    assert.ok(s.director!.wealth!.cash > before);
    assert.equal(s.director!.wealth!.holdings.find(a => a.key === h.key)!.shareholders[0].bps, 400);
    assert.equal(s.cash, cash);
});

import { activeStream, streamSplit, tickCommunity, fatigue, mediaMinimum } from './community';
import { autonomousLobby } from './season';
test('V0.21 : partage net joueur/club exact, aucun double comptage', () => {
    assert.deepEqual(streamSplit(10000, 70), { player: 7000, club: 3000 });
    assert.deepEqual(streamSplit(101, 70), { player: 71, club: 30 });
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const p = s.players.find(p => p.club === 'SELF')!;
    s = apply(s, { type: 'media-contract', id: p.id, platform: 'Twitch', playerShare: 70, minHours: 30, maxHours: 60 });
    const cash = s.cash;
    for (let i = 0; i < 30; i++) {
        s.day++;
        tickCommunity(s);
    }
    const c = activeStream(s, s.players.find(q => q.id === p.id)!)!;
    assert.equal(s.community!.sessions.length, 1);
    assert.equal(c.totalNet, c.totalPlayer + c.totalClub);
    assert.equal(s.cash, cash + c.totalClub);
    assert.equal(c.totalPlayer, Math.round(c.totalNet * .7));
    tickCommunity(s);
    assert.equal(s.community!.sessions.length, 1);
});
test('V0.21 : refus des clauses abusives, contrôle du planning et expiration', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const p = s.players.find(p => p.club === 'SELF')!;
    assert.throws(() => apply(s, { type: 'media-contract', id: p.id, platform: 'Twitch', playerShare: 0, minHours: 30, maxHours: 60 }), /refuse/);
    assert.throws(() => apply(s, { type: 'media-contract', id: p.id, platform: 'X', playerShare: 100, minHours: 30, maxHours: 60 }));
    s = apply(s, { type: 'media-contract', id: p.id, platform: 'Twitch', playerShare: mediaMinimum(p), minHours: 20, maxHours: 40 });
    assert.throws(() => apply(s, { type: 'media-hours', id: p.id, hours: 80 }));
    assert.throws(() => apply(s, { type: 'media-contract', id: p.id, platform: 'Twitch', playerShare: 100, minHours: 0, maxHours: 40 }), /déjà signée/);
    s.day = s.players.find(q => q.id === p.id)!.until;
    assert.equal(activeStream(s, s.players.find(q => q.id === p.id)!), undefined);
});
test('V0.21 : clause intégrée à la signature immédiate et conservation à la prolongation', () => {
    let s = start();
    const p = s.players.find(p => p.game === '0' && !p.club)!;
    const a = {
        type: 'sign',
        id: p.id,
        salary: p.salary,
        months: 12,
        buyout: 10000,
        signing: 0,
        bonus: 0,
        fee: 0,
        media: { platform: 'Twitch', playerShare: mediaMinimum(p), minHours: 0, maxHours: 40 }
    };
    s = apply(s, a);
    assert.equal(s.community!.contracts[p.id].platform, 'Twitch');
    s = apply(s, { type: 'renew', id: p.id, salary: p.salary, months: 24, buyout: 10000 });
    assert.equal(s.community!.contracts[p.id].until, s.players.find(q => q.id === p.id)!.until);
});
test('V0.21 : réseaux sociaux séparés et délai anti-spam', () => {
    let s = start();
    const teamId = s.divisions[0].id, fans = s.fans;
    s = apply(s, { type: 'social-post', platform: 'Twitch', teamId });
    assert.ok(s.fans > fans);
    assert.throws(() => apply(s, { type: 'social-post', platform: 'Twitch', teamId }), /déjà publié aujourd’hui/);
    s = apply(s, { type: 'social-post', platform: 'YouTube', teamId });
    assert.equal(Object.keys(s.community!.channels).length, 2);
    assert.equal(s.treasury!.marketing!.posts, 2);
});
test('V0.21 : charge d’entraînement, fatigue et récupération', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const p = s.players.find(p => p.club === 'SELF')!, teamId = s.divisions[0].id;
    s = apply(s, { type: 'performance-plan', teamId, load: 'intense', focus: 'individual' });
    for (let i = 0; i < 7; i++) {
        s.day++;
        tickCommunity(s);
    }
    assert.equal(fatigue(s, p), 14);
    s = apply(s, { type: 'performance-plan', teamId, load: 'rest', focus: 'team' });
    for (let i = 0; i < 4; i++) {
        s.day++;
        tickCommunity(s);
    }
    assert.equal(fatigue(s, p), 0);
});
test('V0.21 : lobby autonome sans doublons de résultats', () => {
    const s = createCareer({ mode: 'real', club: 'T1' }), d = s.divisions.find(d => d.game === '17')!, ids = d.opponentIds!;
    autonomousLobby(s, d.game, d.league, ids);
    autonomousLobby(s, d.game, d.league, ids);
    const rs = s.season!.lobbies!;
    assert.equal(rs.length, 1);
    assert.equal(rs[0].results.length, ids.length);
    assert.equal(new Set(rs[0].results.map(p => p.id)).size, ids.length);
});
test('V0.21 : nouveaux clubs et divisions, géographie et roster valide', () => {
    for (const [club, game] of [['Paper Rex', '7'], ['FURIA', '7'], ['Sentinels', '7'], ['Gen.G', '7'], ['Natus Vincere', '6']]) {
        const s = createCareer({ mode: 'real', club }), d = s.divisions.find(x => x.game === game)!;
        assert.ok(d);
        assert.equal(lineup(s, d, 5).length, 5);
        if (game === '7') assert.equal(d.opponents.length, 11);
    }
});
test('V0.21 : migration sans changement de patrimoine, contrats ou résultats', () => {
    const s = createCareer({ mode: 'real', club: 'Fnatic' });
    delete s.community;
    const n = migrate(s);
    assert.deepEqual(n.community, { contracts: {}, channels: {}, fitness: {}, plans: {}, sessions: [] });
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
    assert.deepEqual(n.director!.contract, s.director!.contract);
    assert.deepEqual(n.season!.matches, s.season!.matches);
});

import { availableJerseySponsors, jerseyPlacement } from './treasury';
import { realSponsors } from './real-sponsors';
test('V0.21.1 : Team Liquid reçoit ses partenaires publics, naming LoL uniquement, sans double nom', () => {
    let s = createCareer({ mode: 'real', club: 'Team Liquid', game: '0', seed: 42 });
    const lol = s.divisions.find(d => d.game === '0')!, val = s.divisions.find(d => d.game === '7')!;
    assert.equal(s.name, 'Team Liquid');
    assert.equal(displayTeamName(s, lol.name, lol.id), 'Team Liquid Alienware');
    assert.equal(displayTeamName(s, val.name, val.id), 'Team Liquid');
    assert.equal(displayClubName(s), 'Team Liquid');
    assert.equal(s.sponsor, false);
    assert.ok(s.treasury!.sponsors.every(x => x.source && x.status === 'active'));
    const naming = s.treasury!.sponsors.find(x => x.kind === 'naming')!;
    assert.equal(naming.scope, lol.id);
    s.day = naming.end;
    assert.equal(displayTeamName(s, lol.name, lol.id), 'Team Liquid');
});
test('V0.21.1 : migration commerciale idempotente et aucun paiement rétroactif', () => {
    let s = createCareer({ mode: 'real', club: 'Team Liquid', game: '0', seed: 42 });
    s.treasury!.sponsors = [];
    delete s.treasury!.realSponsorSeeded;
    s.sponsor = true;
    s.divisions[0].name = 'Team Liquid Alienware';
    s.day = 50;
    const cash = s.cash;
    s = migrate(s);
    assert.equal(s.cash, cash);
    assert.ok(s.treasury!.sponsors.every(x => x.start === 50 && x.nextDue === 80 && x.paid === 0));
    const count = s.treasury!.sponsors.length;
    s.treasury!.sponsors[0].status = 'expired';
    s = migrate(s);
    assert.equal(s.treasury!.sponsors.length, count);
    assert.equal(s.treasury!.sponsors[0].status, 'expired');
});
test('V0.21.1 : choix maillot par division, six emplacements, contrats actifs uniquement', () => {
    let s = createCareer({ mode: 'real', club: 'Team Liquid', game: '0', seed: 42 });
    const [lol, val] = s.divisions;
    const naming = s.treasury!.sponsors.find(x => x.kind === 'naming')!, global = availableJerseySponsors(s, val.id).find(x => x.scope === 'club')!;
    const save = (divisionId: string, placements: unknown) => ({ type: 'jersey', divisionId, placements, primary: '#151515', secondary: '#dddddd', pattern: 'plain' });
    assert.throws(() => apply(s, save(val.id, { leftShoulder: naming.id })), /Sponsor non signé/);
    assert.throws(() => apply(s, save(lol.id, { leftShoulder: 'unknown' })), /Sponsor non signé/);
    assert.throws(() => apply(s, save(lol.id, { leftShoulder: naming.id, rightShoulder: naming.id })), /deux emplacements/);
    s = apply(s, save(lol.id, { leftShoulder: naming.id }));
    s = apply(s, save(val.id, { rightShoulder: global.id }));
    assert.equal(jerseyPlacement(s, lol.id, 'leftShoulder'), naming.id);
    assert.equal(jerseyPlacement(s, val.id, 'leftShoulder'), '');
    assert.equal(jerseyPlacement(s, val.id, 'rightShoulder'), global.id);
    s.treasury!.sponsors.find(x => x.id === naming.id)!.status = 'expired';
    assert.equal(jerseyPlacement(s, lol.id, 'leftShoulder'), '');
});
test('V0.21.1 : emplacement contractuel protégé', () => {
    const s = createCareer({ mode: 'real', club: 'Karmine Corp', game: '0', seed: 42 });
    const d = s.divisions[0];
    assert.ok(jerseyPlacement(s, d.id, 'chest'));
    assert.throws(() => apply(s, { type: 'jersey', divisionId: d.id, placements: { chest: '' }, primary: '#151515', secondary: '#dddddd', pattern: 'plain' }), /réservé/);
});
test('V0.21.1 : tous les packs documentés correspondent à une organisation réelle', () => {
    for (const name of Object.keys(realSponsors)) {
        const s = createCareer({ mode: 'real', club: name, game: '0', seed: 42 });
        assert.ok(s.treasury!.sponsors.some(x => x.source), name);
    }
});

// V0.21.2 — regression coverage for sports, media and team context.
import { selectEligibleLineup } from './ecosystem';
test('V0.21.2 : sélection IA privilégie le quota local au lieu de déclarer forfait', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
    const d = s.divisions[0], l = leagueOf(d), c = s.world!.clubs.find(c => c.id === d.opponentIds![0])!;
    const ps = s.players.filter(p => p.club === c.id);
    assert.ok(ps.length >= 5);
    const extras = s.players.filter(p => p.game === '0' && !p.club).slice(0, Math.max(0, 7 - ps.length));
    for (const p of extras) {
        p.club = c.id;
        p.until = s.day + 300;
        ps.push(p);
    }
    ps.forEach((p, i) => {
        p.rating = i < 4 ? 99 - i : 55;
        p.residence = i < 4 ? 'KR' : 'EMEA';
        p.age = 23;
        p.until = s.day + 300;
    });
    const locals = ps.filter(p => p.residence === 'EMEA');
    assert.ok(locals.length >= l.minLocal);
    const selected = selectEligibleLineup(ps, l, '0', 5);
    assert.equal(selected.length, 5);
    assert.ok(selected.filter(p => p.residence === 'EMEA').length >= l.minLocal);
    assert.equal(play(s, '0', l.id, d.id, c.id).status, 'played');
});
function partialStream() {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const p = s.players.find(p => p.club === 'SELF')!;
    s.cash = 10000000;
    s = apply(s, { type: 'media-contract', id: p.id, platform: 'Twitch', playerShare: 85, minHours: 30, maxHours: 60 });
    for (let i = 0; i < 5; i++) {
        s.day++;
        tickCommunity(s);
    }
    const c = s.community!.contracts[p.id];
    assert.ok((c.accrued ?? 0) > 0);
    return { s, p: s.players.find(x => x.id === p.id)!, net: Math.round(c.accrued ?? 0) };
}
test('V0.21.2 : renouvellement Twitch solde les revenus avec l’ancien partage et la plateforme précédente', () => {
    let { s, p, net } = partialStream();
    const cash = s.cash;
    s = apply(s, {
        type: 'renew',
        id: p.id,
        salary: p.salary,
        months: 12,
        buyout: p.buyout,
        media: { platform: 'YouTube', playerShare: 90, minHours: 30, maxHours: 60 }
    });
    const session = s.community!.sessions.at(-1)!;
    assert.equal(session.platform, 'Twitch');
    assert.deepEqual({ player: session.player, club: session.club }, streamSplit(net, 85));
    assert.equal(s.cash, cash + session.club);
    const c = s.community!.contracts[p.id];
    assert.equal(c.platform, 'YouTube');
    assert.equal(c.accrued, 0);
    assert.equal(c.last, s.day);
    assert.equal(c.totalNet, net);
});
test('V0.21.2 : rupture anticipée solde le streaming sans double paiement', () => {
    let { s, p, net } = partialStream();
    const cash = s.cash, indemnity = Math.ceil(p.salary * (p.until - s.day) / 30);
    s = apply(s, { type: 'release', id: p.id });
    assert.equal(s.cash, cash - indemnity + streamSplit(net, 85).club);
    assert.equal(s.community!.sessions.length, 1);
    s.day++;
    tickCommunity(s);
    assert.equal(s.community!.sessions.length, 1);
});
test('V0.21.2 : départ du dirigeant crédite l’ancien employeur avant archivage', () => {
    let { s, net } = partialStream();
    s.director!.role = 'director';
    const cash = s.cash;
    s = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(s.director!.status, 'unemployed');
    assert.equal(s.director!.archives.at(-1)!.cash, cash + streamSplit(net, 85).club);
    assert.equal(s.community!.sessions.at(-1)!.net, net);
});
test('V0.21.2 : vente à un autre club solde le streaming avant le transfert', () => {
    let { s, p, net } = partialStream();
    const c = s.world!.clubs.find(c => c.active && c.game === p.game)!;
    const fee = 10000, salary = p.salary * 2;
    c.cash = Math.max(c.cash, fee);
    p.loyalty = 50;
    s.world!.bids.push({
        id: 'test-bid-media',
        clubId: c.id,
        teamId: '',
        playerId: p.id,
        seller: 'SELF',
        fee,
        salary,
        day: s.day,
        expires: s.day + 5,
        status: 'pending'
    });
    const cash = s.cash;
    s = apply(s, { type: 'world-sell', id: 'test-bid-media', accept: true });
    assert.equal(s.cash, cash + fee + streamSplit(net, 85).club);
    assert.equal(s.players.find(x => x.id === p.id)!.club, c.id);
    assert.equal(s.community!.sessions.at(-1)!.net, net);
});

test('V0.21.2 : les nouveaux rapports de match utilisent le naming de la division', () => {
    let s = createCareer({ mode: 'real', club: 'Team Liquid', seed: 42 });
    const d = s.divisions.find(d => d.game === '0')!, c = d.opponentIds![0];
    const m = play(s, d.game, d.league, d.id, c);
    assert.equal(m.homeName, 'Team Liquid Alienware');
    const sponsor = s.treasury!.sponsors.find(x => x.kind === 'naming' && x.scope === d.id)!;
    sponsor.end = s.day;
    assert.equal(play(s, d.game, d.league, d.id, c).homeName, 'Team Liquid');
    assert.equal(m.homeName, 'Team Liquid Alienware');
});

import { borrowerCandidates, tickTransferMarket, loanShare, loanReturnProvision, paySellOn, marketLocked } from './transfer-market';
function marketFixture() {
    const s = start(), d = s.divisions[0];
    s.cash = 5000000;
    const local = s.players.filter(p => p.game === d.game && p.nationality === 'FR' && age(s, p) >= leagueOf(d).age).slice(0, 7);
    assert.equal(local.length, 7);
    for (const p of local) Object.assign(p, {
        club: 'SELF',
        divisionId: d.id,
        currentLeague: d.league,
        until: s.day + 360,
        salary: 2000,
        buyout: 20000,
        rating: 65,
        loyalty: 50,
        residence: 'EMEA',
        legalRegions: ['EMEA']
    });
    const p = local[0], c = borrowerCandidates(s, p)[0];
    assert.ok(c);
    c.cash = 1000000;
    return { s, d, p, c };
}
test('V0.22 : enchères, offres concurrentes, choix explicite, clause de revente', () => {
    let { s, d, p } = marketFixture();
    const cash = s.cash;
    s = apply(s, { type: 'player-auction-open', teamId: d.id, id: p.id, reserve: 1000, sellOn: 15 });
    const a = s.transferMarket!.auctions[0];
    assert.throws(() => apply(s, { type: 'sell', id: p.id }), /Enchère/);
    assert.throws(() => apply(s, { type: 'player-auction-confirm', id: a.id, buyer: 'x' }));
    for (let day = s.day + 1; day <= a.end; day++) {
        s.day = day;
        tickTransferMarket(s);
    }
    assert.equal(a.status, 'decision');
    assert.ok(a.bids.length >= 2);
    assert.equal(new Set(a.bids.map(b => b.clubId)).size, a.bids.length);
    assert.equal(s.cash, cash);
    const bid = a.bids.at(-1)!;
    s = apply(s, { type: 'player-auction-confirm', id: a.id, buyer: bid.clubId });
    assert.equal(s.cash, cash + bid.fee);
    assert.equal(s.players.find(x => x.id === p.id)!.club, bid.clubId);
    assert.equal(s.transferMarket!.sellOns[0].percent, 15);
    assert.throws(() => apply(s, { type: 'player-auction-confirm', id: a.id, buyer: bid.clubId }));
});
test('V0.22 : clause de revente versée une seule fois et sans création de fonds', () => {
    let { s, d, p, c } = marketFixture();
    s.transferMarket!.sellOns.push({
        playerId: p.id,
        holder: 'SELF',
        teamId: d.id,
        club: s.name,
        mandate: s.director!.started,
        buyer: c.id,
        percent: 20,
        status: 'active',
        paid: 0
    });
    const cash = s.cash;
    assert.equal(paySellOn(s, p, c.id, 50000), 10000);
    assert.equal(s.cash, cash + 10000);
    assert.equal(paySellOn(s, p, c.id, 50000), 0);
    assert.equal(s.transferMarket!.sellOns[0].status, 'paid');
});
test('V0.22 : prêt sortant, salaire réparti, engagement initial conservé au retour', () => {
    let { s, d, p, c } = marketFixture();
    const original = p.until, cash = s.cash;
    s = apply(s, { type: 'outloan-request', teamId: d.id, id: p.id, borrower: c.id, days: 30, fee: 200, clubShare: 60 });
    let l = s.transferMarket!.outgoing[0];
    s.day = l.ready;
    tickTransferMarket(s);
    assert.equal(l.status, 'offered');
    s = apply(s, { type: 'outloan-confirm', id: l.id });
    l = s.transferMarket!.outgoing[0];
    assert.equal(s.cash, cash + 200);
    assert.equal(s.players.find(x => x.id === p.id)!.salary, 1200);
    assert.equal(loanShare(s, d.id), 800);
    assert.equal(loanReturnProvision(s, d.id), 2000);
    assert.ok(marketLocked(s, p.id));
    assert.throws(() => apply(s, { type: 'sign', id: p.id, divisionId: d.id, salary: 5000, months: 12, buyout: 10000, signing: 0, bonus: 0, fee: 20000 }));
    s.day = l.end;
    tickTransferMarket(s);
    const back = s.players.find(x => x.id === p.id)!;
    assert.equal(back.club, 'SELF');
    assert.equal(back.divisionId, d.id);
    assert.equal(back.salary, 2000);
    assert.equal(back.until, original);
    assert.equal(back.buyout, 20000);
    assert.equal(loanShare(s, d.id), 0);
    assert.equal(l.status, 'returned');
});
test('V0.22 : prêt sortant refusé si la composition devient inéligible', () => {
    let { s, d, p, c } = marketFixture();
    for (const q of s.players.filter(q => q.club === 'SELF').slice(5)) {
        q.club = '';
        q.divisionId = '';
    }
    s = apply(s, { type: 'outloan-request', teamId: d.id, id: p.id, borrower: c.id, days: 30, fee: 0, clubShare: 50 });
    const l = s.transferMarket!.outgoing[0];
    s.day = l.ready;
    tickTransferMarket(s);
    assert.equal(l.status, 'refused');
    assert.throws(() => apply(s, { type: 'outloan-confirm', id: l.id }));
});
test('V0.22 : agent, délai, réponse indicative et expiration', () => {
    let { s, d } = marketFixture();
    const p = s.players.find(p => p.game === d.game && !p.club)!;
    const cash = s.cash;
    s = apply(s, { type: 'agent-contact', teamId: d.id, id: p.id });
    const a = s.transferMarket!.contacts[0];
    assert.equal(a.status, 'pending');
    assert.throws(() => apply(s, { type: 'agent-contact', teamId: d.id, id: p.id }));
    s.day = a.ready;
    tickTransferMarket(s);
    assert.equal(a.status, 'answered');
    assert.ok(a.salary >= p.salary);
    assert.equal(a.fee, 0);
    assert.equal(s.cash, cash);
    s.day = a.expires + 1;
    tickTransferMarket(s);
    assert.equal(a.status, 'expired');
});
test('V0.22 : migration sans dossier conserve les joueurs et finances', () => {
    const { s } = marketFixture();
    delete s.transferMarket;
    const n = migrate(s);
    assert.deepEqual(n.transferMarket, { auctions: [], outgoing: [], contacts: [], sellOns: [] });
    assert.equal(n.cash, s.cash);
    assert.deepEqual(n.players, s.players);
});
test('V0.22 : la clause de revente réduit effectivement le montant versé au vendeur lors du transfert', () => {
    let { s, d, p, c } = marketFixture();
    Object.assign(p, { club: c.id, divisionId: '', currentLeague: c.league, loyalty: 20 });
    s.transferMarket!.sellOns.push({
        playerId: p.id,
        holder: 'SELF',
        teamId: d.id,
        club: s.name,
        mandate: s.director!.started,
        buyer: c.id,
        percent: 20,
        status: 'active',
        paid: 0
    });
    const cash = s.cash, buyerCash = c.cash;
    s = apply(s, {
        type: 'sign',
        id: p.id,
        divisionId: d.id,
        salary: 5000,
        months: 12,
        buyout: 50000,
        signing: 0,
        bonus: 0,
        fee: 20000,
        promise: 'starter'
    });
    assert.equal(s.cash, cash - 16000);
    assert.equal(s.world!.clubs.find(x => x.id === c.id)!.cash, buyerCash + 16000);
    assert.equal(s.transferMarket!.sellOns[0].paid, 4000);
});
test('V0.22 : un départ du dirigeant clôt les prêts et restitue le joueur à son employeur', () => {
    let { s, d, p, c } = marketFixture();
    s.director!.role = 'director';
    s = apply(s, { type: 'outloan-request', teamId: d.id, id: p.id, borrower: c.id, days: 30, fee: 0, clubShare: 50 });
    const l = s.transferMarket!.outgoing[0];
    s.day = l.ready;
    tickTransferMarket(s);
    s = apply(s, { type: 'outloan-confirm', id: l.id });
    s = apply(s, { type: 'director-resign', confirm: true });
    assert.equal(s.transferMarket!.outgoing[0].status, 'returned');
    assert.equal(s.players.find(x => x.id === p.id)!.club, d.id);
    assert.equal(s.players.find(x => x.id === p.id)!.salary, 2000);
});

import { agencyTalents, agencyAvailable } from './transfer-market';
import { playerProfile, playerIdentity } from './player-profile';
test('V0.22.1 : agence répond après deux jours, filtre rôle âge salaire et disponibilité', () => {
    let s = start();
    const d = s.divisions[0], p = s.players.find(p => p.game === d.game && !p.club && age(s, p) >= leagueOf(d).age)!;
    const agency = s.world!.agents.find(a => a.country === p.nationality)!;
    const cash = s.cash;
    s = apply(s, { type: 'agency-request', teamId: d.id, agencyId: agency.id, role: p.role, maxAge: 35, maxSalary: 100000 });
    let x = s.transferMarket!.agencyRequests![0];
    assert.equal(x.status, 'pending');
    assert.equal(agencyAvailable(s, x).length, 0);
    assert.throws(() => apply(s, { type: 'agency-request', teamId: d.id, agencyId: agency.id }), /déjà/);
    s.day = x.ready;
    tickTransferMarket(s);
    assert.equal(x.status, 'answered');
    const rows = agencyAvailable(s, x);
    assert.ok(rows.some(q => q.id === p.id));
    assert.ok(rows.every(q => !q.club && q.nationality === agency.country && q.role === p.role && age(s, q) <= 35));
    s.players.find(q => q.id === p.id)!.club = 'TITANS Gaming';
    assert.ok(!agencyAvailable(s, x).some(q => q.id === p.id));
    assert.equal(s.cash, cash);
    assert.ok(s.news[0].includes(x.id));
    s.day = x.expires + 1;
    tickTransferMarket(s);
    assert.equal(x.status, 'expired');
    assert.equal(agencyAvailable(s, x).length, 0);
});
test('V0.22.1 : agence invalide, critères invalides et clôture de dossier', () => {
    let s = start();
    const d = s.divisions[0], a = s.world!.agents[0];
    assert.throws(() => apply(s, { type: 'agency-request', teamId: d.id, agencyId: 'missing' }), /Agence inconnue/);
    assert.throws(() => apply(s, { type: 'agency-request', teamId: d.id, agencyId: a.id, role: 'INVALID' }), /Critères/);
    s = apply(s, { type: 'agency-request', teamId: d.id, agencyId: a.id });
    s = apply(s, { type: 'agency-cancel', id: s.transferMarket!.agencyRequests![0].id });
    assert.equal(s.transferMarket!.agencyRequests![0].status, 'cancelled');
});
test('V0.22.1 : fiches joueur, résultats selon équipe et périodes, données absentes non inventées', () => {
    const s = start(), d = s.divisions[0], p = s.players.find(p => p.game === d.game)!;
    s.day = 400;
    d.splitStart = 380;
    p.club = 'SELF';
    p.divisionId = d.id;
    const match = (day: number, home: boolean, score: [number, number], kills: number) => ({
        id: 'm' + day,
        day,
        league: d.league,
        game: d.game,
        home: d.id,
        away: 'other',
        homeName: 'Nous',
        awayName: 'Eux',
        status: 'played' as const,
        score,
        units: [],
        players: [{ id: p.id, team: home ? d.id : 'other', pick: 'Test', stats: { Kills: kills, Deaths: 2, Assists: 1 } }]
    });
    s.season!.matches = [match(10, true, [1, 0], 4), match(370, true, [0, 1], 2), match(390, false, [0, 1], 6), match(391, true, [1, 0], 8)];
    const info = playerProfile(s, p);
    assert.equal(info.split.matches, 2);
    assert.equal(info.split.wins, 2);
    assert.equal(info.season.matches, 3);
    assert.equal(info.season.losses, 1);
    assert.equal(info.career.matches, 4);
    assert.equal(info.split.stats.find(x => x.name === 'Kills')?.total, 14);
    assert.equal(info.split.kda, 4);
    assert.equal(info.lastMatches[1].score[0], 1);
    const q = s.players.find(q => q.id !== p.id)!;
    assert.equal(playerProfile(s, q).split.winrate, null);
    assert.equal(playerProfile(s, q).split.stats.length, 0);
});
test('V0.22.1 : identité fictive stable et noms réels non inventés, édition facultative', () => {
    let s = start();
    const p = s.players[0];
    assert.equal(playerIdentity(p).name, playerIdentity(structuredClone(p)).name);
    assert.match(playerIdentity(p).source, /fictive/);
    assert.equal(playerIdentity({ ...p, id: 'real-test' }).name, 'Non renseigné');
    s = apply(s, { type: 'edit-player', id: p.id, name: p.name, fullName: 'Alex Exemple', rating: p.rating, potential: p.potential });
    assert.equal(playerIdentity(s.players[0]).name, 'Alex Exemple');
});
test('V0.22.1 : noms publics des effectifs historiques T1 et Team Liquid', () => {
    for (const club of ['T1', 'Team Liquid']) {
        const s = createCareer({ mode: 'real', club, seed: 42 });
        const rows = s.players.filter(p => p.club === 'SELF' && (club === 'T1' ? p.game === '0' && p.currentLeague === 'lck' : p.game === '7' || p.game === '0'));
        assert.ok(rows.length >= 5);
        assert.ok(rows.every(p => playerIdentity(p).source === 'Identité publique documentée'));
    }
});

import { identityCoverage, identityCountries, ensureIdentity, markRealIdentity } from './identities';
test('V0.22.2 : tous les profils du catalogue réel ont une identité publique documentée', () => {
    const rows = identityCoverage();
    assert.equal(rows.length, 402);
    assert.ok(rows.every(r => r.documented), JSON.stringify(rows.filter(r => !r.documented)));
    assert.equal(identityCountries.length, 59);
});
test('V0.22.2 : les adversaires réels conservent leur identité après transfert et changement de pseudo', () => {
    const s = createCareer({ mode: 'real', club: 'T1', seed: 42 });
    const p = s.players.find(p => p.id.startsWith('world-') && p.identityKind === 'real');
    assert.ok(p);
    const identity = playerIdentity(p);
    assert.equal(identity.source, 'Identité publique documentée');
    p.name = 'Pseudo modifié';
    p.club = '';
    p.nationality = 'FR';
    assert.equal(playerIdentity(p).name, identity.name);
    assert.equal(playerIdentity(migrate(s).players.find(q => q.id === p.id)!).name, identity.name);
});
test('V0.22.2 : un homonyme fictif ne reçoit pas le nom d’un joueur réel', () => {
    const s = start(), p = s.players.find(p => p.game === '0' && p.identityKind === 'fictional')!;
    const original = playerIdentity(p).name;
    p.name = 'Faker';
    p.nationality = 'KR';
    assert.equal(playerIdentity(p).name, original);
    assert.equal(playerIdentity(p).kind, 'fictional');
    assert.equal(playerIdentity(migrate(s).players.find(q => q.id === p.id)!).name, original);
});
test('V0.22.2 : migration des adversaires historiques sans faux nom civil', () => {
    const s = createCareer({ mode: 'real', club: 'T1', seed: 42 });
    const real = s.players.filter(p => p.id.startsWith('world-') && p.identityKind === 'real');
    assert.ok(real.length > 0);
    const expected = real.map(p => [p.id, playerIdentity(p).name]);
    for (const p of s.players) {
        delete p.identityKind;
        delete p.identityKey;
        delete p.fictionalFullName;
    }
    const n = migrate(s);
    for (const [id, name] of expected) {
        const p = n.players.find(q => q.id === id)!;
        assert.equal(playerIdentity(p).kind, 'real');
        assert.equal(playerIdentity(p).name, name);
    }
});

import { personalityTraits, lockerView, tickLocker, lockerMatchBonus } from './locker-room';
const lockerFixture = () => createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
test('V0.23 : personnalité stable, migration et séparation des divisions', () => {
    let s = lockerFixture(), d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!;
    const t = personalityTraits(p);
    assert.deepEqual(t, personalityTraits({ ...p, name: 'Nouveau pseudo' }));
    assert.ok(Object.values(t).every(n => n >= 0 && n <= 100));
    delete s.locker;
    s = migrate(s);
    assert.equal(s.locker!.members[p.id].teamId, d.id);
    assert.equal(lockerView(s, d).members.length, 5);
    s = apply(s, { type: 'expand', game: '7' });
    assert.equal(lockerView(s, s.divisions[1]).members.length, 0);
    assert.throws(() => apply(s, { type: 'locker-talk', teamId: s.divisions[1].id, id: p.id, topic: 'support' }));
});
test('V0.23 : entretien individuel et délai anti-répétition', () => {
    let s = lockerFixture(), d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!, before = s.locker!.members[p.id].integration;
    const a = { type: 'locker-talk', teamId: d.id, id: p.id, topic: 'support' };
    s = apply(s, a);
    assert.ok(s.locker!.members[p.id].integration > before);
    assert.throws(() => apply(s, a));
    assert.ok(s.season!.inbox.some(m => m.data?.kind === 'locker' && m.data.teamId === d.id));
});
test('V0.23 : réunion collective améliore la relation et conserve le capitaine', () => {
    let s = lockerFixture(), d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!;
    s = apply(s, { type: 'leader', teamId: d.id, id: p.id });
    const r = lockerView(s, d).relations[0];
    s = apply(s, { type: 'locker-meeting', teamId: d.id });
    assert.ok(lockerView(s, d).relations.find(x => x.a === r.a && x.b === r.b)!.score >= r.score);
    assert.equal(s.world!.leaders[d.id], p.id);
    assert.throws(() => apply(s, { type: 'locker-meeting', teamId: d.id }));
});
function lockerMatch(s: ReturnType<typeof lockerFixture>, playerId: string, played: boolean) {
    const d = s.divisions[0], p = s.players.find(p => p.club === 'SELF' && p.id !== playerId)!;
    s.season!.matches.push({
        id: 'locker-test-' + s.day,
        day: s.day,
        league: d.league,
        game: d.game,
        home: d.id,
        away: 'other',
        homeName: d.name,
        awayName: 'Other',
        status: 'played',
        score: [1, 0],
        units: [],
        players: [{ id: p.id, team: d.id, pick: '', stats: {} }, ...(played ? [{ id: playerId, team: d.id, pick: '', stats: {} }] : [])]
    });
}
test('V0.23 : promesse de temps de jeu non tenue et absence de statistiques distinguées', () => {
    let s = lockerFixture(), d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!;
    s = apply(s, { type: 'locker-talk', teamId: d.id, id: p.id, topic: 'minutes' });
    const end = s.locker!.members[p.id].promiseUntil;
    for (let i = 0; i < 4; i++) {
        s.day += 7;
        lockerMatch(s, p.id, false);
        tickLocker(s);
    }
    const m = s.locker!.members[p.id];
    assert.equal(s.day, end);
    assert.equal(m.promiseUntil, 0);
    assert.equal(m.appearances, 0);
    assert.equal(m.games, 4);
    assert.ok(m.playingTime < 40);
    assert.ok(s.news.some(n => n.includes('non respecté')));
    let t = lockerFixture();
    t = apply(t, { type: 'locker-talk', teamId: d.id, id: t.players.find(p => p.club === 'SELF')!.id, topic: 'minutes' });
    for (let i = 0; i < 4; i++) {
        t.day += 7;
        tickLocker(t);
    }
    assert.ok(t.news.some(n => n.includes('non évalué')));
});
test('V0.23 : mécontentement persistant peut provoquer une demande de transfert', () => {
    let s = lockerFixture(), d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!, m = s.locker!.members[p.id];
    m.playingTime = 10;
    m.dissatisfaction = 75;
    p.promise = 'starter';
    for (let i = 0; i < 3; i++) {
        s.day += 7;
        lockerMatch(s, p.id, false);
        tickLocker(s);
    }
    assert.ok(s.world!.requests.some(x => x.playerId === p.id && x.status === 'open' && x.reason === 'Temps de jeu insuffisant'));
    assert.ok(lockerMatchBonus(s, d, [p]) < 0);
});
test('V0.23 : transfert de division réinitialise le suivi sans modifier l’identité', () => {
    let s = lockerFixture(), p = s.players.find(p => p.club === 'SELF')!;
    s.cash = 3000000;
    s = apply(s, { type: 'expand', game: '0', country: 'FR', league: 'lfl-2', name: 'Academy', acquisition: true });
    s.locker!.members[p.id].dissatisfaction = 90;
    s = apply(s, { type: 'assign', id: p.id, divisionId: s.divisions[1].id });
    assert.equal(s.locker!.members[p.id].teamId, s.divisions[1].id);
    assert.equal(s.locker!.members[p.id].dissatisfaction, 20);
    assert.deepEqual(personalityTraits(s.players.find(x => x.id === p.id)!), personalityTraits(p));
});

import { competitionSchedule, competitionTable } from './competition-view';
import { gameModel, weightedSkill } from './game-model';
import { replayFrame } from './replay';
test('V0.24 : calendrier et classement de division, phases finales sans mutation', () => {
    const s = createCareer({ mode: 'real', club: 'T1', seed: 42 }), d = s.divisions[0];
    d.splitWins = 99;
    const snapshot = structuredClone(s);
    assert.equal(competitionTable(s, d)[0].id, d.id);
    assert.equal(competitionTable(s, d).length, d.opponents.length + 1);
    assert.ok(competitionSchedule(s, d).some(x => x.phase.includes('Demi-finales')));
    assert.deepEqual(s, snapshot);
});
test('V0.25 : nouveaux clubs CS2 et identités civiles', () => {
    for (const [club, alias, name] of [['Team Spirit', 'donk', 'Danil Kryshkovets'], ['The MongolZ', '910', 'Usukhbayar Banzragch']]) {
        const s = createCareer({ mode: 'real', club, seed: 42 });
        assert.equal(s.divisions.length, 1);
        const p = s.players.find(p => p.club === 'SELF' && p.name === alias)!;
        assert.ok(p);
        assert.equal(playerIdentity(p).name, name);
        assert.equal(s.players.filter(p => p.club === 'SELF').length, 5);
    }
});
test('V0.26 : toutes les disciplines actives possèdent un profil et des pondérations normalisées', () => {
    for (const g of enabledDisciplines) {
        const m = gameModel(g.id);
        assert.notEqual(m.label, 'Modèle générique');
        assert.ok(Math.abs(m.weights.reduce((a, b) => a + b, 0) - 1) < 1e-8);
    }
    const at = { mechanics: 100, macro: 0, communication: 0, clutch: 0, adaptability: 0 };
    assert.ok(weightedSkill('6', at) > weightedSkill('0', at));
});
test('V0.27 : replay déterministe, bornes, joueurs et événements cohérents', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '6', seed: 42 }), d = s.divisions[0], m = play(s, '6', d.league, d.id, d.opponentIds![0]);
    assert.ok(m.timeline?.length);
    const f = replayFrame(m, 99999, 'FPS');
    assert.equal(f.points.length, m.players.length);
    assert.equal(f.event, m.timeline!.at(-1));
    assert.ok(f.points.every(p => p.x >= 0 && p.x <= 360 && p.y >= 0 && p.y <= 160));
    assert.deepEqual(f, replayFrame(m, 99999, 'FPS'));
    assert.equal(replayFrame({ ...m, timeline: undefined }, 0, 'FPS').event, undefined);
});

import { publicAge, chronologicalAge, validBirthday, applyBiographies } from './biography';
test('V0.27.1 : Faker et anniversaire exact', () => {
    const s = createCareer({ mode: 'real', club: 'T1' });
    const p = s.players.find(p => p.identityKey === 'real-0-faker-')!;
    assert.ok(p);
    assert.equal(publicAge(s, p), 30);
    assert.equal(chronologicalAge('1996-05-07', new Date('2027-05-06')), 30);
    assert.equal(chronologicalAge('1996-05-07', new Date('2027-05-07')), 31);
    assert.equal(validBirthday('2000-02-30'), false);
});
test('V0.27.1 : âge inconnu et hydratation sans modifier les joueurs fictifs', () => {
    const s = start(), p = s.players[0], q = s.players[1];
    p.identityKind = 'real';
    p.identityKey = 'real-test-';
    assert.equal(publicAge(s, p), null);
    const old = publicAge(s, q);
    applyBiographies(s, [
        {
            identityKey: 'real-test-',
            providerId: 1,
            name: 'Test Player',
            birthday: '2000-05-01',
            nationality: 'FR',
            source: 'test',
            verifiedAt: '2026-11-27T00:00:00Z'
        }
    ]);
    assert.equal(publicAge(s, p), 26);
    assert.equal(publicAge(s, q), old);
});

import { agencyThread, squadLevel, tickClubLife } from './club-life';
test('V0.30 — messagerie agence persistante et validation des messages', () => {
    let s = start();
    const d = s.divisions[0], a = s.world!.agents[0];
    s = apply(s, { type: 'agency-chat-send', teamId: d.id, agencyId: a.id, text: 'Je recherche un Mid, budget 3000 €' });
    const t = agencyThread(s, d.id, a.id)!;
    assert.equal(t.messages.length, 2);
    assert.equal(t.role, 'Mid');
    assert.equal(t.maxSalary, 3000);
    assert.equal(agencyThread(migrate(s), d.id, a.id)?.messages.length, 2);
    assert.throws(() => apply(s, { type: 'agency-chat-send', teamId: d.id, agencyId: a.id, text: ' ' }));
});
test('V0.30 — trois groupes, conservation du contrat et exclusion du titulaire', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const d = s.divisions[0], p = s.players.find(p => p.club === 'SELF')!, salary = p.salary, until = p.until;
    for (const level of ['reserve', 'academy', 'first']) {
        s = apply(s, { type: 'squad-move', teamId: d.id, id: p.id, level });
        const q = s.players.find(x => x.id === p.id)!;
        assert.equal(squadLevel(q), level);
        assert.equal(q.salary, salary);
        assert.equal(q.until, until);
        if (level !== 'first') assert.ok(!lineup(s, s.divisions[0], 5).some(x => x.id === q.id));
    }
    assert.throws(() => apply(s, { type: 'squad-move', teamId: d.id, id: p.id, level: 'bad' }));
});
test('V0.30 — rencontre de développement isolée et bornée', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' }), d = s.divisions[0];
    for (const p of s.players.filter(p => p.club === 'SELF')) p.reserveSquad = true;
    s.day = 7;
    const cash = s.cash, wins = d.splitWins;
    tickClubLife(s);
    assert.equal(s.clubLife!.youthMatches.length, 1);
    assert.equal(s.clubLife!.youthMatches[0].level, 'reserve');
    assert.equal(s.cash, cash);
    assert.equal(d.splitWins, wins);
});
test('V0.30 — contre-proposition acheteur, retrait et absence de doublon', () => {
    let s = start();
    const d = s.divisions[0], p = s.players.find(p => p.game === d.game && p.club && p.club !== 'SELF')!;
    s.cash = 10000000;
    s.world!.bids.push({
        id: 'counter-test',
        clubId: 'SELF',
        seller: p.club,
        playerId: p.id,
        teamId: d.id,
        fee: 10,
        salary: 500,
        day: s.day,
        expires: s.day + 7,
        status: 'counter',
        counterFee: 1000
    });
    assert.throws(() => apply(s, { type: 'world-bid', teamId: d.id, id: p.id, fee: 1000, salary: 500 }));
    s = apply(s, { type: 'world-counter', id: 'counter-test', fee: 1000 });
    assert.equal(s.world!.bids.find(b => b.id === 'counter-test')!.status, 'pending');
    s = apply(s, { type: 'world-bid-cancel', id: 'counter-test' });
    assert.equal(s.world!.bids.find(b => b.id === 'counter-test')!.status, 'cancelled');
});

import { dialogue, contractOffer, clauseFor, tickClauses, youthLeague, youthTable, relationScore, recordRelations } from './advanced';
test('V0.31 — discussions persistantes et effet limité sur le moral', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    const p = s.players.find(p => p.club === 'SELF')!;
    p.morale = 50;
    const a = { type: 'person-chat', kind: 'player', id: p.id, text: 'Bravo pour ton travail' };
    s = apply(s, a);
    s = apply(s, a);
    assert.equal(s.players.find(x => x.id === p.id)!.morale, 53);
    assert.equal(dialogue(migrate(s), 'player', p.id)?.messages.length, 4);
    assert.throws(() => apply(s, { ...a, id: 'inconnu' }));
});
test('V0.32 — championnat de développement à six équipes, classement et forfait', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' }), d = s.divisions[0], ps = s.players.filter(p => p.club === 'SELF');
    ps.forEach(p => p.reserveSquad = true);
    for (let r = 1; r <= 5; r++) {
        s.day = r * 7;
        if (r === 2) ps[0].reserveSquad = false;
        tickClubLife(s);
        tickClubLife(s);
    }
    const l = youthLeague(s, d.id, 'reserve')!;
    assert.equal(l.round, 5);
    assert.equal(l.games.length, 15);
    assert.equal(new Set(l.games.map(m => [m.home, m.away].sort().join(':'))).size, 15);
    assert.ok(youthTable(l).every(r => r.played === 5));
    assert.equal(s.clubLife!.youthMatches[1].score[0], 0);
    assert.equal(d.wins, 0);
});
test('V0.33 — contre-offre et clause conditionnelle, confirmation explicite', () => {
    let s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0' });
    s.cash = 10000000;
    const p = s.players.find(p => p.club === 'SELF')!, d = s.divisions[0];
    p.morale = 30;
    const salary = p.salary;
    const old = p.until;
    s = apply(s, {
        type: 'contract-propose',
        id: p.id,
        salary,
        months: 36,
        buyout: 100000,
        signing: 200,
        bonus: 100,
        extension: 3,
        appearances: 1
    });
    const o = contractOffer(s, p.id)!;
    assert.equal(o.status, 'counter');
    assert.equal(s.players.find(x => x.id === p.id)!.until, old);
    s = apply(s, { type: 'contract-confirm', id: o.id });
    const q = s.players.find(x => x.id === p.id)!;
    assert.equal(q.salary, o.terms.salary);
    assert.equal(s.cash, 9999800);
    const c = clauseFor(s, p.id)!;
    assert.equal(c.extension, 3);
    s.season!.matches.push({
        id: 'clause-test',
        day: s.day + 1,
        game: d.game,
        league: d.league,
        home: d.id,
        away: 'other',
        homeName: d.name,
        awayName: 'Other',
        status: 'played',
        score: [1, 0],
        units: [],
        players: [{ id: p.id, team: d.id, pick: '', stats: {} }]
    });
    s.day = q.until;
    tickClauses(s);
    assert.equal(q.until, s.day + 90);
    assert.equal(clauseFor(s, p.id), undefined);
});
test('V0.34 — relation interclub mise à jour une seule fois', () => {
    const s = start(), d = s.divisions[0], c = s.world!.clubs[0];
    s.world!.bids.push({
        id: 'relation-test',
        clubId: 'SELF',
        seller: c.id,
        playerId: s.players[0].id,
        teamId: d.id,
        fee: 10,
        salary: 500,
        day: s.day,
        expires: s.day + 7,
        status: 'signed'
    });
    recordRelations(s);
    recordRelations(s);
    assert.equal(relationScore(s, c.id), 56);
});
test('V0.35 — événements attribués, économie et statistiques cohérentes', () => {
    const s = createCareer({ mode: 'existing', club: 'NOVA Esports', game: '6', seed: 42 }), d = s.divisions[0], m = play(s, '6', d.league, d.id, d.opponentIds![0]);
    assert.ok(m.timeline?.length);
    for (const e of m.timeline!) {
        assert.ok(e.phase && e.kind === 'round');
        assert.ok(e.economy?.every(x => x >= 0 && x <= 6));
        assert.ok(m.players.some(p => p.id === e.actorId && p.team === e.team));
    }
    assert.equal(m.players.reduce((n, p) => n + (p.stats['Rounds attribués'] ?? 0), 0), m.timeline!.length);
});
test('V0.31 — dialogue staff persistant sans effet salarial', () => {
    let s = start();
    s.staff.push({ id: 'test-staff', name: 'Test', role: 'Scout', salary: 1000, until: 100 });
    s = apply(s, { type: 'person-chat', kind: 'staff', id: 'test-staff', text: 'Quel rapport de préparation ?' });
    assert.equal(dialogue(s, 'staff', 'test-staff')?.messages.length, 2);
    assert.equal(s.staff.find(p => p.id === 'test-staff')?.salary, 1000);
});
test('V0.35 — lobby multiéquipes avec phases et marqueurs uniques', () => {
    const s = createCareer({ mode: 'real', club: 'T1' }), d = s.divisions.find(d => d.game === '17')!, m = ownRound(s, d);
    assert.equal(m.timeline?.filter(e => e.kind === 'lobby-phase').length, 3);
    const f = replayFrame(m, 0, 'BR');
    assert.equal(new Set(f.points.map(p => p.id)).size, f.points.length);
    assert.equal(f.points.length, d.opponents.length + 1);
});
