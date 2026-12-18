import { region, leagueOf } from './ecosystem';
import type { Player, Division, State } from './engine';
export const projectOptions = [
    { key: 'higherLeague', label: 'Ouverture aux offres de ligue supérieure', cost: 0 },
    { key: 'english', label: 'Cours d’anglais (forfait de formation)', cost: 300 },
    { key: 'relocation', label: 'Aide à l’installation', cost: 400 },
    { key: 'equipment', label: 'Matériel et équipement', cost: 250 },
    { key: 'mentoring', label: 'Programme de mentorat avec le coach', cost: 150 }
] as const;
export type ProjectKey = typeof projectOptions[number]['key'];
export type ProjectTerms = Partial<Record<ProjectKey, boolean>>;
export function validateProject(v: unknown): ProjectTerms {
    if (v === undefined) return {};
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw Error('Engagements invalides');
    const o: ProjectTerms = {};
    for (const [k, val] of Object.entries(v)) {
        if (!projectOptions.some(x => x.key === k) || typeof val !== 'boolean') throw Error('Engagement inconnu');
        if (val) o[k as ProjectKey] = true;
    }
    return o;
}
export function projectCost(t?: ProjectTerms) {
    return projectOptions.reduce((n, x) => n + (t?.[x.key] === true ? x.cost : 0), 0);
}
export function projectFactors(s: State, p: Player, d: Division, t?: ProjectTerms) {
    const different = region(d.game, p.nationality) !== leagueOf(d).region;
    const coach = !!s.recruitment?.coaches[d.id] || s.staff.some(x => x.role === 'Coach' && (!x.divisionId || x.divisionId === d.id));
    return projectOptions.filter(x => t?.[x.key] === true).map(x => ({
        label: x.label,
        value: x.key === 'higherLeague' ? (p.personality === 'Ambitieux' || p.personality === 'Compétiteur' ? 15 : 9) : x.key === 'english' ? (different ? 12 : 3) : x.key === 'relocation' ? (different ? 10 : 2) : x.key === 'equipment' ? (p.rookie ? 8 : 4) : coach ? (p.rookie ? 10 : 5) : 0
    }));
}
