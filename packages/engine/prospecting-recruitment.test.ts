import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, createCareer, migrate } from './engine';
import { brandCatalog, brandAvailableInMarket, brandMatchesSearch } from './commercial-data';
import { tickTreasury } from './treasury';
import { campaignPoolOpen, tickRecruitment } from './recruitment';
import { capture } from './season';
import { recruitmentWorkspace } from '../../apps/web/src/ui/recruitment-workspace';

const start = () => createCareer({ name: 'Test V2.1.1', country: 'FR', game: '0', cash: 100000, seed: 42 });
const brand = (name: string) => brandCatalog.find(b => b.name === name)!;
const campaignInput = { type: 'campaign-open', role: 'Tous', minAge: 16, maxAge: 30, localOnly: false, minScore: 0, days: 3, capacity: 10 };
const request = (name: string, extra: object = {}) => ({ type: 'commercial-request', brandId: brand(name).id, quote: true, months: 12, exclusive: true, ...extra });

test('Catalogue : Samsung Motors est un alias coréen, Basic-Fit est européen, les marques globales sont disponibles', () => {
    const samsung = brandCatalog.find(b => brandMatchesSearch(b, 'Samsung Motors'))!;
    assert.equal(samsung.name, 'Renault Korea');
    assert.equal(samsung.category, 'Automobile & mobilité');
    assert.equal(brandAvailableInMarket(samsung, 'KR'), true);
    assert.equal(brandAvailableInMarket(samsung, 'EUW'), false);
    assert.equal(brandAvailableInMarket(brand('Basic-Fit'), 'KR'), false);
    assert.equal(brandAvailableInMarket(brand('Basic-Fit'), 'EUW'), true);
    assert.equal(brandAvailableInMarket(brand('Optimum Nutrition'), 'KR'), true);
    assert.equal(brandAvailableInMarket(brand('Orange'), 'MENA'), true);
    assert.equal(new Set(brandCatalog.map(b => b.id)).size, brandCatalog.length);
});

test('Le moteur valide le marché choisi, y compris les marchés secondaires autorisés', () => {
    let s = start();
    s.fans = 350000;
    assert.throws(() => apply(s, request('Renault Korea', { market: 'EUW' })), /Marché commercial invalide/);
    assert.throws(() => apply(s, request('Basic-Fit', { market: 'KR' })), /Marché commercial invalide/);
    s = apply(s, request('Renault Korea', { market: 'KR' }));
    s = apply(s, request('Orange', { market: 'MENA' }));
    assert.equal(s.treasury!.sponsors.at(-1)!.market, 'MENA');
});

test('Deux offres exclusives concurrentes le même jour ; la signature bloque uniquement le concurrent incompatible', () => {
    let s = start();
    s.fans = 100000;
    s = apply(s, request('Basic-Fit', { market: 'EUW', tier: 'main', jerseySlot: 'chest' }));
    s = apply(s, request('Optimum Nutrition', { market: 'EUW', tier: 'main', jerseySlot: 'chest' }));
    assert.throws(() => apply(s, request('Basic-Fit', { market: 'EUW' })), /déjà en cours avec cette marque/);
    s = migrate(JSON.parse(JSON.stringify(s)));
    const [a, b] = s.treasury!.sponsors.filter(x => x.origin === 'direct');
    assert.equal(a.ready, b.ready);
    s.day = a.ready;
    tickTreasury(s);
    assert.equal(a.status, 'offered');
    assert.equal(b.status, 'offered');
    assert.notEqual(a.monthly, b.monthly);
    const [best, other] = [a, b].sort((a, b) => b.monthly - a.monthly);
    s = apply(s, { type: 'commercial-confirm', id: best.id });
    assert.equal(s.treasury!.sponsors.find(x => x.id === best.id)?.status, 'active');
    assert.throws(() => apply(s, { type: 'commercial-confirm', id: other.id }), /Exclusivité sectorielle/);
    s = apply(s, { type: 'commercial-cancel', id: other.id });
    assert.equal(s.treasury!.sponsors.find(x => x.id === other.id)?.status, 'cancelled');
});

test('Les offres simultanées non exclusives du même secteur restent signables', () => {
    let s = start();
    s.fans = 100000;
    for (const name of ['Basic-Fit', 'Optimum Nutrition']) s = apply(s, request(name, { market: 'EUW', exclusive: false }));
    s.day = s.treasury!.sponsors[0].ready;
    tickTreasury(s);
    for (const x of s.treasury!.sponsors.filter(x => x.origin === 'direct')) s = apply(s, { type: 'commercial-confirm', id: x.id });
    assert.equal(s.treasury!.sponsors.filter(x => x.status === 'active').length, 2);
});

