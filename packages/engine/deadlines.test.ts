import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply } from './engine';
import { deadlines, advanceReport } from './deadlines';
const start = () => createCareer({ mode: 'existing', club: 'NOVA Esports', game: '0', seed: 42 });
test('Dernier jour utile et avance volontaire', () => {
    const s = start();
    const p = s.players.find(x => x.club === 'SELF')!;
    p.until = s.day + 2;
    const next = apply(s, {type:'advance', days:7, stopOnDecision:true});
    assert.equal(next.day, s.day + 1);
    assert.ok(deadlines(next, 0).some(x => x.id === p.id));
    assert.equal(apply(next, {type:'advance', days:7, stopOnDecision:true}).day, next.day);
    assert.equal(apply(next, {type:'advance', days:1}).day, next.day + 1);
});
test('Les offres échues ou en attente sont exclues, les dates sont inclusives', () => {
    const s = start();
    s.treasury = { sponsors: [
        {status:'offered',brandId:'a',expires:s.day+3},
        {status:'pending',brandId:'b',expires:s.day},
        {status:'counter',brandId:'c',expires:s.day},
        {status:'offered',brandId:'d',expires:s.day-1}
    ] } as any;
    assert.deepEqual(deadlines(s,3).filter(x=>x.target==='sponsors').map(x=>x.id), ['c','a']);
});
test('Bilan calculé depuis les deux états', () => {
    const s = start();
    assert.deepEqual(advanceReport(s,{...s,day:s.day+2,cash:s.cash-75,fans:s.fans+12}),
        {days:2,cash:-75,fans:12,messages:0});
});
