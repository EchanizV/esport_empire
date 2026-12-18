import type { FanExperience } from './fan-experience';
import { manufacturingPackage, manufacturingTerms, grantAction, setupCommercialGrowth, tickCommercialGrowth, type ManufacturingPackage, type CommercialGrowth } from './commercial-growth';
import { realSponsors } from './real-sponsors';
import { setupMarketing, syncAudience, audienceFor, marketingAction, tickMarketing, type Marketing } from './marketing';
import type { State } from './engine';
import { financeForecast } from './finance';
import { queueMessage } from './messages';
import { subregionFor } from './geography';
import { country } from './ecosystem';
import { brandCatalog, sponsorCategories, validMarket, marketName, brandAvailableInMarket, type Brand } from './commercial-data';

// Fictional banks and commercial offers; all amounts are euros, time is in game days.
export const treasuryPolicy = { loanResponse: 4, sponsorResponse: 3, offerDays: 14, loanCooldown: 30, sponsorCooldown: 14 };
export type Bank = {
    id: string;
    name: string;
    rate: number;
    cap: number;
    market: string;
    minFans: number;
    minCash: number;
    response: number
};
// Fictional institutions and lending assumptions, not actual banking products.
const marketBanks: Record<string, {
    name: string;
    rate: number;
    cap: number
}[]> = {
    EUW: [
        { name: 'Eurobridge PME', rate: 6.5, cap: 800000 },
        { name: 'Atlantic Esport Finance', rate: 9, cap: 4000000 },
        { name: 'Continental Capital', rate: 5.5, cap: 20000000 }
    ],
    EUNE: [
        { name: 'Baltic Business Credit', rate: 8.5, cap: 350000 },
        { name: 'Nordic Growth Bank', rate: 7, cap: 3000000 },
        { name: 'Central Europe Capital', rate: 6.5, cap: 9000000 }
    ],
    CIS: [
        { name: 'Eurasia Enterprise Bank', rate: 12, cap: 300000 },
        { name: 'Steppe Growth Credit', rate: 14, cap: 2000000 },
        { name: 'Continental East Finance', rate: 10, cap: 7000000 }
    ],
    MENA: [
        { name: 'Gulf Enterprise Finance', rate: 7, cap: 1000000 },
        { name: 'Desert Horizon Capital', rate: 8, cap: 6000000 },
        { name: 'Arabian Digital Credit', rate: 6, cap: 22000000 }
    ],
    SSA: [
        { name: 'Cape Enterprise Bank', rate: 10, cap: 250000 },
        { name: 'Savanna Growth Finance', rate: 12, cap: 1800000 },
        { name: 'Southern Africa Capital', rate: 9, cap: 5000000 }
    ],
    NA: [
        { name: 'North American Business Credit', rate: 8, cap: 1200000 },
        { name: 'Pacific Growth Lending', rate: 10, cap: 6000000 },
        { name: 'Liberty Corporate Finance', rate: 6.5, cap: 25000000 }
    ],
    LATAM: [
        { name: 'Andes Enterprise Credit', rate: 13, cap: 350000 },
        { name: 'Sol Growth Finance', rate: 15, cap: 2000000 },
        { name: 'Continental Latin Capital', rate: 11, cap: 7000000 }
    ],
    BR: [
        { name: 'Aurora Brasil Crédito', rate: 12, cap: 500000 },
        { name: 'Verde Digital Finance', rate: 14, cap: 3000000 },
        { name: 'Atlântico Capital', rate: 10, cap: 10000000 }
    ],
    KR: [
        { name: 'Han River Business Bank', rate: 5.5, cap: 600000 },
        { name: 'Seoul Esport Finance', rate: 7, cap: 4000000 },
        { name: 'Korea Digital Capital', rate: 4.8, cap: 15000000 }
    ],
    CN: [
        { name: 'Jade Enterprise Credit', rate: 5.5, cap: 800000 },
        { name: 'Dragon Growth Finance', rate: 7.5, cap: 6000000 },
        { name: 'Pearl River Capital', rate: 4.5, cap: 22000000 }
    ],
    JP: [
        { name: 'Sakura Business Finance', rate: 3.5, cap: 600000 },
        { name: 'Tokyo Growth Credit', rate: 5, cap: 3500000 },
        { name: 'Pacific Japan Capital', rate: 3, cap: 12000000 }
    ],
    SEA: [
        { name: 'Mekong Enterprise Bank', rate: 8, cap: 400000 },
        { name: 'Straits Digital Finance', rate: 10, cap: 3000000 },
        { name: 'ASEAN Growth Capital', rate: 7, cap: 10000000 }
    ],
    'SA-ASIA': [
        { name: 'Deccan Enterprise Credit', rate: 10, cap: 350000 },
        { name: 'Indus Growth Finance', rate: 12, cap: 2000000 },
        { name: 'South Asia Digital Capital', rate: 9, cap: 8000000 }
    ],
    OCE: [
        { name: 'Southern Cross Business Bank', rate: 7, cap: 700000 },
        { name: 'Coral Growth Finance', rate: 9, cap: 3500000 },
        { name: 'Tasman Corporate Capital', rate: 6, cap: 12000000 }
    ]
};
export const banks: Bank[] = [
    { id: 'local', name: 'Banque des Entrepreneurs', rate: 8, cap: 500000, market: 'EUW', minFans: 0, minCash: 0, response: 4 },
    { id: 'growth', name: 'Atlas Corporate Finance', rate: 11, cap: 3000000, market: 'EUW', minFans: 0, minCash: 0, response: 4 },
    { id: 'elite', name: 'Meridian Credit', rate: 6, cap: 15000000, market: 'GLOBAL', minFans: 0, minCash: 0, response: 4 },
    ...Object.entries(marketBanks).flatMap(([market, entries]) => entries.map((b, i) => ({
        ...b,
        id: market.toLowerCase() + '-' + i,
        market,
        minFans: [0, 1000, 10000][i],
        minCash: [0, 25000, 150000][i],
        response: [4, 5, 7][i]
    })))
];
export function banksFor(cc: string) {
    const region = subregionFor(cc)?.id;
    return banks.filter(b => b.market === region || b.market === 'GLOBAL');
}
export function bankCap(b: Bank, cc: string) {
    return b.market === 'GLOBAL' || ['local', 'growth'].includes(b.id) ? b.cap : Math.round(b.cap * (country(cc)?.cost ?? 1) / 1000) * 1000;
}
export function bankEligible(b: Bank, s: State) {
    return banksFor(s.country).some(x => x.id === b.id) && s.fans >= b.minFans && s.cash >= b.minCash;
}