test('Suspendre les candidatures empêche les arrivées et les mails ; réouverture et migration persistantes', () => {
    let s = start();
    const d = s.divisions[0];
    const p = s.players.find(p => p.game === d.game && !p.club)!;
    s.recruitment!.inbound = [{ teamId: d.id, playerId: p.id, day: s.day, status: 'new' }];
    s = apply(s, { type: 'inbound-settings', enabled: false });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(s.recruitment!.inboundEnabled, false);
    s.day = 7;
    tickRecruitment(s, () => .5);
    capture(s);
    assert.equal(s.recruitment!.inbound!.length, 1);
    assert.equal(s.season!.inbox.filter(m => m.text.startsWith('Candidature spontanée')).length, 0);
    s = apply(s, { type: 'inbound-settings', enabled: true });
    s.day = 14;
    tickRecruitment(s, () => .5);
    capture(s);
    assert.ok(s.recruitment!.inbound!.length > 1);
    assert.ok(s.season!.inbox.some(m => m.text.startsWith('Candidature spontanée')));
});

test('La clôture manuelle retire le vivier et la sélection non envoyée, préserve les invitations et les candidatures indépendantes', () => {
    let s = start();
    const d = s.divisions[0];
    const [p, q, z] = s.players.filter(p => p.game === d.game && !p.club);
    s = apply(s, { ...campaignInput, teamId: d.id });
    const c = s.recruitment!.campaigns[0];
    c.applications = [p, q, z].map(x => ({ playerId: x.id, day: s.day, status: 'shortlisted', motivation: '' }));
    s.recruitment!.groupSelection![d.id] = [p.id, q.id];
    s.recruitment!.inbound = [{ teamId: d.id, playerId: q.id, day: s.day, status: 'new' }];
    s.recruitment!.planning!.invitations.push({ id: 'existing', teamId: d.id, playerId: z.id, sent: s.day, date: s.day + 3, days: 2, focus: 'balanced', permission: false, status: 'accepted', reply: '' });
    assert.equal(recruitmentWorkspace(s, d.id).waiting.length, 2);
    s = apply(s, { type: 'campaign-close', teamId: d.id, campaignId: c.id });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(s.recruitment!.groupSelection![d.id], [q.id]);
    assert.equal(s.recruitment!.planning!.invitations[0].status, 'accepted');
    assert.equal(s.recruitment!.campaigns[0].applications.length, 3);
    assert.deepEqual(recruitmentWorkspace(s, d.id).waiting.map(x => x.player.id), [q.id]);
    assert.equal(recruitmentWorkspace(s, d.id).newApplications, 0);
});

test('La collecte terminée automatiquement garde son vivier jusqu’à la clôture explicite', () => {
    let s = start();
    const d = s.divisions[0];
    s = apply(s, { ...campaignInput, teamId: d.id });
    const c = s.recruitment!.campaigns[0];
    const p = s.players.find(p => p.game === d.game && !p.club)!;
    c.applications = [{ playerId: p.id, day: s.day, status: 'new', motivation: '' }];
    s.day = c.end;
    tickRecruitment(s, () => .5);
    assert.equal(c.closed, true);
    assert.equal(campaignPoolOpen(c), true);
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.ok(recruitmentWorkspace(s, d.id).waiting.some(x => x.player.id === p.id));
    s = apply(s, { type: 'campaign-close', teamId: d.id, campaignId: c.id });
    assert.equal(recruitmentWorkspace(s, d.id).waiting.length, 0);
});

test('Une ancienne détection clôturée est nettoyée au chargement sans supprimer le rapport', () => {
    let s = start();
    const d = s.divisions[0];
    const [p, q] = s.players.filter(p => p.game === d.game && !p.club);
    s = apply(s, { ...campaignInput, teamId: d.id });
    const c = s.recruitment!.campaigns[0];
    c.closed = true;
    c.applications = [p, q].map(x => ({ playerId: x.id, day: s.day, status: 'new', motivation: '' }));
    s.recruitment!.groupSelection![d.id] = [p.id];
    s.recruitment!.trials.push({ id: 'old-report', teamId: d.id, playerId: q.id, start: s.day, days: 2, focus: 'balanced', status: 'complete', coach: 'Coach', sessions: [], report: { score: 70, fit: 65, recommendation: 'Favorable', coachNote: 'Bon', peers: 'Bon' } });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(recruitmentWorkspace(s, d.id).waiting.length, 0);
    assert.equal(recruitmentWorkspace(s, d.id).interviewed.length, 1);
    assert.equal(s.recruitment!.inboundEnabled, true);
});
