import type { Player, State } from './engine';
export type Biography = {
    identityKey: string;
    providerId: number | null;
    imageUrl?: string | null;
    teamName?: string | null;
    teamImageUrl?: string | null;
    providerRole?: string | null;
    name: string | null;
    birthday: string | null;
    nationality: string | null;
    source: string;
    verifiedAt: string
};
export const documentedBirthdays: Record<string, {
    birthday: string;
    source: string
}> = {
    'real-0-faker-': { birthday: '1996-05-07', source: 'https://liquipedia.net/leagueoflegends/Faker' },
    'real-6-apex-': { birthday: '1993-02-22', source: 'https://liquipedia.net/counterstrike/ApEX' },
    'real-6-flamez-': { birthday: '2003-06-22', source: 'https://liquipedia.net/counterstrike/FlameZ' },
    'real-6-ropz-': { birthday: '1999-12-22', source: 'https://liquipedia.net/counterstrike/Ropz' },
    'real-6-mezii-': { birthday: '1998-10-15', source: 'https://liquipedia.net/counterstrike/Mezii' }
};
export function realBirthday(p: Player): string | null {
    return documentedBirthdays[p.identityKey ?? '']?.birthday ?? p.biography?.birthday ?? null;
}
export function careerDate(s: State, day = s.day): Date {
    if (s.careerOptions?.preseasonStart) return new Date(Date.parse(s.careerOptions.preseasonStart + 'T00:00:00Z') + (day - 1) * 86400000);
    return new Date(s.careerOptions?.snapshot ? Date.UTC(2026, 6, 23 + day) : Date.UTC(2027, 0, day));
}
export function validBirthday(v: unknown): v is string {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const d = new Date(v + 'T00:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v && v >= '1900-01-01' && v <= new Date().toISOString().slice(0, 10);
}
export function chronologicalAge(birthday: string, date: Date): number {
    const b = new Date(birthday + 'T00:00:00Z');
    return date.getUTCFullYear() - b.getUTCFullYear() - Number(date.getUTCMonth() < b.getUTCMonth() || (date.getUTCMonth() === b.getUTCMonth() && date.getUTCDate() < b.getUTCDate()));
}
export function publicAge(s: State, p: Player): number | null {
    if (p.identityKind === 'real' || p.id.startsWith('real-')) {
        const b = realBirthday(p);
        return b && validBirthday(b) ? chronologicalAge(b, careerDate(s)) : null;
    }
    return p.age + Math.floor((s.day - 1 + (p.birthday ?? 0)) / 365);
}
export function applyBiographies(s: State, rows: Biography[]): State {
    const map = new Map(rows.map(r => [r.identityKey, r]));
    for (const p of s.players) {
        if (p.identityKind !== 'real') continue;
        const row = map.get(p.identityKey ?? '');
        if (row) p.biography = row;
    }
    return s;
}