export const brands = brandCatalog;
export const allBrands = (s: State) => [...brands, ...(s.treasury?.customBrands ?? [])];
export const brandFor = (s: State, id: string) => allBrands(s).find(b => b.id === id);
export const activeNaming = (s: State) => s.treasury?.sponsors.find(x => x.kind === 'naming' && (!x.scope || x.scope === 'club') && x.status === 'active' && x.end > s.day);
export function displayClubName(s: State) {
    const x = activeNaming(s), b = x && brandFor(s, x.brandId);
    return !x || !b ? s.name : x.placement === 'suffix' ? `${s.name} ${b.name}` : `${b.name} ${s.name}`;
}
export function displayTeamName(s: State, name: string, divisionId?: string) {
    const d = divisionId ? s.divisions.find(d => d.id === divisionId) : s.divisions.find(d => d.name === name);
    const x = s.treasury?.sponsors.find(x => x.kind === 'naming' && x.scope === d?.id && x.status === 'active' && x.end > s.day) ?? activeNaming(s), b = x && brandFor(s, x.brandId);
    return !x || !b ? name : x.placement === 'suffix' ? `${name} ${b.name}` : `${b.name} ${name}`;
}

export type SponsorTier = 'main' | 'secondary' | 'supplier';
export const jerseySlots = ['chest', 'left', 'right', 'bottom', 'leftShoulder', 'rightShoulder'] as const;
export type JerseySlot = typeof jerseySlots[number];
type Status = 'pending' | 'offered' | 'counter' | 'refused' | 'active' | 'repaid' | 'expired' | 'cancelled';
export type Loan = {
    id: string;
    bankId: string;
    country?: string;
    requested: number;
    amount: number;
    months: number;
    rate: number;
    payment: number;
    balance: number;
    paidInterest: number;
    ready: number;
    expires: number;
    nextDue: number;
    remaining: number;
    status: Status;
    reason: string
};
export type Sponsor = {
    manufacturing?: ManufacturingPackage;
    freeUnitsUsed?: number;
    renewalOf?: string;
    negotiationRounds?: number;
    negotiationCap?: number;
    quote?: boolean;
    origin?: 'direct' | 'tender' | 'inbound';
    source?: string;
    id: string;
    brandId: string;
    kind?: 'standard' | 'naming' | 'facility';
    scope?: string;
    tier?: SponsorTier;
    exclusive?: boolean;
    jerseySlot?: JerseySlot;
    facility?: number;
    minWinRate?: number;
    mediaTarget?: number;
    mediaStart?: number;
    winsStart?: number;
    lossesStart?: number;
    breaches?: number;
    nextReview?: number;
    market?: string;
    placement?: 'prefix' | 'suffix';
    requested: number;
    monthly: number;
    months: number;
    target: number;
    ready: number;
    expires: number;
    start: number;
    end: number;
    nextDue: number;
    paid: number;
    status: Status;
    reason: string
};
export type Treasury = {
    fanExperience?: FanExperience;
    growth?: CommercialGrowth;
    lastTender?: number;
    lastInbound?: number;
    realSponsorSeeded?: boolean;
    jerseyPlacements?: Record<string, Partial<Record<JerseySlot, string>>>;
    marketing?: Marketing;
    customBrands?: Brand[];
    loans: Loan[];
    sponsors: Sponsor[];
    lastLoan: number;
    lastSponsor: number;
    cashHistory: {
        day: number;
        cash: number;
        debt: number
    }[];
    crisisSince: number | null;
    lastWarning: number
};
export function setupTreasury(s: State) {
    s.treasury ??= { loans: [], sponsors: [], lastLoan: -1000, lastSponsor: -1000, cashHistory: [], crisisSince: null, lastWarning: -1000 };
    s.treasury.customBrands ??= [];
    for (const x of s.treasury.sponsors) {
        x.kind ??= 'standard';
        x.scope ??= 'club';
        x.tier ??= 'secondary';
        x.market ??= subregionFor(s.country)?.id ?? 'GLOBAL';
    }
    for (const l of s.treasury.loans) l.country ??= s.country;
    setupMarketing(s);
    setupCommercialGrowth(s);
    seedRealSponsors(s);
}
const int = (x: unknown, min: number, max: number) => {
    if (typeof x !== 'number' || !Number.isSafeInteger(x) || x < min || x > max) throw Error('Valeur financière invalide');
    return x;
};
const money = (n: number) => Math.round(n).toLocaleString('fr-FR') + ' €';
export function monthlyPayment(amount: number, annualRate: number, months: number) {
    const r = annualRate / 1200;
    return Math.ceil(r === 0 ? amount / months : amount * r / (1 - Math.pow(1 + r, -months)));
}
export function debtBalance(s: State) {
    return (s.treasury?.loans ?? []).filter(l => l.status === 'active').reduce((n, l) => n + l.balance, 0);
}
export function debtPayments(s: State) {
    return (s.treasury?.loans ?? []).filter(l => l.status === 'active').reduce((n, l) => n + l.payment, 0);
}
export function commercialIncome(s: State) {
    return (s.treasury?.sponsors ?? []).filter(l => l.status === 'active' && l.end > s.day).reduce((n, l) => n + l.monthly, 0);
}
const entry = (s: State, label: string, amount: number) => {
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label, amount });
};
function notify(s: State, subject: string, reply: string) {
    queueMessage(s, subject, { kind: 'treasury', club: s.name, league: subject, reply });
}
const open = (status: Status) => ['pending', 'offered', 'counter'].includes(status);
// A conflict is a specific reservation, not necessarily sector exclusivity.
type SponsorTerms = {
    brandId: string;
    kind?: string;
    scope?: string;
    tier?: string;
    exclusive?: boolean;
    jerseySlot?: string;
    facility?: number
};
const overlaps = (a: SponsorTerms, b: SponsorTerms) => (a.scope ?? 'club') === 'club' || (b.scope ?? 'club') === 'club' || a.scope === b.scope;
const slotNames: Record<string, string> = {
    chest: 'centre poitrine',
    left: 'manche gauche',
    right: 'manche droite',
    bottom: 'bas du maillot',
    leftShoulder: 'épaule gauche',
    rightShoulder: 'épaule droite'
};
/** Global club supporters, not the sum of potentially overlapping platform counts. */
export function sponsorRequiredFans(b: Brand, kind: Sponsor['kind'] = 'standard') {
    return Math.ceil(b.minFans * (kind === 'naming' ? 2 : kind === 'facility' ? 1.5 : 1));
}
export function sponsorAudienceReason(s: State, b: Brand, kind: Sponsor['kind'] = 'standard') {
    const required = sponsorRequiredFans(b, kind);
    return s.fans < required ? `Audience insuffisante pour ${b.name} : ${s.fans.toLocaleString('fr-FR')} / ${required.toLocaleString('fr-FR')} supporters.` : '';
}

