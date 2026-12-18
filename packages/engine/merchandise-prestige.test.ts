import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, createCareer, migrate } from './engine';
import { brandCatalog } from './commercial-data';
import { merchandiseQuote } from './merchandising';
import { sponsorBudget, sponsorRequiredFans, tickTreasury } from './treasury';

const start = () => createCareer({ name: 'Test V2.1.2', country: 'FR', game: '0', cash: 100000, seed: 42 });
const brand = (name: string) => brandCatalog.find(b => b.name === name)!;
function sign(s: ReturnType<typeof start>, name: string, extra: object = {}) {
    s = apply(s, { type: 'commercial-request', brandId: brand(name).id, amount: 100, months: 3, ...extra });
    const offer = s.treasury!.sponsors.at(-1)!;
    s.day = offer.ready;
    tickTreasury(s);
    return apply(s, { type: 'commercial-confirm', id: offer.id });
}

test('Catalogue : seuils exacts Logitech G / HyperX et niveaux de prestige diversifiés', () => {
    assert.equal(brand('Logitech G').minFans, 1500000);
    assert.equal(brand('HyperX').minFans, 100000);
    assert.equal(sponsorRequiredFans(brand('Logitech G'), 'naming'), 3000000);
    assert.equal(sponsorRequiredFans(brand('HyperX'), 'facility'), 150000);
    assert.ok(new Set(brandCatalog.map(b => b.minFans)).size >= 9);
    assert.ok(brandCatalog.every(b => Number.isSafeInteger(b.minFans) && b.minFans >= 0 && b.base > 0));
});
test('Le seuil est contrôlé à la demande, à la réponse et à la signature', () => {
    let s = start();
    const request = (name: string) => ({ type: 'commercial-request', brandId: brand(name).id, quote: true, months: 12 });
    s.fans = 99999;
    assert.throws(() => apply(s, request('HyperX')), /Audience insuffisante/);
    s.fans = 100000;
    assert.throws(() => apply(s, request('Logitech G')), /Audience insuffisante/);
    s = apply(s, request('HyperX'));
    const x = s.treasury!.sponsors.at(-1)!;
    s.day = x.ready;
    tickTreasury(s);
    assert.equal(x.status, 'offered');
    s.fans = 99999;
    assert.throws(() => apply(s, { type: 'commercial-confirm', id: x.id }), /Audience insuffisante/);
    s.fans = 1500000;
    s = apply(s, request('Logitech G'));
    const y = s.treasury!.sponsors.at(-1)!;
    s.day = y.ready;
    s.fans = 1499999;
    tickTreasury(s);
    assert.equal(y.status, 'refused');
});
test('Budgets commerciaux : prestige, audience, niveau et exclusivité influencent le plafond', () => {
    const s = start(); s.fans = 1500000;
    const terms = { kind: 'standard', tier: 'secondary', market: 'GLOBAL', scope: 'club' } as const;
    const high = sponsorBudget(s, brand('Logitech G'), terms);
    const low = sponsorBudget(s, brand('HyperX'), terms);
    assert.ok(high > low);
    assert.ok(sponsorBudget(s, brand('Logitech G'), { ...terms, tier: 'main', exclusive: true }) > high);
    s.fans *= 2;
    assert.ok(sponsorBudget(s, brand('Logitech G'), terms) > high);
});
test('Merch : prix selon volume, équipementier signé, portée et expiration', () => {
    let s = start(); s.fans = 2000000;
    const base = merchandiseQuote(s, 'jersey', 100);
    assert.ok(merchandiseQuote(s, 'jersey', 1000).unitCost < base.unitCost);
    s = sign(s, 'HyperX'); // A hardware partner is not a textile manufacturer.
    assert.equal(merchandiseQuote(s, 'jersey', 100).unitCost, base.unitCost);
    const d = s.divisions[0];
    s = sign(s, 'Adidas', { scope: d.id, tier: 'supplier' });
    const partner = merchandiseQuote(s, 'jersey', 100, d.id);
    assert.equal(partner.supplier, 'Adidas');
    assert.ok(partner.unitCost < base.unitCost);
    assert.ok(partner.recommendedPrice > base.recommendedPrice);
    assert.equal(merchandiseQuote(s, 'jersey', 100).supplier, 'Fabricant indépendant');
    s.day = s.treasury!.sponsors.at(-1)!.end;
    assert.equal(merchandiseQuote(s, 'jersey', 100, d.id).supplier, 'Fabricant indépendant');
});
test('Merch : le serveur ignore le coût transmis et sauvegarde le coût réel de chaque lot', () => {
    let s = start(); s.fans = 1000;
    s = sign(s, 'Northline', { tier: 'supplier' });
    const quote = merchandiseQuote(s, 'hoodie', 100);
    const cash = s.cash;
    s = apply(s, { type: 'product', productId: 'hoodie', qty: 100, price: 69, cost: 0 });
    assert.equal(s.cash, cash - quote.total);
    assert.equal(s.products.at(-1)!.unitCost, quote.unitCost);
    assert.equal(s.products.at(-1)!.supplier, 'Northline');
    assert.throws(() => apply(s, { type: 'product', productId: 'invalid', qty: 10, price: 50 }));
    assert.throws(() => apply(s, { type: 'product', productId: 'jersey', qty: 100000, price: 50, cost: 0 }));
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(s.products.at(-1)!.unitCost, quote.unitCost);
    assert.equal(s.treasury!.sponsors[0].status, 'active');
});
