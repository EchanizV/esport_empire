import { debtBalance } from './treasury';
import type { State } from './engine';
import { financeForecast } from './finance';
import { queueMessage } from './messages';
import { commercialMarkets, validMarket, marketName } from './commercial-data';
import { subregionFor } from './geography';
import { leagueOf } from './ecosystem';

export const fundingPolicy = { responseDays: 5, offerDays: 14, cooldownDays: 60, maxAmount: 100_000_000, maxEquity: 7500 };
export const fundingPurposes = [
    'Acquisition de slot',
    'Recrutement et salaires',
    'Nouvelle division',
    'Infrastructures',
    'Développement commercial',
    'Redressement financier',
    'Expansion internationale'
];
export type Shareholder = {
    id: string;
    name: string;
    bps: number
};
export type FundingInvestor = {
    id: string;
    name: string;
    capacity: number;
    style: string;
    market?: string;
    profile?: number
};
export type FundingDeal = {
    id: string;
    kind: 'equity' | 'board';
    investorId: string;
    market?: string;
    purpose: string;
    teamId: string;
    plan: string;
    requested: number;
    equity: number;
    amount: number;
    share: number;
    created: number;
    ready: number;
    expires: number;
    status: 'pending' | 'offered' | 'counter' | 'refused' | 'funded' | 'cancelled' | 'expired';
    reason: string;
    fundedDay?: number
};
export type Funding = {
    shareholders: Shareholder[];
    investors: FundingInvestor[];
    boardRemaining: number;
    deals: FundingDeal[];
    lastRequest: number;
    totalRaised: number
};
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const euro = (n: number) => Math.round(n).toLocaleString('fr-FR') + ' €';
const integer = (n: unknown, min: number, max: number) => {
    if (typeof n !== 'number' || !Number.isSafeInteger(n) || n < min || n > max) throw Error('Montant ou pourcentage invalide');
    return n;
};
export function setupFunding(s: State) {
    if (s.funding) {
        enrichInvestors(s);
        return;
    }
    const scale = Math.max(25000, s.cash, s.fans * 20);
    s.funding = {
        shareholders: [
            {
                id: s.director?.role === 'owner' ? 'SELF' : 'BOARD',
                name: s.director?.role === 'owner' ? 'Vous' : 'Actionnaires historiques',
                bps: 10000
            }
        ],
        investors: [
            {
                id: 'seed',
                name: 'Aster Ventures',
                capacity: Math.min(5_000_000, Math.max(150_000, Math.round(scale * 2))),
                style: 'Développement de jeunes structures'
            },
            {
                id: 'growth',
                name: 'Horizon Sports Capital',
                capacity: Math.min(30_000_000, Math.max(500_000, Math.round(scale * 4))),
                style: 'Expansion et performance'
            },
            {
                id: 'strategic',
                name: 'Meridian Digital Partners',
                capacity: Math.min(80_000_000, Math.max(1_000_000, Math.round(scale * 7))),
                style: 'Projets internationaux'
            }
        ],
        boardRemaining: Math.min(50_000_000, Math.max(75000, Math.round(scale * 1.5))),
        deals: [],
        lastRequest: -1000,
        totalRaised: 0
    };
    enrichInvestors(s);
}
const investorNames: Record<string, string[]> = {
    EUW: ['Euroseed Partners', 'Continental Esport Capital', 'Atlantic Growth Fund'],
    EUNE: ['Nordic Arena Ventures', 'Baltic Digital Fund', 'Vistula Sports Capital'],
    CIS: ['Steppe Digital Ventures', 'Eurasia Growth Fund', 'Caspian Sports Partners'],
    MENA: ['Dune Ventures', 'Gulf Arena Capital', 'Crescent Digital Holdings'],
    SSA: ['Cape Gaming Ventures', 'Savanna Growth Capital', 'Ubuntu Digital Fund'],
    NA: ['Pacific Seed Capital', 'Northstar Sports Partners', 'Silicon Arena Fund'],
    LATAM: ['Andes Ventures', 'Azteca Digital Fund', 'Condor Sports Capital'],
    BR: ['Verde Ventures', 'Atlântico Esports Fund', 'Paulista Digital Holdings'],
    KR: ['Han River Ventures', 'Seoul Gaming Capital', 'Korea Arena Holdings'],
    CN: ['Jade Dragon Ventures', 'Shanghai Esports Capital', 'Pearl River Digital Holdings'],
    JP: ['Sakura Ventures', 'Tokyo Arena Capital', 'Fuji Digital Partners'],
    SEA: ['Mekong Ventures', 'ASEAN Arena Capital', 'Straits Digital Partners'],
    'SA-ASIA': ['Deccan Ventures', 'Mumbai Gaming Capital', 'Lotus Digital Holdings'],
    OCE: ['Tasman Ventures', 'Southern Cross Sports Fund', 'Pacific Digital Holdings']
};
function enrichInvestors(s: State) {
    const f = s.funding!;
    for (const i of f.investors) i.market ??= 'GLOBAL';
    for (const m of commercialMarkets.filter(m => m.id !== 'GLOBAL')) for (const [profile, name] of investorNames[m.id].entries()) {
        const id = 'invest-' + m.id.toLowerCase() + '-' + profile;
        if (!f.investors.some(i => i.id === id)) f.investors.push({
            id,
            name,
            market: m.id,
            profile,
            capacity: [750000, 8_000_000, 45_000_000][profile],
            style: ['Amorçage local', 'Développement du marché', 'Expansion stratégique'][profile]
        });
    }
}
export function fundingValuation(s: State) {
    const f = financeForecast(s);
    const roster = s.players.filter(p => p.club === 'SELF').reduce((n, p) => n + Math.min(p.buyout || 0, p.salary * 24), 0);
    const elite = s.divisions.reduce((n, d) => n + (leagueOf(d).tier === 1 ? Math.round((leagueOf(d).slotPrice ?? 0) * .6) : 0), 0);
    return Math.round(Math.max(25000, s.cash - debtBalance(s) + Math.max(0, roster) * .5 + s.fans * 12 + elite - f.deficit * 3));
}
function reply(s: State, d: FundingDeal) {
    const f = s.funding!, x = s.director!, forecast = financeForecast(s);
    const wins = s.divisions.reduce((n, t) => n + t.wins, 0), losses = s.divisions.reduce((n, t) => n + t.losses, 0), sport = wins + losses >= 3 ? wins / (wins + losses) * 100 : 50;
    const risk = forecast.available < forecast.required;
    const quality = clamp(x.reputation * .45 + x.trust * .35 + sport * .2 + (s.sponsor ? 5 : 0) - (risk ? 10 : 0), 0, 100);
    let amount = 0, share = 0;
    if (d.kind === 'board') {
        const recovery = d.purpose === 'Redressement financier';
        const support = quality >= 62 ? .85 : quality >= 45 ? .5 : recovery && quality >= 32 ? .25 : 0;
        const cap = Math.round(Math.max(25000, Math.max(0, s.cash) * .8, s.fans * 15, forecast.expenses * 6) * support);
        amount = Math.min(d.requested, f.boardRemaining, cap);
        if (amount < 5000 || x.trust < 25) {
            d.status = 'refused';
            d.reason = 'Le conseil refuse de mobiliser des fonds supplémentaires : confiance, capacité financière ou bilan insuffisants.';
            return;
        }
        d.reason = amount === d.requested ? 'Le conseil accepte le financement exceptionnel demandé.' : 'Le conseil ne peut couvrir la totalité du projet et propose une enveloppe réduite.';
    } else {
        const inv = f.investors.find(i => i.id === d.investorId)!;
        const valuation = fundingValuation(s);
        const appetite = inv.id === 'seed' ? 1 : inv.id === 'growth' ? (quality >= 48 ? 1 : .45) : inv.profile === 0 ? 1 : inv.profile === 1 ? (quality >= 48 ? 1 : .45) : (quality >= 63 && s.fans >= 1000 ? 1 : .25);
        const market = d.market ?? subregionFor(s.country)?.id ?? 'GLOBAL';
        const footprint = s.divisions.some(t => subregionFor(t.country)?.id === market) || subregionFor(s.country)?.id === market;
        const strategic = ['Expansion internationale', 'Nouvelle division', 'Acquisition de slot', 'Développement commercial'].includes(d.purpose);
        const foreign = inv.market !== 'GLOBAL' && !footprint;
        if (foreign && !strategic) {
            d.status = 'refused';
            d.reason = 'Le mandat régional exige un projet de développement sur son marché.';
            return;
        }
        const fit = foreign ? (quality >= 45 ? .8 : .35) : 1;
        amount = Math.min(d.requested, Math.floor(inv.capacity * appetite * fit));
        share = Math.max(d.equity, Math.ceil(amount / (valuation + amount) * 10000 * (risk ? 1.12 : 1)));
        if (share > fundingPolicy.maxEquity) {
            share = fundingPolicy.maxEquity;
            amount = Math.min(amount, Math.floor(valuation * share / (10000 - share) / (risk ? 1.2 : 1)));
        }
        if (quality < 25 || amount < 5000) {
            d.status = 'refused';
            d.reason = 'L’investisseur ne souhaite pas donner suite au dossier : le risque ou la taille du projet ne correspond pas à son mandat.';
            return;
        }
        d.reason = amount === d.requested && share === d.equity ? 'L’investisseur accepte les conditions proposées.' : 'L’investisseur propose de revoir le montant ou sa participation au capital.';
    }
    d.amount = amount;
    d.share = share;
    d.status = amount === d.requested && share === d.equity ? 'offered' : 'counter';
    d.expires = s.day + fundingPolicy.offerDays;
}
function notify(s: State, d: FundingDeal) {
    const sender = d.kind === 'board' ? 'Conseil de direction' : s.funding!.investors.find(i => i.id === d.investorId)?.name ?? 'Investisseur';
    const detail = d.reason + '\n\nProjet : ' + d.purpose + ' — ' + marketName(d.market ?? 'GLOBAL') + '. Demande : ' + euro(d.requested) + '.' + (d.amount ? ' Montant proposé : ' + euro(d.amount) + '.' : '') + (d.share ? ' Nouvelles parts émises : ' + (d.share / 100).toFixed(2) + ' %.' : '');
    queueMessage(s, 'Financement ' + d.id + ' — ' + d.status, { kind: 'funding-reply', club: sender, league: d.purpose, reply: detail });
}
function dilute(f: Funding, id: string, name: string, bps: number) {
    const factor = (10000 - bps) / 10000;
    const next = f.shareholders.map(h => ({ ...h, bps: Math.floor(h.bps * factor) }));
    let remainder = 10000 - bps - next.reduce((n, h) => n + h.bps, 0);
    for (const h of next) {
        if (remainder <= 0) break;
        h.bps++;
        remainder--;
    }
    const existing = next.find(h => h.id === id);
    if (existing) existing.bps += bps;
    else next.push({ id, name, bps });
    f.shareholders = next.filter(h => h.bps > 0);
}
export function fundingAction(s: State, a: any) {
    if (!['funding-request', 'funding-accept', 'funding-cancel'].includes(a.type)) return false;
    setupFunding(s);
    const f = s.funding!, x = s.director!;
    if (x.status !== 'employed') throw Error('Aucun mandat actif');
    if (a.type === 'funding-request') {
        if (f.deals.some(d => ['pending', 'offered', 'counter'].includes(d.status))) throw Error('Un dossier de financement est déjà ouvert');
        if (s.day < f.lastRequest + fundingPolicy.cooldownDays) throw Error('Nouvelle demande possible au jour ' + (f.lastRequest + fundingPolicy.cooldownDays));
        const kind = x.role === 'owner' ? 'equity' : 'board';
        const requested = integer(a.amount, 5000, fundingPolicy.maxAmount);
        const equity = kind === 'equity' ? integer(a.equity, 100, fundingPolicy.maxEquity) : 0;
        const inv = kind === 'equity' ? f.investors.find(i => i.id === a.investorId) : undefined;
        if (kind === 'equity' && (!inv || inv.capacity < 5000)) throw Error('Investisseur indisponible');
        if (kind === 'board' && f.boardRemaining < 5000) throw Error('Enveloppe des actionnaires épuisée');
        if (!fundingPurposes.includes(a.purpose)) throw Error('Objet de financement invalide');
        const market = a.market ?? subregionFor(s.country)?.id ?? 'GLOBAL';
        if (!validMarket(market)) throw Error('Marché cible invalide');
        if (inv && inv.market !== 'GLOBAL' && inv.market !== market) throw Error('Cet investisseur ne couvre pas le marché cible');
        const teamId = typeof a.teamId === 'string' ? a.teamId : '';
        if (teamId && !s.divisions.some(d => d.id === teamId)) throw Error('Division inconnue');
        const plan = typeof a.plan === 'string' ? a.plan.trim() : '';
        if (plan.length < 10 || plan.length > 1000) throw Error('Présentez un projet de 10 à 1 000 caractères');
        f.deals.push({
            id: 'fund-' + (f.deals.length + 1),
            kind,
            investorId: inv?.id ?? 'BOARD',
            purpose: a.purpose,
            market,
            teamId,
            plan,
            requested,
            equity,
            amount: 0,
            share: 0,
            created: s.day,
            ready: s.day + fundingPolicy.responseDays,
            expires: 0,
            status: 'pending',
            reason: 'Dossier transmis. Réponse attendue dans cinq jours.'
        });
        f.lastRequest = s.day;
        return true;
    }
    const d = f.deals.find(d => d.id === a.id);
    if (!d) throw Error('Dossier inconnu');
    if (a.type === 'funding-cancel') {
        if (!['pending', 'offered', 'counter'].includes(d.status)) throw Error('Dossier clos');
        d.status = 'cancelled';
        return true;
    }
    if (!['offered', 'counter'].includes(d.status) || s.day > d.expires) throw Error('Offre indisponible ou expirée');
    if ((d.kind === 'equity') !== (x.role === 'owner')) throw Error('Statut de gouvernance modifié');
    if (d.kind === 'equity') {
        const inv = f.investors.find(i => i.id === d.investorId)!;
        if (inv.capacity < d.amount) throw Error('Financement indisponible');
        dilute(f, inv.id, inv.name, d.share);
        inv.capacity -= d.amount;
        if ((f.shareholders.find(h => h.id === 'SELF')?.bps ?? 0) <= 5000) {
            x.role = 'director';
            x.contract = { club: s.name, start: s.day, end: s.day + 365, renewal: 'pending' };
            d.reason += ' Vous perdez le contrôle majoritaire et devenez dirigeant soumis au conseil.';
        }
    }
    else {
        if (f.boardRemaining < d.amount) throw Error('Enveloppe épuisée');
        f.boardRemaining -= d.amount;
    }
    s.cash += d.amount;
    x.baselineCash += d.amount;
    f.totalRaised += d.amount;
    d.status = 'funded';
    d.fundedDay = s.day;
    s.ledger.unshift({
        day: s.day,
        label: (d.kind === 'equity' ? 'Levée de fonds' : 'Apport des actionnaires') + ' — ' + d.purpose,
        amount: d.amount
    });
    d.reason += ' Fonds versés sur le compte de l’organisation.';
    notify(s, d);
    return true;
}
export function tickFunding(s: State) {
    if (s.director?.status !== 'employed') return;
    setupFunding(s);
    for (const d of s.funding!.deals) {
        if (d.status === 'pending' && s.day >= d.ready) {
            reply(s, d);
            notify(s, d);
        } else if (['offered', 'counter'].includes(d.status) && s.day > d.expires) {
            d.status = 'expired';
            d.reason = 'La proposition a expiré.';
            notify(s, d);
        }
    }
}
