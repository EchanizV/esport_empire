import { providerImage, safeProviderText } from './real-media';
import { validBirthday } from './biography';

const normalized = (name: string) => name.normalize('NFKC').trim().toLowerCase();
const object = (value: unknown): Record<string, unknown> | null => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
const id = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value > 0;

/** A conservative staging record. It is not a verified historical roster. */
export function previewRoster(rows: unknown[], target: string) {
    const matches = new Map<number, Record<string, unknown>>();
    for (const raw of rows) {
        const row = object(raw);
        if (row && id(row.id) && typeof row.name === 'string' && normalized(row.name) === normalized(target)) matches.set(row.id, row);
    }
    if (matches.size !== 1) return { status: matches.size ? 'ambiguous' : 'missing', team: target, candidates: [...matches.keys()] };
    const row = [...matches.values()][0];
    const players = new Map<number, { id: number; alias: string; firstName: string | null; lastName: string | null; nationality: string | null; birthday: string | null; role: string | null }>();
    for (const raw of Array.isArray(row.players) ? row.players : []) {
        const p = object(raw);
        if (!p || !id(p.id)) continue;
        const alias = safeProviderText(p.name);
        if (!alias) continue;
        const nationality = typeof p.nationality === 'string' && /^[a-z]{2}$/i.test(p.nationality) ? p.nationality.toUpperCase() : null;
        players.set(p.id, { id: p.id, alias, firstName: safeProviderText(p.first_name), lastName: safeProviderText(p.last_name), nationality, birthday: validBirthday(p.birthday) ? p.birthday as string : null, role: safeProviderText(p.role) });
    }
    return { status: players.size ? 'review' : 'empty', team: target, providerId: row.id, image: providerImage(row.image_url), players: [...players.values()] };
}
