import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCareer, apply, migrate } from './engine';
import { dailySocialPlatforms, platforms } from './community';
const setup = () => createCareer({ name: 'Social Test', mode: 'new', game: '0', cash: 25000, seed: 42 });
test('publication groupée : 10 plateformes et compteurs financiers actualisés, sans spam', () => {
    const s = setup(), teamId = s.divisions[0].id, oldPosts = s.treasury!.marketing!.posts, oldTotal = s.treasury!.marketing!.totalMedia;
    assert.equal(dailySocialPlatforms(s).length, 10);
    const n = apply(s, { type: 'social-post-all', teamId });
    assert.equal(dailySocialPlatforms(n).length, 0);
    assert.equal(Object.keys(n.community!.channels).length, 10);
    for (const c of Object.values(n.community!.channels)) {
        assert.equal(c.posts, 1);
        assert.equal(c.last, n.day);
        assert.ok(c.views > 0);
    }
    assert.equal(n.treasury!.marketing!.posts, oldPosts + 10);
    assert.equal(n.treasury!.marketing!.totalMedia, oldTotal + 10);
    assert.ok(n.fans > s.fans);
    assert.equal(n.cash, s.cash);
    assert.throws(() => apply(n, { type: 'social-post-all', teamId }), /déjà publié aujourd’hui/);
    assert.throws(() => apply(n, { type: 'social-post', teamId, platform: 'Twitch' }), /déjà publié aujourd’hui/);
    assert.equal(dailySocialPlatforms(s).length, 10);
});
test('ancienne sauvegarde : une plateforme déjà publiée est ignorée puis toutes sont disponibles le lendemain', () => {
    let s = setup();
    const teamId = s.divisions[0].id;
    s = apply(s, { type: 'social-post', platform: 'Twitch', teamId });
    s = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(dailySocialPlatforms(s).length, 9);
    s = apply(s, { type: 'social-post-all', teamId });
    assert.equal(dailySocialPlatforms(s).length, 0);
    assert.ok(Object.values(s.community!.channels).every(c => c.posts === 1));
    s = apply(s, { type: 'advance', days: 1 });
    assert.equal(dailySocialPlatforms(s).length, platforms.length);
    s = apply(s, { type: 'social-post-all', teamId });
    assert.ok(Object.values(s.community!.channels).every(c => c.posts === 2));
});
test('publication groupée : division inconnue refusée sans modification', () => {
    const s = setup();
    assert.throws(() => apply(s, { type: 'social-post-all', teamId: 'inconnue' }), /Division inconnue/);
    assert.equal(dailySocialPlatforms(s).length, 10);
});