/** Monthly simulated ceiling: prestige, audience above the access threshold, market reach and rights. */
export function sponsorBudget(s: State, b: Brand, terms: Pick<Sponsor, 'kind' | 'market' | 'scope' | 'tier' | 'exclusive' | 'negotiationRounds' | 'manufacturing' | 'minWinRate' | 'mediaTarget'>) {
    const skill = Math.max(0, ...s.staff.filter(p => p.role === 'Commercial' && (p.until === undefined || p.until > s.day)).map(p => p.skill ?? 60));
    const market = terms.market ?? 'GLOBAL';
    const game = s.divisions.find(d => d.id === terms.scope)?.game ?? 'all';
    const audience = audienceFor(s, market, game);
    const reach = market === 'GLOBAL' && game === 'all' ? 1 : Math.min(1, Math.max(0, audience / Math.max(1, s.fans)));
    const local = s.divisions.some(d => subregionFor(d.country)?.id === market) || subregionFor(s.country)?.id === market;
    const fit = market === 'GLOBAL' ? 1 : (local ? .75 : .45) + .25 * reach;
    const growth = Math.min(3, Math.sqrt(Math.max(0, s.fans - b.minFans) / Math.max(2500, b.minFans)) * .45);
    const costFactor = Math.max(.65, Math.min(1.45, country(s.country)?.cost ?? 1));
    const obligationPremium = 1 + Math.max(0, (terms.minWinRate ?? 0) - .45) * .2 + Math.max(0, (terms.mediaTarget ?? 0) - 4) * .002;
    const rights = (terms.kind === 'naming' ? 2.4 : terms.kind === 'facility' ? 1.5 : 1) * (terms.tier === 'main' ? 1.4 : terms.tier === 'supplier' ? .65 : 1) * (terms.exclusive ? 1.2 : 1);
    return Math.min(2000000, Math.max(100, Math.round(b.base * (1 + growth) * (1 + skill / 200) * fit * costFactor * rights * obligationPremium * manufacturingTerms(terms).cashFactor * (1 + Math.min(.12, (terms.negotiationRounds ?? 0) * .04)))));
}

