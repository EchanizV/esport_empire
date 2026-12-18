import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, migrate } from './engine';
import { brandCatalog } from './commercial-data';
import { sponsorConflictReasons, tickTreasury, type Sponsor } from './treasury';
const start = () => {
    const s = createCareer({ name: 'Test', mode: 'new', game: '0', cash: 100000, seed: 42 });
    s.fans = 100000;
    return s;
};
const id = (name: string) => brandCatalog.find(b => b.name === name)!.id;
const basic = id('Basic-Fit');
function active(s: ReturnType<typeof start>, brandId: string, extra: Partial<Sponsor> = {}) {
    const x: Sponsor = {
        id: 'fixture-' + s.treasury!.sponsors.length,
        brandId,
        kind: 'standard',
        scope: 'club',
        tier: 'secondary',
        status: 'active',
        requested: 100,
        monthly: 100,
        months: 3,
        target: 0,
        ready: s.day,
        expires: s.day,
        start: s.day,
        end: s.day + 90,
        nextDue: s.day + 30,
        paid: 0,
        reason: 'Test',
        ...extra
    };
    s.treasury!.sponsors.push(x);
    return x;
}
const request = (extra: object = {}) => ({ type: 'commercial-request', brandId: basic, amount: 100, months: 3, ...extra });
test('Basic-Fit peut être signé avec un sponsor principal exclusif d’un autre secteur', () => {
    let s = start();
    active(s, id('Orange'), { tier: 'main', exclusive: true, jerseySlot: 'chest' });
    s = apply(s, request({ exclusive: true }));
    const offer = s.treasury!.sponsors.at(-1)!;
    s.day = offer.ready;
    tickTreasury(s);
    s = apply(s, { type: 'commercial-confirm', id: offer.id });
    assert.equal(s.treasury!.sponsors.at(-1)!.status, 'active');
    assert.equal(s.treasury!.sponsors[0].status, 'active');
});
test('sponsor principal et maillot donnent des motifs distincts, pas une exclusivité sectorielle', () => {
    const s = start();
    active(s, id('Orange'), { tier: 'main', exclusive: true, jerseySlot: 'chest' });
    assert.throws(() => apply(s, request({ tier: 'main' })), /Sponsor principal déjà signé.*Orange/);
    assert.throws(() => apply(s, request({ jerseySlot: 'chest' })), /Emplacement maillot déjà réservé.*Orange/);
    assert.doesNotMatch(sponsorConflictReasons(s, { brandId: basic, tier: 'main', jerseySlot: 'chest' }).join(' '), /Exclusivité sectorielle/);
});
test('exclusivité réelle : même secteur, dans les deux sens, et contrat non exclusif compatible', () => {
    const s = start();
    const x = active(s, id('Fitness Park'), { exclusive: true });
    assert.throws(() => apply(s, request()), /Exclusivité sectorielle.*Fitness Park/);
    x.exclusive = false;
    assert.throws(() => apply(s, request({ exclusive: true })), /exclusivité demandée.*Fitness Park/);
    assert.equal(sponsorConflictReasons(s, { brandId: basic }).length, 0);
});
test('contrats expirés, annulés ou propositions ouvertes ne réservent pas le secteur', () => {
    let s = start();
    active(s, id('Fitness Park'), { exclusive: true, end: s.day });
    active(s, id('Garmin'), { exclusive: true, status: 'cancelled' });
    active(s, id('Gymshark'), { exclusive: true, status: 'offered', origin: 'tender' });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(sponsorConflictReasons(s, { brandId: basic, exclusive: true }).length, 0);
    assert.doesNotThrow(() => apply(s, request({ exclusive: true })));
});
test('une offre peut devenir incompatible avant la signature et doit expliquer le motif', () => {
    let s = start();
    s = apply(s, request({ jerseySlot: 'chest' }));
    const offer = s.treasury!.sponsors.at(-1)!;
    s.day = offer.ready;
    tickTreasury(s);
    active(s, id('Orange'), { jerseySlot: 'chest' });
    assert.throws(() => apply(s, { type: 'commercial-confirm', id: offer.id }), /Emplacement maillot déjà réservé.*Orange/);
});
test('deux marques inconnues ne constituent pas un secteur commun', () => {
    const s = start();
    active(s, 'missing-a', { exclusive: true });
    assert.deepEqual(sponsorConflictReasons(s, { brandId: 'missing-b', exclusive: true }), []);
});
