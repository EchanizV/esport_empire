import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, migrate } from './engine';
import { communityManager, socialAutomationActive, dailySocialPlatforms, socialSettings } from './community';
import { staffMarket } from './staff';
const setup = () => createCareer({ name: 'Community Test', mode: 'new', game: '0', cash: 25000, seed: 42 });
function hire() {
    let s = setup();
    const c = staffMarket(s, 'Community Manager', '')[0];
    assert.ok(c);
    assert.equal(staffMarket(s, 'Community Manager', s.divisions[0].id).length, 0);
    s = apply(s, { type: 'staff-hire', role: c.role, id: c.id, teamId: '', salary: c.salary, months: 6 });
    return s;
}
test('Community Manager au siège : publie chaque jour, même sur plusieurs jours avancés', () => {
    let s = hire();
    assert.ok(socialAutomationActive(s));
    s = apply(s, { type: 'social-post-all', teamId: s.divisions[0].id });
    s = apply(s, { type: 'advance', days: 3 });
    assert.equal(dailySocialPlatforms(s).length, 0);
    assert.ok(Object.values(s.community!.channels).every(c => c.posts === 4));
    assert.throws(() => apply(s, { type: 'social-post-all', teamId: s.divisions[0].id }), /déjà publié/);
});
test('pause, reprise et sauvegarde des réglages', () => {
    let s = hire();
    s = apply(s, { type: 'social-automation', enabled: false, strategy: 'growth' });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(socialSettings(s).strategy, 'growth');
    s = apply(s, { type: 'advance', days: 2 });
    assert.equal(dailySocialPlatforms(s).length, 10);
    s = apply(s, { type: 'social-automation', enabled: true, strategy: 'growth' });
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(dailySocialPlatforms(s).length, 0);
});
test('aucun manager ou contrat expiré : aucune publication automatique', () => {
    let s = setup();
    assert.throws(() => apply(s, { type: 'social-automation', enabled: true, strategy: 'regular' }), /Community Manager/);
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(dailySocialPlatforms(s).length, 10);
    s = hire();
    communityManager(s)!.until = s.day + 1;
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(dailySocialPlatforms(s).length, 10);
    assert.equal(communityManager(s), undefined);
});
test('la compétence et la stratégie améliorent la portée sans créer de revenu direct', () => {
    let a = hire(), b = hire();
    communityManager(a)!.skill = 45;
    communityManager(b)!.skill = 90;
    b = apply(b, { type: 'social-automation', enabled: true, strategy: 'growth' });
    a = apply(a, { type: 'advance', days: 1 });
    b = apply(b, { type: 'advance', days: 1 });
    const views = (s: typeof a) => Object.values(s.community!.channels).reduce((n, c) => n + c.views, 0);
    assert.ok(views(b) > views(a));
    assert.equal(a.cash, b.cash);
});