export function sponsorConflictReasons(s: State, x: SponsorTerms): string[] {
    const reasons: string[] = [], category = brandFor(s, x.brandId)?.category;
    for (const y of s.treasury?.sponsors ?? []) {
        if (y === x || y.status !== 'active' || y.end <= s.day) continue;
        const name = brandFor(s, y.brandId)?.name ?? y.brandId, scope = (y.scope ?? 'club') === 'club' ? 'organisation' : s.divisions.find(d => d.id === y.scope)?.name ?? y.scope;
        const suffix = ` — ${name} (${scope}, fin J${y.end}).`;
        if (x.kind === 'facility' && y.kind === 'facility' && x.facility === y.facility) reasons.push('Naming de cette infrastructure déjà réservé' + suffix);
        if (!overlaps(x, y)) continue;
        if (x.brandId === y.brandId) reasons.push('Cette marque possède déjà un partenariat sur ce périmètre' + suffix);
        else if (category && (x.exclusive || y.exclusive) && category === brandFor(s, y.brandId)?.category) reasons.push(`Exclusivité sectorielle (${category}) : ${y.exclusive ? 'contrat existant exclusif' : 'exclusivité demandée incompatible avec le contrat existant'}` + suffix);
        if (x.kind === 'naming' && y.kind === 'naming') reasons.push('Naming déjà attribué sur ce périmètre' + suffix);
        if (x.tier === 'main' && y.tier === 'main' && x.kind !== 'facility' && y.kind !== 'facility') reasons.push('Sponsor principal déjà signé ; choisir un partenariat secondaire ou fournisseur' + suffix);
        if (x.jerseySlot && x.jerseySlot === y.jerseySlot) reasons.push(`Emplacement maillot déjà réservé (${slotNames[x.jerseySlot] ?? x.jerseySlot}) ; choisir un autre emplacement ou Aucun` + suffix);
    }
    return reasons;
}
export function sponsorConflict(s: State, x: SponsorTerms) {
    return sponsorConflictReasons(s, x).length > 0;
}
function assertSponsorCompatible(s: State, x: SponsorTerms) {
    const reasons = sponsorConflictReasons(s, x);
    if (reasons.length) throw Error('Conflit commercial : ' + reasons.join(' '));
}
function facilityBuilt(s: State, i: number) {
    return i === -1 ? s.rooms.some(n => n > 0) : !!s.rooms[i];
}
export function facilityName(s: State, i: number, name: string) {
    const x = s.treasury?.sponsors.find(x => x.kind === 'facility' && x.facility === i && x.status === 'active' && x.end > s.day);
    return x ? `${brandFor(s, x.brandId)?.name ?? ''} ${name}` : name;
}
export function availableJerseySponsors(s: State, divisionId: string) {
    const d = s.divisions.find(d => d.id === divisionId);
    return (s.treasury?.sponsors ?? []).filter(x => x.status === 'active' && x.end > s.day && x.kind !== 'facility' && (x.scope === 'club' || x.scope === divisionId) && (!['0', '7'].includes(d?.game ?? '') || !['Winamax', 'Betify', 'Duelbits', 'Rainbet'].includes(brandFor(s, x.brandId)?.name ?? '')));
}
export function jerseyPlacement(s: State, divisionId: string, slot: JerseySlot) {
    const chosen = s.treasury?.jerseyPlacements?.[divisionId];
    const sponsors = availableJerseySponsors(s, divisionId);
    const fixed = sponsors.find(x => x.jerseySlot === slot);
    return fixed?.id ?? (chosen?.[slot] && sponsors.some(x => x.id === chosen[slot]) ? chosen[slot] : '') ?? '';
}
export function jerseySponsors(s: State, divisionId: string) {
    return jerseySlots.flatMap(slot => {
        const x = availableJerseySponsors(s, divisionId).find(x => x.id === jerseyPlacement(s, divisionId, slot));
        return x ? [{ slot, name: brandFor(s, x.brandId)?.name ?? '', logo: s.treasury?.marketing?.logos[x.brandId] ?? '' }] : [];
    });
}
export function setJerseyPlacements(s: State, divisionId: string, placements: unknown) {
    if (!s.divisions.some(d => d.id === divisionId) || !placements || typeof placements !== 'object' || Array.isArray(placements)) throw Error('Division ou emplacements invalides');
    const sponsors = availableJerseySponsors(s, divisionId), clean: Partial<Record<JerseySlot, string>> = {};
    const used = new Set<string>();
    for (const slot of jerseySlots) {
        const id = (placements as Record<string, unknown>)[slot] ?? '';
        const fixed = sponsors.find(x => x.jerseySlot === slot);
        if (typeof id !== 'string' || id && !sponsors.some(x => x.id === id) || fixed && id !== fixed.id) throw Error('Sponsor non signé ou emplacement contractuel réservé');
        if (id) {
            if (used.has(id)) throw Error('Un contrat ne peut occuper deux emplacements');
            used.add(id);
            clean[slot] = id;
        }
    }
    s.treasury!.jerseyPlacements ??= {};
    s.treasury!.jerseyPlacements[divisionId] = clean;
}
function seedRealSponsors(s: State) {
    const t = s.treasury!;
    if (t.realSponsorSeeded) return;
    t.realSponsorSeeded = true;
    if (s.director?.status === 'unemployed' || !s.sponsor || s.careerOptions?.status !== 'real') return;
    const seeds = realSponsors[s.name];
    if (!seeds) return;
    for (const row of seeds) {
        const d = row.game ? s.divisions.find(d => d.game === row.game && (!row.league || row.league === d.league)) : undefined;
        if (row.game && !d) continue;
        const scope = d?.id ?? 'club';
        let b = allBrands(s).find(b => b.name.toLowerCase() === row.name.toLowerCase());
        if (!b) {
            b = {
                id: 'realbrand-' + row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + t.customBrands!.length,
                name: row.name,
                category: 'Autres',
                minFans: 1000,
                base: 1000,
                market: 'GLOBAL',
                naming: true
            };
            t.customBrands!.push(b);
        }
        if (t.sponsors.some(x => x.brandId === b!.id && (x.scope ?? 'club') === scope)) continue;
        const monthly = Math.round(Math.max(1000, Math.min(60000, s.fans * .008 + b.base)) * (row.kind === 'naming' ? 2 : 1));
        const x: Sponsor = {
            id: 'real-sponsor-' + t.sponsors.length,
            brandId: b.id,
            source: row.source,
            scope,
            kind: row.kind ?? 'standard',
            tier: row.tier ?? 'secondary',
            placement: 'suffix',
            market: b.market,
            jerseySlot: row.slot,
            requested: monthly,
            monthly,
            months: 12,
            target: s.fans,
            ready: s.day,
            expires: s.day,
            start: s.day,
            end: s.day + 360,
            nextDue: s.day + 30,
            paid: 0,
            status: 'active',
            reason: 'Partenaire public documenté ; montant et échéance simulés.'
        };
        t.sponsors.push(x);
    }
    // Legacy name included the presenting sponsor as literal text. Normalize once to allow expiry.
    if (s.name === 'Team Liquid') for (const d of s.divisions) if (d.league === 'lcs' && d.name === 'Team Liquid Alienware') d.name = 'Team Liquid';
    if (t.sponsors.some(x => x.source)) s.sponsor = false;
}

