import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
// Run against the local, running application (real HTTP + PostgreSQL).
// Creates and deletes only its own uniquely named career; never deletes pre-existing saves.
const base = 'http://127.0.0.1:3000';
const api = async (path: string, method = 'GET', body?: unknown, headers: Record<string, string> = {}) => fetch(base + '/api/' + path, {
    method,
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(60000)
});
async function main() {
    let id: string | undefined;
    const before = await api('careers');
    assert.equal(before.status, 200);
    const existing = (await before.json()) as {
        id: string
    }[];
    const name = 'RECETTE-' + randomUUID();
    try {
        const home = await fetch(base, { signal: AbortSignal.timeout(30000) });
        assert.equal(home.status, 200);
        assert.match(await home.text(), /<app-root/);
        const catalog = await api('catalog');
        assert.equal(catalog.status, 200);
        assert.equal((await catalog.json() as any).disciplines.length, 32);
        assert.equal((await api('careers', 'GET', undefined, { Origin: 'https://example.invalid', 'Sec-Fetch-Site': 'cross-site' })).status, 403);
        assert.equal((await api('careers', 'POST', null)).status, 400);
        const create = await api('careers', 'POST', { name, mode: 'new', game: '0', cash: 100000, seed: 42 });
        assert.ok(create.status === 201 || create.status === 200);
        const c = await create.json() as any;
        assert.equal(c.state.name, name);
        id = c.id;
        assert.equal(typeof id, 'string');
        assert.ok(!existing.some(s => s.id === id));
        const path = 'careers/' + encodeURIComponent(id!);
        const initial = await (await api(path)).json() as any;
        assert.equal(initial.state.day, 1);
        assert.equal((await api(path + '/actions', 'POST', { version: initial.version, action: { type: 'advance', days: 31 } })).status, 400);
        assert.equal((await api(path + '/actions', 'POST', { version: initial.version, action: JSON.parse('{"type":"advance","days":1,"__proto__":{"polluted":true}}') })).status, 400);
        assert.equal((await api(path + '/copy', 'POST', { version: -1 })).status, 409);
        const copy = await api(path + '/copy', 'POST', {version:initial.version});
        assert.equal(copy.status, 201);
        const copyId = (await copy.json() as any).id;
        assert.ok(copyId && copyId !== id && !existing.some(x => x.id === copyId));
        const other = 'careers/' + encodeURIComponent(copyId);
        try {
            const branch = await (await api(other)).json() as any;
            assert.deepEqual(branch.state, initial.state);
            assert.ok((await api(other+'/actions','POST',{version:branch.version,action:{type:'advance',days:1}})).ok);
            assert.equal((await (await api(path)).json() as any).state.day,1);
        } finally {
            await api(other,'DELETE');
        }
        const payload = { version: initial.version, action: { type: 'advance', days: 1 } };
        const races = await Promise.all([api(path + '/actions', 'POST', payload), api(path + '/actions', 'POST', payload)]);
        assert.equal(races.filter(r => r.status === 200 || r.status === 201).length, 1);
        assert.equal(races.filter(r => r.status === 409).length, 1);
        const loaded = await (await api(path)).json() as any;
        assert.equal(loaded.version, initial.version + 1);
        assert.equal(loaded.state.day, 2);
        assert.equal((await api(path + '/actions', 'POST', payload)).status, 409);
        assert.equal((await api(path, 'DELETE', undefined, { Origin: 'https://example.invalid', 'Sec-Fetch-Site': 'cross-site' })).status, 403);
        assert.equal((await api(path)).status, 200);
        assert.equal((await api(path, 'DELETE')).status, 200);
        assert.equal((await api(path)).status, 404);
        id = undefined;
        const after = await (await api('careers')).json() as {
            id: string
        }[];
        for (const old of existing) assert.ok(after.some(s => s.id === old.id), 'Sauvegarde préexistante absente');
        console.log('PASS intégration HTTP/PostgreSQL : accueil, catalogue, protection locale, création, actions, concurrence, persistance, suppression isolée');
    } finally {
        if (id && !existing.some(s => s.id === id)) {
            const r = await api('careers/' + encodeURIComponent(id));
            if (r.ok && (await r.json() as any).state.name === name) await api('careers/' + encodeURIComponent(id), 'DELETE');
        }
    }
}
main().catch(e => {
    console.error(e);
    process.exitCode = 1;
});
