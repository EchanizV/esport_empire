import type { State, Player } from './engine';
import type { Sponsor } from './treasury';
import { gain, syncAudience } from './marketing';
import { queueMessage } from './messages';

// Negotiable manufacturing packages. All values are gameplay parameters.
export const manufacturingPackages = {
    standard: { label: 'Standard', factor: 1, freeUnits: 0, royalty: 0, cashFactor: 1 },
    discount: { label: 'Remise de fabrication', factor: .85, freeUnits: 0, royalty: 0, cashFactor: .85 },
    stock: { label: 'Stock offert', factor: 1, freeUnits: 100, royalty: 0, cashFactor: .8 },
    royalty: { label: 'Royalties sur les ventes', factor: .65, freeUnits: 0, royalty: .12, cashFactor: .9 }
} as const;
export type ManufacturingPackage = keyof typeof manufacturingPackages;
export function manufacturingPackage(value: unknown): ManufacturingPackage {
    if (value === undefined || value === '') return 'standard';
    if (typeof value !== 'string' || !Object.hasOwn(manufacturingPackages, value)) throw Error('Conditions de fabrication invalides');
    return value as ManufacturingPackage;
}
export function manufacturingTerms(x: Pick<Sponsor, 'manufacturing'>) {
    return manufacturingPackages[x.manufacturing ?? 'standard'] ?? manufacturingPackages.standard;
}

export type RecruitmentGrant = {
    id: string; sponsorId: string; playerId: string; divisionId: string;
    amount: number; ready: number; expires: number; paid: number;
    status: 'pending' | 'offered' | 'approved' | 'paid' | 'expired' | 'cancelled';
};
export type PopularityWeek = { day: number; fans: number; organic: number };
export type CommercialGrowth = {
    grants: RecruitmentGrant[];
    lastWeek: number;
    results: Record<string, { wins: number; losses: number }>;
    history: PopularityWeek[];
};
export function setupCommercialGrowth(s: State): CommercialGrowth {
    const t = s.treasury!;
    return t.growth ??= { grants: [], lastWeek: s.day, results: Object.fromEntries(s.divisions.map(d => [d.id, { wins: d.wins, losses: d.losses }])), history: [] };
}
function active(s: State, id: string) {
    return s.treasury!.sponsors.find(x => x.id === id && x.status === 'active' && x.start <= s.day && x.end > s.day);
}
const open = (g: RecruitmentGrant) => ['pending', 'offered', 'approved'].includes(g.status);
export function grantAction(s: State, a: any): boolean {
    if (!String(a.type).startsWith('commercial-grant-')) return false;
    const growth = setupCommercialGrowth(s);
    if (s.director?.status === 'unemployed') throw Error('Aucun club actif');
    if (a.type === 'commercial-grant-request') {
        const x = active(s, a.sponsorId), p = s.players.find(p => p.id === a.playerId && p.club !== 'SELF');
        const d = s.divisions.find(d => d.id === a.divisionId && d.game === p?.game);
        if (!x || !p || !d || x.kind === 'facility' || (x.scope !== 'club' && x.scope !== d.id) || x.end <= s.day + 3) throw Error('Sponsor, joueur ou division indisponible');
        if (growth.grants.some(g => g.sponsorId === x.id && (g.status === 'paid' || open(g)))) throw Error('Un financement maximum par contrat sponsor');
        if (growth.grants.some(g => g.playerId === p.id && (g.status === 'paid' || open(g)))) throw Error('Ce joueur possède déjà un dossier de financement');
        if (p.rating < 60) throw Error('Le sponsor demande un joueur de niveau 60 minimum');
        const amount = Math.min(100000, Math.floor(x.monthly * 2), Math.max(100, Math.round(p.buyout * .5 + p.rating * 20)));
        if (amount < 100) throw Error('Budget sponsor insuffisant');
        growth.grants.push({ id: `grant-${growth.grants.length}`, sponsorId: x.id, playerId: p.id, divisionId: d.id, amount, ready: s.day + 3, expires: Math.min(x.end - 1, s.day + 30), paid: 0, status: 'pending' });
        return true;
    }
    const g = growth.grants.find(g => g.id === a.id);
    if (!g || !open(g) || s.day > g.expires) throw Error('Dossier indisponible');
    if (a.type === 'commercial-grant-cancel') { g.status = 'cancelled'; return true; }
    if (a.type === 'commercial-grant-accept' && g.status === 'offered' && active(s, g.sponsorId)) { g.status = 'approved'; return true; }
    throw Error('Financement indisponible');
}
// Grant is credited in the same atomic action as a direct, accepted signing.
export function creditRecruitmentGrant(s: State, p: Player, divisionId: string, upfront: number) {
    const g = s.treasury?.growth?.grants.find(g => g.status === 'approved' && g.playerId === p.id && g.divisionId === divisionId && g.expires >= s.day && active(s, g.sponsorId));
    if (!g || upfront <= 0) return 0;
    const amount = Math.min(g.amount, upfront);
    g.paid = amount; g.status = 'paid';
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label: 'Financement sponsor — ' + p.name, amount });
    return amount;
}
export function tickCommercialGrowth(s: State) {
    const growth = setupCommercialGrowth(s);
    for (const g of growth.grants) if (open(g)) {
        if (s.day > g.expires || !active(s, g.sponsorId) || !s.divisions.some(d => d.id === g.divisionId) || s.players.find(p => p.id === g.playerId)?.club === 'SELF') g.status = 'expired';
        else if (g.status === 'pending' && s.day >= g.ready) {
            g.status = 'offered';
            queueMessage(s, 'Financement de recrutement proposé', { kind: 'treasury', club: s.name, league: 'Sponsoring', reply: `Le sponsor propose jusqu’à ${g.amount} € pour la signature ciblée.` });
        }
    }
    if (s.day < growth.lastWeek + 7) return;
    let organic = 0;
    for (const d of s.divisions) {
        const before = growth.results[d.id];
        if (before) {
            const wins = Math.max(0, d.wins - before.wins), losses = Math.max(0, d.losses - before.losses);
            const stars = s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id && p.rating >= 85).length;
            const reach = Math.min(2000, 8 + Math.sqrt(s.fans + 1) * .35);
            const added = Math.round(Math.min(wins, 14) * reach * (1 + Math.min(.5, stars * .1)) + Math.min(losses, 14) * reach * .1);
            if (added > 0) gain(s, d.country, d.game, added);
            organic += added;
        }
        growth.results[d.id] = { wins: d.wins, losses: d.losses };
    }
    syncAudience(s);
    growth.lastWeek = s.day;
    growth.history.push({ day: s.day, fans: s.fans, organic });
    growth.history = growth.history.slice(-104);
}