function results(s: State, x: Sponsor) {
    const ds = s.divisions.filter(d => x.scope === 'club' || d.id === x.scope);
    return { wins: ds.reduce((n, d) => n + d.wins, 0), losses: ds.reduce((n, d) => n + d.losses, 0) };
}
function reviewSponsor(s: State, x: Sponsor) {
    if (x.nextReview === undefined || s.day < x.nextReview) return;
    const m = s.treasury!.marketing!, r = results(s, x), w = Math.max(0, r.wins - (x.winsStart ?? r.wins)), l = Math.max(0, r.losses - (x.lossesStart ?? r.losses));
    const poor = w + l >= 3 && w / (w + l) < (x.minWinRate ?? 0);
    const incident = m.incidents.some(i => i.day >= x.nextReview! - 30 && !i.reason.endsWith(' — réponse publiée'));
    const media = (m.totalMedia - (x.mediaStart ?? m.totalMedia)) < (x.mediaTarget ?? 0);
    x.mediaStart = m.totalMedia;
    const closed = x.scope !== 'club' && !s.divisions.some(d => d.id === x.scope) || x.kind === 'facility' && !facilityBuilt(s, x.facility ?? -1);
    x.winsStart = r.wins;
    x.lossesStart = r.losses;
    x.nextReview += 30;
    if (poor || incident || media || closed) {
        x.breaches = (x.breaches ?? 0) + 1;
        const reason = closed ? 'actif ou division fermé' : incident ? 'incident de réputation' : poor ? 'résultats insuffisants' : 'obligations médias non remplies';
        if (closed || incident && x.tier === 'main' || x.breaches >= 2) {
            x.status = 'cancelled';
            x.reason = 'Contrat rompu : ' + reason;
            notify(s, 'Rupture de partenariat — ' + (brandFor(s, x.brandId)?.name ?? ''), x.reason);
        } else notify(s, 'Avertissement commercial — ' + (brandFor(s, x.brandId)?.name ?? ''), reason + ' : une nouvelle défaillance peut entraîner la rupture.');
    } else x.breaches = 0;
}
export function treasuryAction(s: State, a: any) {
    if (!String(a.type).startsWith('bank-') && !String(a.type).startsWith('commercial-') && !String(a.type).startsWith('marketing-')) return false;
    setupTreasury(s);
    if (marketingAction(s, a)) return true;
    if (grantAction(s, a)) return true;
    const t = s.treasury!;
    if (a.type === 'bank-request') {
        const b = banks.find(x => x.id === a.bankId);
        if (!b || !banksFor(s.country).some(x => x.id === b.id)) throw Error('Banque indisponible dans votre région');
        if (!bankEligible(b, s)) throw Error('Critères de trésorerie ou d’audience non atteints');
        if (t.loans.some(x => open(x.status)) || s.day < t.lastLoan + treasuryPolicy.loanCooldown) throw Error('Un dossier est en cours ou le délai entre demandes n’est pas écoulé');
        const requested = int(a.amount, 5000, bankCap(b, s.country)), months = int(a.months, 6, 60);
        t.lastLoan = s.day;
        t.loans.push({
            id: 'loan-' + t.loans.length,
            bankId: b.id,
            country: s.country,
            requested,
            amount: 0,
            months,
            rate: b.rate,
            payment: 0,
            balance: 0,
            paidInterest: 0,
            ready: s.day + b.response,
            expires: s.day + b.response + treasuryPolicy.offerDays,
            nextDue: 0,
            remaining: months,
            status: 'pending',
            reason: 'Dossier transmis.'
        });
        return true;
    }
    if (a.type === 'bank-confirm' || a.type === 'bank-cancel' || a.type === 'bank-repay') {
        const l = t.loans.find(x => x.id === a.id);
        if (!l) throw Error('Dossier inconnu');
        if (a.type === 'bank-cancel') {
            if (!open(l.status)) throw Error('Dossier non annulable');
            l.status = 'cancelled';
            return true;
        }
        if (a.type === 'bank-repay') {
            if (l.status !== 'active') throw Error('Crédit inactif');
            if (s.cash < l.balance) throw Error('Trésorerie insuffisante');
            const f = financeForecast(s);
            if (f.available < l.balance) throw Error('Fonds réservés à d’autres engagements');
            if (f.director && f.available - l.balance < Math.max(0, f.expenses - l.payment - f.income) * f.horizon + Math.max(0, f.reserve - l.payment)) throw Error('Le directeur financier refuse le remboursement anticipé');
            entry(s, 'Remboursement anticipé ' + l.id, -l.balance);
            l.balance = 0;
            l.remaining = 0;
            l.status = 'repaid';
            return true;
        }
        if (!['offered', 'counter'].includes(l.status) || s.day > l.expires) throw Error('Offre indisponible');
        const f = financeForecast(s);
        if (s.cash < 0 || debtBalance(s) + l.amount > Math.max(100000, s.cash * 2 + f.income * 18 + s.fans * 10) || f.income - f.expenses < l.payment) throw Error('La banque refuse : solvabilité insuffisante à la confirmation');
        l.status = 'active';
        l.balance = l.amount;
        l.nextDue = s.day + 30;
        entry(s, 'Versement du crédit ' + l.id, l.amount);
        notify(s, 'Crédit accordé', `${money(l.amount)} versés. Mensualité ${money(l.payment)}, première échéance J${l.nextDue}.`);
        return true;
    }
    if (a.type === 'commercial-add-brand') {
        const name = typeof a.name === 'string' ? a.name.trim().replace(/\s+/g, ' ') : '';
        if (name.length < 2 || name.length > 60 || /[<>\u0000-\u001f]/.test(name)) throw Error('Nom de marque invalide');
        if (!sponsorCategories.includes(a.category) || !validMarket(a.market)) throw Error('Secteur ou marché invalide');
        if (allBrands(s).some(b => b.name.toLocaleLowerCase() === name.toLocaleLowerCase())) throw Error('Cette marque existe déjà');
        if (t.customBrands!.length >= 1000) throw Error('Limite de 1 000 marques personnalisées atteinte');
        t.customBrands!.push({
            id: 'custom-' + (t.customBrands!.length + 1),
            name,
            category: a.category,
            market: a.market,
            minFans: 100,
            base: 900,
            naming: true,
            fictional: true
        });
        return true;
    }
    if (a.type === 'commercial-tender') {
        if (s.director?.status === 'unemployed' || !s.divisions.length) throw Error('Aucun club actif');
        if (s.day < (t.lastTender ?? -1000) + 30) throw Error('Un appel d’offres tous les 30 jours');
        const market = a.market ?? subregionFor(s.country)?.id ?? 'GLOBAL';
        const category = a.category ?? 'ALL';
        if (!validMarket(market) || (category !== 'ALL' && !sponsorCategories.includes(category))) throw Error('Marché ou secteur invalide');
        const n = prospectOffers(s, 'tender', market, category);
        if (!n) throw Error('Aucune marque disponible pour le moment');
        t.lastTender = s.day;
        return true;
    }
    if (a.type === 'commercial-renew') {
        const old = t.sponsors.find(x => x.id === a.id);
        if (!old || !['active', 'expired'].includes(old.status) || old.end > s.day + 14 || old.end < s.day - 30) throw Error('Renouvellement disponible autour de la fin du contrat');
        if (t.sponsors.some(x => x.renewalOf === old.id && (open(x.status) || x.status === 'active'))) throw Error('Renouvellement déjà en cours');
        if (t.sponsors.filter(x => open(x.status) && x.expires >= s.day).length >= 30) throw Error('30 dossiers commerciaux ouverts maximum');
        const brand = brandFor(s, old.brandId);
        if (!brand) throw Error('Marque indisponible');
        const reason = sponsorAudienceReason(s, brand, old.kind);
        if (reason) throw Error(reason);
        const ready = s.day + 3;
        t.sponsors.push({ ...old, id: 'sponsor-' + t.sponsors.length, renewalOf: old.id, source: undefined, quote: true,
            negotiationRounds: 0, negotiationCap: undefined, requested: 0, monthly: 0, ready, expires: Math.max(ready + 14, old.end + 14),
            start: 0, end: 0, nextDue: 0, paid: 0, freeUnitsUsed: 0, nextReview: undefined, breaches: 0,
            target: Math.round(s.fans * 1.1), status: 'pending', reason: 'Renouvellement demandé. Signature possible après la fin du contrat actuel.' });
        return true;
    }
    if (a.type === 'commercial-request') {
        const b = brandFor(s, a.brandId);
        if (!b) throw Error('Partenaire inconnu');
        const kind = a.kind ?? 'standard';
        if (!['standard', 'naming', 'facility'].includes(kind)) throw Error('Type de contrat inconnu');
        const placement = a.placement ?? 'prefix';
        if (!['prefix', 'suffix'].includes(placement)) throw Error('Position du nom invalide');
        const homeMarket = subregionFor(s.country)?.id ?? 'GLOBAL';
        const market = a.market ?? (brandAvailableInMarket(b, homeMarket) ? homeMarket : b.market);
        if (!validMarket(market) || !brandAvailableInMarket(b, market)) throw Error('Marché commercial invalide');
        const scope = kind === 'facility' ? 'club' : a.scope ?? 'club';
        if (scope !== 'club' && !s.divisions.some(d => d.id === scope)) throw Error('Division inconnue');
        const tier = a.tier ?? 'secondary';
        if (!['main', 'secondary', 'supplier'].includes(tier)) throw Error('Niveau de partenariat invalide');
        const facility = kind === 'facility' ? int(a.facility, -1, s.rooms.length - 1) : undefined;
        if (facility !== undefined && !facilityBuilt(s, facility)) throw Error('Infrastructure non construite');
        if (kind === 'naming' && !b.naming) throw Error('Naming indisponible');
        const manufacturing = manufacturingPackage(a.manufacturing);
        const minWinRate = a.winRate === undefined ? (a.obligations === true ? (tier === 'main' ? .45 : .25) : 0) : int(a.winRate, 0, 100) / 100;
        const mediaTarget = a.mediaTarget === undefined ? (a.obligations === true ? (tier === 'main' ? 4 : 2) : 0) : int(a.mediaTarget, 0, 60);
        const target = Math.round(s.fans * (1 + (a.growthTarget === undefined ? 10 : int(a.growthTarget, 0, 100)) / 100));
        if (manufacturing !== 'standard' && (b.category !== 'Équipementier' || kind === 'facility')) throw Error('Équipementier requis');
        const jerseySlot = a.jerseySlot || undefined;
        if (jerseySlot && (!jerseySlots.includes(jerseySlot) || kind === 'facility')) throw Error('Emplacement maillot invalide');
        const audienceReason = sponsorAudienceReason(s, b, kind);
        if (audienceReason) throw Error(audienceReason);
        // Competing prospects may negotiate the same sector, exclusivity or jersey slot until one is signed.
        if (t.sponsors.some(x => x.brandId === b.id && open(x.status) && x.expires >= s.day && (!x.origin || x.origin === 'direct') && overlaps(x, { brandId: b.id, scope }))) {
            throw Error('Une proposition est déjà en cours avec cette marque sur ce périmètre');
        }
        if (t.sponsors.filter(x => open(x.status) && x.expires >= s.day).length >= 30) throw Error('30 dossiers commerciaux ouverts maximum');
        const quote = a.quote === true, requested = quote ? 0 : int(a.amount, 100, 2_000_000), months = int(a.months, 3, 24);
        const x: Sponsor = {
            id: 'sponsor-' + t.sponsors.length,
            brandId: b.id,
            origin: 'direct',
            quote,
            manufacturing,
            kind,
            scope,
            tier,
            exclusive: a.exclusive === true,
            jerseySlot,
            facility,
            market,
            placement,
            requested,
            monthly: 0,
            months,
            target,
            ready: s.day + treasuryPolicy.sponsorResponse,
            expires: s.day + treasuryPolicy.sponsorResponse + treasuryPolicy.offerDays,
            start: 0,
            end: 0,
            nextDue: 0,
            paid: 0,
            status: 'pending',
            reason: 'Proposition transmise.',
            minWinRate,
            mediaTarget
        };
        assertSponsorCompatible(s, x);
        for (const pending of t.sponsors.filter(y => y.brandId === b.id && open(y.status) && y.origin && y.origin !== 'direct')) {
            pending.status = 'cancelled';
            pending.reason = 'Remplacée par votre proposition directe.';
        }
        t.lastSponsor = s.day;
        t.sponsors.push(x);
        return true;
    }
    if (a.type === 'commercial-counter') {
        const x = t.sponsors.find(x => x.id === a.id);
        if (!x || !['offered', 'counter'].includes(x.status) || s.day > x.expires) throw Error('Offre indisponible');
        if ((x.negotiationRounds ?? 0) >= 3) throw Error('Trois contre-propositions maximum');
        const requested = int(a.amount, 100, 2_000_000), months = int(a.months, 3, 24);
        if (a.manufacturing !== undefined) {
            const plan = manufacturingPackage(a.manufacturing);
            if (plan !== 'standard' && (brandFor(s, x.brandId)?.category !== 'Équipementier' || x.kind === 'facility')) throw Error('Équipementier requis');
            x.manufacturing = plan;
        }
        if (a.winRate !== undefined) x.minWinRate = int(a.winRate, 0, 100) / 100;
        if (a.mediaTarget !== undefined) x.mediaTarget = int(a.mediaTarget, 0, 60);
        if (a.growthTarget !== undefined) x.target = Math.round(s.fans * (1 + int(a.growthTarget, 0, 100) / 100));
        x.negotiationRounds = (x.negotiationRounds ?? 0) + 1;
        x.requested = requested;
        x.months = months;
        x.quote = false;
        x.ready = s.day + 2;
        x.expires = Math.max(x.ready + treasuryPolicy.offerDays, (t.sponsors.find(y => y.id === x.renewalOf)?.end ?? 0) + 14);
        x.status = 'pending';
        x.reason = 'Contre-proposition transmise. Réponse dans deux jours.';
        return true;
    }
    if (a.type === 'commercial-confirm' || a.type === 'commercial-cancel') {
        const x = t.sponsors.find(x => x.id === a.id);
        if (!x) throw Error('Dossier inconnu');
        if (a.type === 'commercial-cancel') {
            if (!open(x.status)) throw Error('Contrat non annulable');
            x.status = 'cancelled';
            return true;
        }
        if (!['offered', 'counter'].includes(x.status) || s.day > x.expires) throw Error('Offre indisponible');
        const brand = brandFor(s, x.brandId);
        if (!brand) throw Error('Marque indisponible');
        const reason = sponsorAudienceReason(s, brand, x.kind);
        if (reason) throw Error(reason);
        if (x.renewalOf && (t.sponsors.find(y => y.id === x.renewalOf)?.end ?? 0) > s.day) throw Error('Le contrat actuel doit arriver à son terme');
        assertSponsorCompatible(s, x);
        if (x.scope !== 'club' && !s.divisions.some(d => d.id === x.scope) || x.kind === 'facility' && !facilityBuilt(s, x.facility ?? -1)) throw Error('Actif indisponible');
        x.status = 'active';
        x.start = s.day;
        x.end = s.day + x.months * 30;
        x.nextDue = s.day + 30;
        if (x.minWinRate !== undefined) {
            const r = results(s, x);
            x.mediaStart = t.marketing!.totalMedia;
            x.winsStart = r.wins;
            x.lossesStart = r.losses;
            x.nextReview = s.day + 30;
            x.breaches = 0;
        }
        notify(s, 'Partenariat signé', `${money(x.monthly)} par mois pendant ${x.months} mois. Objectif d’audience : ${x.target.toLocaleString('fr-FR')} supporters.`);
        return true;
    }
    throw Error('Action financière inconnue');
}
export function tickTreasury(s: State) {
    if (s.director?.status === 'unemployed') return;
    setupTreasury(s);
    syncAudience(s);
    const t = s.treasury!;
    for (const l of t.loans) {
        if (l.status === 'pending' && s.day >= l.ready) {
            const f = financeForecast(s), b = banks.find(x => x.id === l.bankId)!;
            const surplus = Math.max(0, f.income - f.expenses);
            const cap = Math.min(bankCap(b, l.country ?? s.country), Math.max(0, Math.floor(Math.max(100000, s.cash * 2 + f.income * 18 + s.fans * 10) - debtBalance(s))), Math.floor(surplus * l.months * .7));
            l.amount = Math.min(l.requested, cap);
            l.payment = monthlyPayment(l.amount, l.rate, l.months);
            l.status = s.cash < 0 || l.amount < 5000 ? 'refused' : l.amount === l.requested ? 'offered' : 'counter';
            l.reason = l.status === 'refused' ? 'Les revenus récurrents ne couvrent pas les charges et une mensualité supplémentaire.' : `La banque propose ${money(l.amount)} sur ${l.months} mois à ${l.rate} % annuel (${money(l.payment)}/mois).`;
            notify(s, 'Réponse bancaire', l.reason);
        }
        if (['offered', 'counter'].includes(l.status) && s.day > l.expires) l.status = 'expired';
        if (l.status === 'active' && s.day >= l.nextDue) {
            const interest = Math.round(l.balance * l.rate / 1200), payment = l.remaining <= 1 ? l.balance + interest : Math.min(l.payment, l.balance + interest);
            entry(s, 'Échéance bancaire ' + l.id, -payment);
            l.paidInterest += interest;
            l.balance = Math.max(0, l.balance + interest - payment);
            l.remaining--;
            l.nextDue += 30;
            if (!l.balance) {
                l.status = 'repaid';
                notify(s, 'Crédit remboursé', 'Votre crédit ' + l.id + ' est entièrement remboursé.');
            }
        }
    }
    for (const x of t.sponsors) {
        if (x.status === 'pending' && s.day >= x.ready) {
            const b = brandFor(s, x.brandId);
            if (!b) {
                x.status = 'refused';
                x.reason = 'Marque indisponible.';
                continue;
            }
            const ceiling = sponsorBudget(s, b, x);
            x.negotiationCap = ceiling;
            const refusal = sponsorAudienceReason(s, b, x.kind);
            x.monthly = refusal ? 0 : x.quote ? ceiling : Math.min(x.requested, ceiling);
            x.status = refusal ? 'refused' : (x.quote || x.monthly === x.requested) ? 'offered' : 'counter';
            x.reason = refusal || `Le partenaire propose ${money(x.monthly)} par mois, pendant ${x.months} mois. Marché : ${marketName(x.market ?? 'GLOBAL')}.${x.kind === 'naming' ? ' Droits de naming inclus.' : x.kind === 'facility' ? ' Droits de naming de l’infrastructure inclus.' : ''}`;
            notify(s, 'Réponse commerciale — ' + b.name, x.reason);
        }
        if (['offered', 'counter'].includes(x.status) && s.day > x.expires) x.status = 'expired';
        if (x.status === 'active') {
            if (x.scope !== 'club' && !s.divisions.some(d => d.id === x.scope) || x.kind === 'facility' && !facilityBuilt(s, x.facility ?? -1)) {
                x.status = 'cancelled';
                x.reason = 'Actif ou division fermé';
                notify(s, 'Rupture de partenariat', x.reason);
            } else reviewSponsor(s, x);
        }
        if (x.status === 'active' && s.day >= x.nextDue) {
            entry(s, (x.kind === 'naming' || x.kind === 'facility' ? 'Naming ' : 'Partenariat ') + (brandFor(s, x.brandId)?.name ?? x.brandId), x.monthly);
            x.paid += x.monthly;
            x.nextDue += 30;
            if (s.day >= x.end) {
                x.status = 'expired';
                notify(s, 'Fin de partenariat', s.fans >= x.target ? 'Objectif d’audience atteint : vous pouvez négocier un nouveau contrat.' : 'Objectif d’audience non atteint. Le contrat arrive à son terme.');
                if (x.kind === 'naming' || x.kind === 'facility') notify(s, 'Fin du naming', 'Les droits de naming sont terminés ; le nom historique est restauré.');
            }
        }
    }
    if (s.day >= 7 && s.day % 14 === 0 && s.day >= (t.lastInbound ?? -1000) + 28 && s.divisions.length) {
        t.lastInbound = s.day;
        prospectOffers(s, 'inbound');
    }
    tickMarketing(s);
    tickCommercialGrowth(s);
    if (s.day % 7 === 0) t.cashHistory.push({ day: s.day, cash: s.cash, debt: debtBalance(s) });
    if (s.cash < 0) {
        t.crisisSince ??= s.day;
        if (s.day - t.lastWarning >= 14) {
            t.lastWarning = s.day;
            notify(s, 'Alerte de trésorerie', `Votre compte présente un découvert de ${money(-s.cash)}. Réduisez les charges, négociez un financement ou développez les revenus récurrents.`);
        }
    } else if (t.crisisSince !== null) {
        t.crisisSince = null;
        notify(s, 'Retour à l’équilibre', 'Votre trésorerie est de nouveau positive.');
    }
}

