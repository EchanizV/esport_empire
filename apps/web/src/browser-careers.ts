import { apply, createCareer, migrate, type State } from '../../../packages/engine/engine';

interface Save {
    id: string;
    version: number;
    updatedAt: string;
    state: State;
}

function fresh(state: State): Save {
    return { id: crypto.randomUUID(), version: 0, updatedAt: new Date().toISOString(), state };
}

// Read the current version and commit the action within one transaction, even across tabs.
export function browserCareer(path: string, body?: any): Promise<any> {
    return new Promise((resolve, reject) => {
        const open = indexedDB.open('esport-empire-portfolio', 1);
        open.onupgradeneeded = () => open.result.createObjectStore('careers', { keyPath: 'id' });
        open.onerror = () => reject(new Error('Stockage du navigateur indisponible.'));
        open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction('careers', 'readwrite');
            const store = tx.objectStore('careers');
            const [, id, op] = path.split('/');
            let result: unknown;
            tx.oncomplete = () => { db.close(); resolve(result); };
            tx.onabort = () => { db.close(); reject(new Error('Sauvegarde impossible. Vérifiez le stockage du navigateur.')); };
            const query = id ? store.get(id) : store.getAll();
            query.onsuccess = () => {
                try {
                    if (!id && !body) {
                        result = (query.result as Save[])
                            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                            .map(({ id, version, updatedAt, state }) => ({ id, version, updatedAt, name: state.name, day: state.day }));
                        return;
                    }
                    if (!id) {
                        const save = fresh(createCareer({ ...body, preseason: body.preseason !== false }));
                        store.add(save);
                        result = save;
                        return;
                    }
                    const save: Save = query.result;
                    if (!save) throw Error('Partie introuvable.');
                    if (op === 'delete') {
                        store.delete(id);
                        return;
                    }
                    if (!op) {
                        result = { ...save, state: migrate(save.state) };
                        return;
                    }
                    if (body.version !== save.version) throw Error('Partie modifiée dans un autre onglet. Rechargez la page.');
                    if (op === 'copy') {
                        const copy = fresh(save.state);
                        store.add(copy);
                        result = copy;
                        return;
                    }
                    if (op !== 'actions') throw Error('Action inconnue.');
                    save.state = apply(migrate(save.state), body.action);
                    save.version++;
                    save.updatedAt = new Date().toISOString();
                    store.put(save);
                    result = save;
                } catch (error) {
                    reject(error);
                    tx.abort();
                }
            };
        };
    });
}
