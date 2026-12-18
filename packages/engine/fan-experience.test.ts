import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, createCareer, migrate } from './engine';
import { fanPolicy, playerAudience, eventQuote, tickFanExperience, ambassadorRequirement } from './fan-experience';
import { brandCatalog } from './commercial-data';
import { syncAudience, audienceFor } from './marketing';
import { tickTreasury } from './treasury';
const start = () => createCareer({ name: 'Supporters', country: 'FR', game: '0', cash: 100000, seed: 42 });
function hire(s: ReturnType<typeof start>) {
    const p = s.players.find(p => p.game === '0' && !p.club)!;
    p.club = 'SELF'; p.divisionId = s.divisions[0].id; p.until = s.day + 365; p.age = 24; p.nationality = 'FR'; p.rating = 90;
    p.publicAudience = { followers: 200000, image: 80, personalIncome: 0, updated: s.day };
    return p;
}
function advanceTo(s: ReturnType<typeof start>, day: number) { while (s.day < day) { s.day++; tickFanExperience(s); } }
const brand = (name: string) => brandCatalog.find(b => b.name === name)!;
function sponsor(s: ReturnType<typeof start>, name: string) {
    s.fans = 100000; syncAudience(s);
    s = apply(s, { type: 'commercial-request', brandId: brand(name).id, quote: true, months: 6, exclusive: true });
    const x = s.treasury!.sponsors.at(-1)!; s.day = x.ready; tickTreasury(s);
    return apply(s, { type: 'commercial-confirm', id: x.id });
}
test('V2.1.8: popularité persistante, recrutement et croissance dans le pays du joueur sans double crédit', () => {
    let s = start(); const p = hire(s); p.nationality = 'KR';
    const before = audienceFor(s, 'KR', '0');
    s.day++; tickFanExperience(s);
    assert.equal(audienceFor(s,'KR','0')-before, fanPolicy.recruitmentReachCap);
    const cash = s.fans; tickFanExperience(s); assert.equal(s.fans,cash);
    s = migrate(JSON.parse(JSON.stringify(s)));
    const restored = s.players.find(x => x.id === p.id)!;
    assert.equal(playerAudience(s,restored).followers,200000);
    advanceTo(s,s.day+7);
    assert.ok(playerAudience(s,restored).followers>200000);
    assert.ok(audienceFor(s,'KR','0')>before);
    const known = s.treasury!.fanExperience!.knownPlayers.length;
    restored.club=''; tickFanExperience(s); restored.club='SELF'; tickFanExperience(s);
    assert.equal(s.treasury!.fanExperience!.knownPlayers.length,known);
});
test('V2.1.9: offre ambassadeur, partage, aucun double paiement et départ du joueur', () => {
    let s = sponsor(start(),'Northline'); const p = hire(s), x = s.treasury!.sponsors[0];
    s = apply(s,{type:'fan-ambassador-request',playerId:p.id,kind:'club',sponsorId:x.id,months:3});
    const deal=s.treasury!.fanExperience!.ambassadors[0];
    assert.throws(()=>apply(s,{type:'fan-ambassador-confirm',id:deal.id}));
    advanceTo(s,deal.ready);
    s=apply(s,{type:'fan-ambassador-confirm',id:deal.id});
    const a=s.treasury!.fanExperience!.ambassadors[0], cash=s.cash;
    advanceTo(s,a.nextDue);
    assert.equal(s.cash-cash, Math.round(a.monthly*.2));
    assert.equal(a.paidClub+a.paidPlayer,a.monthly);
    assert.equal(s.players.find(x=>x.id===p.id)!.publicAudience!.personalIncome,a.paidPlayer);
    const after=s.cash; tickFanExperience(s); assert.equal(s.cash,after);
    s.players.find(x=>x.id===p.id)!.club=''; s.day++; tickFanExperience(s); assert.equal(a.status,'expired');
});
test('V2.1.9: sponsors personnels, seuil, exclusivité et revenu réservé au joueur', () => {
    let s = sponsor(start(),'Northline'); const p=hire(s);
    assert.throws(()=>apply(s,{type:'fan-ambassador-request',playerId:p.id,kind:'personal',brandId:brand('Logitech G').id,months:3}),/Audience/);
    assert.equal(ambassadorRequirement(brand('Logitech G')),450000);
    assert.throws(()=>apply(s,{type:'fan-ambassador-request',playerId:p.id,kind:'personal',brandId:brand('Kappa').id,months:3}),/Exclusivité/);
    s=apply(s,{type:'fan-ambassador-request',playerId:p.id,kind:'personal',brandId:brand('HyperX').id,months:3});
    let a=s.treasury!.fanExperience!.ambassadors[0]; advanceTo(s,a.ready);
    s=apply(s,{type:'fan-ambassador-confirm',id:a.id}); a=s.treasury!.fanExperience!.ambassadors[0];
    const cash=s.cash; advanceTo(s,a.nextDue); assert.equal(s.cash,cash); assert.equal(a.paidClub,0); assert.equal(a.paidPlayer,a.monthly);
});
test('V2.2.0: billetterie, coût serveur, limite de capacité et versement unique', () => {
    let s=start(); s.fans=10000; syncAudience(s); const d=s.divisions[0];
    const q=eventQuote(s,'watchparty',d.id,100,10), cash=s.cash;
    assert.ok(eventQuote(s,'watchparty',d.id,500,40).expected < eventQuote(s,'watchparty',d.id,500,5).expected);
    const action={type:'fan-event-plan',kind:'watchparty',divisionId:d.id,capacity:100,price:10,days:3,cost:0};
    s=apply(s,action); assert.equal(s.cash,cash-q.cost);
    assert.throws(()=>apply(s,action),/14 jours/);
    const e=s.treasury!.fanExperience!.events[0]; advanceTo(s,e.day);
    assert.equal(e.status,'completed'); assert.ok(e.attendance<=100); assert.equal(e.revenue,e.attendance*10);
    assert.equal(s.cash,cash-q.cost+e.revenue); const after=s.cash; tickFanExperience(s); assert.equal(s.cash,after);
    assert.throws(()=>apply(s,{...action,capacity:5001}));
});
test('V2.2.0: annulation sans remboursement et adhésions sans paiement répété', () => {
    let s=start(); s.fans=50000; syncAudience(s);
    s=apply(s,{type:'fan-event-plan',kind:'meetup',divisionId:s.divisions[0].id,capacity:100,price:5,days:3});
    const cash=s.cash; s=apply(s,{type:'fan-event-cancel',id:s.treasury!.fanExperience!.events[0].id});
    assert.equal(s.cash,cash); advanceTo(s,s.day+3); assert.equal(s.cash,cash);
    s=apply(s,{type:'fan-membership',enabled:true,price:5}); const m=s.treasury!.fanExperience!.membership;
    advanceTo(s,m.nextDue); assert.ok(m.members>0); assert.equal(m.revenue,m.members*5);
    const after=s.cash; tickFanExperience(s); assert.equal(s.cash,after);
    s=apply(s,{type:'fan-membership',enabled:false,price:5}); advanceTo(s,s.day+30); assert.equal(s.cash,after);
});
test('V2.2.0: intégration au calendrier et migration d’une sauvegarde sans nouveaux champs', () => {
    let s=start(); delete s.treasury!.fanExperience; const count=s.players.length;
    s=migrate(JSON.parse(JSON.stringify(s))); assert.equal(s.players.length,count);
    const p=hire(s), before=s.fans;
    s=apply(s,{type:'advance',days:1}); assert.ok(s.fans>=before+5000);
    assert.ok(s.treasury!.fanExperience!.knownPlayers.includes(p.id));
    assert.throws(()=>apply(s,{type:'fan-membership',enabled:true,price:16}));
});