function prospectOffers(s: State, origin: 'tender' | 'inbound', market = subregionFor(s.country)?.id ?? 'GLOBAL', category = 'ALL') {
    const t = s.treasury!;
    const active = t.sponsors.filter(x => x.status === 'active' && x.end > s.day).length;
    if (origin === 'inbound' && active >= 5) return 0;
    const available = 30 - t.sponsors.filter(x => open(x.status) && x.expires >= s.day).length;
    if (available <= 0) return 0;
    const candidates = allBrands(s).filter(b => (category === 'ALL' || b.category === category) && b.minFans <= s.fans && brandAvailableInMarket(b, market) && !t.sponsors.some(x => x.brandId === b.id && (open(x.status) || x.status === 'active' || x.ready > s.day - 30))).sort((a, b) => {
        const score = (id: string) => {
            let h = s.day;
            for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
            return h >>> 0;
        };
        return score(a.id) - score(b.id);
    });
    let n = 0;
    for (const b of candidates) {
        if (n >= Math.min(available, origin === 'tender' ? 3 : 1)) break;
        const monthly = Math.max(100, Math.round(sponsorBudget(s, b, { kind: 'standard', market, scope: 'club', tier: 'secondary' }) * .8));
        const x: Sponsor = {
            id: 'sponsor-' + t.sponsors.length,
            brandId: b.id,
            origin,
            kind: 'standard',
            scope: 'club',
            tier: 'secondary',
            market,
            requested: monthly,
            monthly: 0,
            months: 6,
            target: s.fans,
            ready: s.day + 3,
            expires: s.day + 17,
            start: 0,
            end: 0,
            nextDue: 0,
            paid: 0,
            status: 'pending',
            reason: origin === 'tender' ? 'Appel d’offres transmis.' : 'La marque souhaite vous proposer un partenariat.'
        };
        if (sponsorConflict(s, x)) continue;
        t.sponsors.push(x);
        n++;
        if (origin === 'inbound') notify(s, 'Démarchage sponsor — ' + b.name, 'Une marque vous a contacté. Réponse commerciale dans 3 jours.');
    }
    return n;
}
