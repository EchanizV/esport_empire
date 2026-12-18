// Only provider-owned HTTPS images are accepted. No arbitrary URL proxy or fetch.
export function providerImage(v: unknown): string | null {
    if (typeof v !== 'string' || v.length > 1000) return null;
    try {
        const u = new URL(v);
        return u.protocol === 'https:' && u.hostname === 'cdn.pandascore.co' && !u.port && !u.username && !u.password && u.pathname.startsWith('/images/') ? u.href : null;
    } catch {
        return null;
    }
}
export function safeProviderText(v: unknown, max = 120): string | null {
    return typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null;
}
export function resolvePlayer<T extends {
    id: number;
    name?: string;
    nationality?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    current_team?: {
        name?: string
    } | null
}>(rows: T[], target: {
    alias: string;
    country: string;
    name?: string;
    team?: string;
    providerId?: number | null
}): T | null {
    const norm = (v: string) => v.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const candidates = [...new Map(rows.filter(p => Number.isSafeInteger(p.id) && p.id > 0).map(p => [p.id, p])).values()].filter(p => {
        if (!p.name || norm(p.name) !== norm(target.alias) || p.nationality && p.nationality.toUpperCase() !== target.country) return false;
        const full = p.first_name && p.last_name;
        if (target.name && full && ![norm(p.first_name! + p.last_name!), norm(p.last_name! + p.first_name!)].includes(norm(target.name))) return false;
        return target.providerId ? p.id === target.providerId : !!p.nationality || !!(target.name && full);
    });
    if (candidates.length === 1) return candidates[0];
    if (target.team) {
        const team = candidates.filter(p => p.current_team?.name && norm(p.current_team.name) === norm(target.team!));
        if (team.length === 1) return team[0];
    }
    return null;
}
export const leagueTargets = [
    { id: 'lec', aliases: ['LEC', 'League of Legends European Championship', 'League of Legends EMEA Championship'] },
    { id: 'lck', aliases: ['LCK', 'League of Legends Champions Korea'] },
    { id: 'lpl', aliases: ['LPL', 'League of Legends Pro League'] },
    { id: 'lcs', aliases: ['LCS', 'League Championship Series'] },
    { id: 'lfl', aliases: ['LFL', 'La Ligue Française', 'Ligue Française de League of Legends'] },
    { id: 'lckcl', aliases: ['LCK CL', 'LCK Challengers League'] },
    { id: 'nacl', aliases: ['NACL', 'North American Challengers League'] },
    { id: 'cd', aliases: ['Circuito Desafiante', 'CBLOL Academy'] },
    { id: 'cblol', aliases: ['CBLOL', 'Campeonato Brasileiro de League of Legends'] },
    { id: 'lcp', aliases: ['LCP', 'League of Legends Championship Pacific'] },
    { id: 'lfl-2', aliases: ['Nexus League', 'LFL Division 2'] }
];
export function resolveLeague<T extends {
    id: number;
    name: string;
    slug?: string;
    image_url?: unknown
}>(rows: T[], aliases: string[]): T | null {
    const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const keys = new Set(aliases.map(norm));
    const matches = [
        ...new Map(rows.filter(r => Number.isSafeInteger(r.id) && r.id > 0 && typeof r.name === 'string' && (keys.has(norm(r.name)) || typeof r.slug === 'string' && [norm(r.slug), norm(r.slug.replace(/^league-of-legends-/, ''))].some(x => keys.has(x)))).map(r => [r.id, r])).values()
    ];
    return matches.length === 1 ? matches[0] : null;
}
