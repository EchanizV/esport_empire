import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearancePalette, clubAccent, ledgerBuckets, readAppearance } from './theme';
test('UI : couleurs de club validées et lisibles', () => {
    assert.equal(clubAccent('url(evil)'), '#31d9ff');
    assert.equal(clubAccent('#000000'), '#858585');
    assert.equal(clubAccent('#ffffff'), '#ffffff');
    const t = { accent: '#fff', glow: '#000', panel: '#123', name: 'LoL' };
    assert.equal(appearancePalette(t, 'discipline'), t);
    assert.equal(appearancePalette(t, 'club', '#123456').name, 'LoL');
    assert.equal(appearancePalette(t, 'club', 'invalid').accent, '#31d9ff');
    assert.equal(readAppearance('invalid'), 'empire');
});
test('UI : graphique financier utilise uniquement les transactions des 30 derniers jours', () => {
    const r = ledgerBuckets([
        { day: 1, amount: 900 },
        { day: 11, amount: 10 },
        { day: 15, amount: -3 },
        { day: 40, amount: 9 },
        { day: 41, amount: 400 },
        { day: 40, amount: NaN }
    ], 40);
    assert.equal(r.length, 6);
    assert.deepEqual(r[0], { from: 11, to: 15, income: 10, expense: 3 });
    assert.equal(r[5].income, 9);
    assert.equal(r.reduce((n, x) => n + x.income, 0), 19);
    assert.equal(ledgerBuckets([], 1).length, 6);
});
