import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedLocalRequest, safeObject, validActionEnvelope } from '../../apps/api/src/local-security';
import { createCareer, apply, migrate } from './engine';
test('API locale : hôte, origine et requêtes tierces', () => {
    assert.equal(allowedLocalRequest('localhost:3000', 'http://localhost:3000', 'same-origin'), true);
    assert.equal(allowedLocalRequest('127.0.0.1:3000', undefined, undefined), true);
    assert.equal(allowedLocalRequest('localhost:4200', 'http://localhost:4200', 'same-origin'), true);
    for (const host of ['evil.test', 'localhost.evil.test', '127.0.0.1.evil.test', undefined]) assert.equal(allowedLocalRequest(host, undefined, undefined), false);
    assert.equal(allowedLocalRequest('localhost:3000', 'https://evil.test', 'cross-site'), false);
    assert.equal(allowedLocalRequest('localhost:3000', 'null', undefined), false);
    assert.equal(allowedLocalRequest('localhost:3000', 'http://localhost:4200', undefined), false);
});
test('API locale : JSON malformé, pollution de prototype et version', () => {
    for (const value of [
        null,
        [],
        1,
        JSON.parse('{"__proto__":{"x":1}}'),
        JSON.parse('{"a":{"constructor":{"prototype":{"x":1}}}}'),
        { a: Infinity }
    ]) assert.equal(safeObject(value), false);
    assert.equal(validActionEnvelope({ version: 0, action: { type: 'advance', days: 1 } }), true);
    for (const b of [
        { version: -1, action: { type: 'advance' } },
        { version: 1.2, action: { type: 'advance' } },
        { version: 0, action: null },
        { version: 0, action: { type: 0 } }
    ]) assert.equal(validActionEnvelope(b), false);
});
test('actions invalides : état original inchangé', () => {
    const s = createCareer({ name: 'Audit', game: '0', cash: 100000, seed: 77 });
    const snapshot = JSON.stringify(s);
    for (const a of [
        { type: 'advance', days: 0 },
        { type: 'advance', days: 31 },
        { type: 'advance', days: 1.1 },
        { type: 'product', name: 'X', qty: -1, cost: 5, price: 8 },
        { type: 'inconnue' }
    ]) assert.throws(() => apply(s, a));
    assert.equal(JSON.stringify(s), snapshot);
    const restored = migrate(JSON.parse(snapshot));
    assert.equal(restored.cash, s.cash);
    assert.equal(restored.players.length, s.players.length);
});
