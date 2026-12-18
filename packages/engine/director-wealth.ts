import { contractTerms } from './director';
import type { State } from './engine';
import type { Shareholder } from './funding';
import { fundingValuation } from './funding';
import { country } from './ecosystem';
import { queueMessage } from './messages';
import { financeForecast } from './finance';
export const wealthPolicy = { maxGrant: 300, maxGranted: 1000, minimumReviews: 4, minimumTrust: 90, minimumScore: 85, saleCooldown: 90 };
export type Holding = {
    key: string;
    club: string;
    country: string;
    teamIds: string[];
    shareholders: Shareholder[];
    granted: number;
    locked?: boolean;
    lastSale: number;
    valuation: number
};
export type PersonalWealth = {
    cash: number;
    earned: number;
    accrued: number;
    payDays: number;
    currentKey?: string;
    holdings: Holding[];
    transactions: {
        day: number;
        club: string;
        label: string;
        amount: number;
        bps?: number
    }[];
    sale?: {
        seller: string;
        bps: number;
        price: number;
        plan?: string;
        status: 'offered' | 'refused' | 'accepted' | 'cancelled';
        reason: string;
        expires: number
    }
};
export const baseDirectorSalary = (cash: number, cc: string) => Math.round(Math.max(300, Math.min(18000, Math.max(500, Math.max(0, cash) * .001) * (country(cc)?.cost ?? 1))) / 50) * 50;
const euro = (n: number) => Math.round(n).toLocaleString('fr-FR') + ' €';
const pct = (n: number) => (n / 100).toFixed(2) + ' %';
function integer(v: unknown, min: number, max: number) {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) throw Error('Montant ou pourcentage invalide');
    return v;
}
export function setupWealth(s: State) {
    const x = s.director!;
    x.wealth ??= { cash: 0, earned: 0, accrued: 0, payDays: 0, holdings: [], transactions: [] };
    if (x.contract) x.contract.salary ??= baseDirectorSalary(s.cash, s.country);
}
export function holding(s: State) {
    setupWealth(s);
    const w = s.director!.wealth!;
    if (s.director!.status !== 'employed' || !s.funding) return undefined;
    let h = w.holdings.find(h => h.key === w.currentKey);
    if (!h) {
        h = {
            key: 'holding-' + (w.holdings.length + 1),
            club: s.name,
            country: s.country,
            teamIds: [],
            shareholders: structuredClone(s.funding.shareholders),
            granted: 0,
            lastSale: -1000,
            valuation: 0
        };
        w.holdings.push(h);
        w.currentKey = h.key;
    }
    if ((s.funding.shareholders.find(a => a.id === 'SELF')?.bps ?? 0) >= wealthPolicy.maxGranted) h.locked = true;
    return h;
}
export function archiveWealth(s: State) {
    setupWealth(s);
    const w = s.director!.wealth!, h = w.holdings.find(h => h.key === w.currentKey);
    if (h && s.funding) {
        if ((s.funding!.shareholders.find(a => a.id === 'SELF')?.bps ?? 0) >= wealthPolicy.maxGranted) h.locked = true;
        h.shareholders = structuredClone(s.funding!.shareholders);
        h.teamIds = [...new Set([...h.teamIds, ...s.divisions.map(d => d.id)])];
        h.valuation = fundingValuation(s);
    }
    delete w.currentKey;
    delete w.sale;
}
export function restoreWealth(s: State, clubId: string) {
    setupWealth(s);
    const w = s.director!.wealth!, h = w.holdings.find(h => h.teamIds.includes(clubId));
    if (h) {
        w.currentKey = h.key;
        s.funding!.shareholders = structuredClone(h.shareholders);
    } else delete w.currentKey;
    delete w.sale;
    holding(s);
}
export function initialSalary(s: State, requested: unknown) {
    setupWealth(s);
    const c = s.director!.contract;
    if (!c || requested === undefined) return;
    const base = c.salary!;
    const ask = integer(requested, 0, 100000);
    if (ask < Math.ceil(base * .8) || ask > Math.floor(base * 1.1)) throw Error('Le conseil accepte un salaire initial compris entre 80 % et 110 % de son offre.');
    c.salary = ask;
}
export function directorSalary(s: State) {
    return s.director?.status === 'employed' && s.director.role === 'director' ? s.director.contract?.salary ?? 0 : 0;
}
export function settlePay(s: State) {
    setupWealth(s);
    const w = s.director!.wealth!, amount = Math.round(w.accrued);
    w.accrued = 0;
    w.payDays = 0;
    if (!amount) return;
    s.cash -= amount;
    s.ledger.unshift({ day: s.day, label: 'Rémunération du directeur général', amount: -amount });
    w.cash += amount;
    w.earned += amount;
    w.transactions.unshift({ day: s.day, club: s.name, label: 'Salaire du dirigeant', amount });
}
export function tickPay(s: State) {
    setupWealth(s);
    const w = s.director!.wealth!, salary = directorSalary(s);
    if (!salary) return;
    w.accrued += salary / 30;
    w.payDays++;
    if (w.payDays >= 30) settlePay(s);
}
function performance(s: State) {
    const x = s.director!, c = x.contract;
    const rs = x.reviews.filter(r => r.club === s.name && r.day >= (c?.start ?? x.started) && r.day <= s.day);
    const avg = rs.length ? rs.reduce((n, r) => n + r.score, 0) / rs.length : 0;
    const wins = rs.reduce((n, r) => n + r.wins, 0), losses = rs.reduce((n, r) => n + r.losses, 0);
    const successful = wins + losses >= 12 && wins / (wins + losses) * 100 >= x.target + 8;
    return { avg, count: rs.length, successful };
}
export function grantLimit(s: State) {
    const x = s.director!, h = holding(s);
    if (!h || h.locked || x.role !== 'director' || x.status !== 'employed') return 0;
    const p = performance(s), own = s.funding!.shareholders.find(h => h.id === 'SELF')?.bps ?? 0;
    const other = 10000 - own;
    if (x.trust < wealthPolicy.minimumTrust || x.reputation < 80 || p.avg < wealthPolicy.minimumScore || p.count < wealthPolicy.minimumReviews || !p.successful || x.warnings || s.cash < 0 || !financeForecast(s).sustainable) return 0;
    const quality = p.avg >= 95 && x.trust >= 98 && x.reputation >= 90 ? 300 : p.avg >= 90 && x.trust >= 95 ? 200 : 100;
    return Math.max(0, Math.min(quality, wealthPolicy.maxGrant, wealthPolicy.maxGranted - h.granted, wealthPolicy.maxGranted - own, other));
}
function transfer(s: State, seller: Shareholder, bps: number) {
    const f = s.funding!;
    if (seller.id === 'SELF' || seller.bps < bps) throw Error('Parts indisponibles');
    seller.bps -= bps;
    const self = f.shareholders.find(h => h.id === 'SELF');
    if (self) self.bps += bps;
    else f.shareholders.push({ id: 'SELF', name: 'Vous', bps });
    f.shareholders = f.shareholders.filter(h => h.bps > 0);
}
export function applyGrant(s: State, bps: number) {
    if (!bps) return;
    const h = holding(s)!;
    const own = s.funding!.shareholders.find(a => a.id === 'SELF')?.bps ?? 0;
    if (bps > wealthPolicy.maxGrant || h.granted + bps > wealthPolicy.maxGranted || own + bps > wealthPolicy.maxGranted) throw Error('Plafond des parts contractuelles atteint');
    let left = bps;
    for (const a of [...s.funding!.shareholders].filter(a => a.id !== 'SELF').sort((a, b) => b.bps - a.bps)) {
        const n = Math.min(left, a.bps);
        if (n) transfer(s, a, n);
        left -= n;
        if (!left) break;
    }
    h.granted += bps;
    if (own + bps >= wealthPolicy.maxGranted || h.granted >= wealthPolicy.maxGranted) h.locked = true;
    s.director!.wealth!.transactions.unshift({ day: s.day, club: s.name, label: 'Parts attribuées au renouvellement', amount: 0, bps });
}
export function negotiateRenewal(s: State, a: any) {
    const x = s.director!, c = x.contract!;
    if (x.status !== 'employed' || x.role !== 'director' || !c || c.renewal !== 'offered' || s.day >= c.end) throw Error('Aucune prolongation disponible');
    if (c.negotiated) throw Error('Une seule renégociation par prolongation');
    const salary = integer(a.salary, 1, 100000), bps = integer(a.bps ?? 0, 0, wealthPolicy.maxGrant);
    const base = c.salary!, p = performance(s), max = Math.min(100000, Math.floor(base * (p.avg >= 85 && x.trust >= 90 ? 1.25 : p.avg >= 70 ? 1.12 : 1.05)));
    const limit = grantLimit(s);
    const approvedSalary = Math.min(salary, max);
    const increase = Math.max(0, approvedSalary - base);
    const f = financeForecast(s);
    const terms = contractTerms(s, { ...a, salary: approvedSalary, objective: a.objective ?? x.target }, approvedSalary, p.avg >= 85 && x.trust >= 90 ? 3 : p.avg >= 70 ? 2 : 1);
    if (terms.objective < x.target || terms.bonus > approvedSalary * (p.avg >= 85 ? 3 : 1) || terms.severance > (p.avg >= 85 ? 3 : 1) || terms.autoTitle && p.avg < 85) throw Error('Clauses demandées hors mandat');
    const additional = 7 * increase + Math.ceil(terms.bonus * 7 / 12) + terms.severance * approvedSalary;
    const sustainable = s.cash >= 0 && (additional === 0 || f.available >= f.required + additional);
    c.negotiated = true;
    c.nextSalary = sustainable ? approvedSalary : base;
    c.nextEquity = Math.min(bps, limit);
    if (!sustainable) c.nextEquity = 0;
    c.nextTerms = {
        ...terms,
        salary: c.nextSalary,
        bonus: sustainable ? terms.bonus : 0,
        autoTitle: sustainable && terms.autoTitle,
        severance: sustainable ? terms.severance : 0
    };
    c.reason = `Contre-proposition du conseil : ${euro(c.nextSalary)}/mois, ${pct(c.nextEquity)} du capital à la prise d’effet. ` + (bps > limit ? 'Attribution réduite ou refusée : résultats exceptionnels, solidité financière et plafonds requis. ' : '') + (salary > max || !sustainable ? 'Le salaire demandé dépasse les conditions acceptables.' : '');
    queueMessage(s, 'Conditions de prolongation — ' + s.name, { kind: 'director-contract', club: s.name, league: 'Négociation', reply: c.reason });
}
export function salePrice(s: State, bps: number) {
    return Math.ceil(fundingValuation(s) * bps / 10000 * 1.35);
}
export function wealthAction(s: State, a: any) {
    if (!['director-renegotiate', 'director-share-offer', 'director-share-accept', 'director-share-cancel'].includes(a.type)) return false;
    setupWealth(s);
    if (a.type === 'director-renegotiate') {
        negotiateRenewal(s, a);
        return true;
    }
    const x = s.director!, w = x.wealth!;
    if (x.status !== 'employed' || !s.funding) throw Error('Aucun mandat actif');
    const h = holding(s)!;
    if (a.type === 'director-share-offer') {
        if ((x.contract?.renewal === 'signed' || x.contract?.renewal === 'offered') && x.contract.nextEquity) throw Error('Attendez l’attribution des parts contractuelles');
        if (w.sale?.status === 'offered' && s.day <= w.sale.expires) throw Error('Une offre est déjà ouverte');
        if (s.day < h.lastSale + wealthPolicy.saleCooldown) throw Error('Nouvelle négociation possible au jour ' + (h.lastSale + wealthPolicy.saleCooldown));
        const seller = s.funding.shareholders.find(h => h.id === a.seller && h.id !== 'SELF');
        if (!seller) throw Error('Actionnaire inconnu');
        const bps = integer(a.bps, 1, seller.bps), price = integer(a.price, 1, 1_000_000_000);
        if (price > w.cash) throw Error('Patrimoine personnel insuffisant');
        const plan = typeof a.plan === 'string' ? a.plan.trim() : '';
        if (plan.length < 30 || plan.length > 1000) throw Error('Présentez un projet de 30 à 1 000 caractères');
        const p = performance(s), minimum = salePrice(s, bps), control = (s.funding.shareholders.find(a => a.id === 'SELF')?.bps ?? 0) + bps > 5000;
        const sellerControl = seller.bps > 5000 && seller.bps - bps <= 5000;
        const hard = control || sellerControl;
        const acceptable = x.trust >= (hard ? 98 : 90) && x.reputation >= (hard ? 98 : 88) && p.avg >= (hard ? 95 : 85) && p.count >= wealthPolicy.minimumReviews && p.successful && !x.warnings && s.cash >= 0 && financeForecast(s).sustainable && price >= minimum * (hard ? 1.5 : 1);
        h.lastSale = s.day;
        w.sale = {
            seller: seller.id,
            bps,
            price,
            plan,
            status: acceptable ? 'offered' : 'refused',
            reason: acceptable ? 'L’actionnaire accepte le prix et le projet. Confirmez le transfert sur vos fonds personnels.' : 'L’actionnaire refuse : prix, résultats, confiance, réputation ou transfert du contrôle insuffisants.',
            expires: s.day + 14
        };
        queueMessage(s, 'Rachat de parts — ' + seller.name, { kind: 'director-contract', club: s.name, league: 'Actionnariat', reply: w.sale.reason });
        return true;
    }
    const o = w.sale;
    if (!o || o.status !== 'offered') throw Error('Aucune offre de cession disponible');
    if (a.type === 'director-share-cancel') {
        o.status = 'cancelled';
        return true;
    }
    if (a.confirm !== true || s.day > o.expires) throw Error('Offre expirée ou confirmation manquante');
    const seller = s.funding.shareholders.find(a => a.id === o.seller);
    if (!seller || seller.bps < o.bps || w.cash < o.price || o.price < salePrice(s, o.bps) * (((s.funding.shareholders.find(a => a.id === 'SELF')?.bps ?? 0) + o.bps > 5000 || seller.bps > 5000 && seller.bps - o.bps <= 5000) ? 1.5 : 1)) throw Error('Conditions de cession modifiées');
    if ((x.contract?.renewal === 'signed' || x.contract?.renewal === 'offered') && x.contract.nextEquity) throw Error('Attendez l’attribution des parts contractuelles');
    transfer(s, seller, o.bps);
    if ((s.funding.shareholders.find(a => a.id === 'SELF')?.bps ?? 0) >= wealthPolicy.maxGranted) h.locked = true;
    w.cash -= o.price;
    w.transactions.unshift({ day: s.day, club: s.name, label: 'Rachat de parts — ' + seller.name, amount: -o.price, bps: o.bps });
    o.status = 'accepted';
    h.shareholders = structuredClone(s.funding.shareholders);
    if ((s.funding.shareholders.find(a => a.id === 'SELF')?.bps ?? 0) > 5000 && x.role === 'director') {
        settlePay(s);
        if (x.contract) {
            (x.contractHistory ??= []).push({ ...x.contract, closed: s.day, outcome: 'control' });
            delete x.contract;
        }
        x.role = 'owner';
        queueMessage(s, 'Contrôle majoritaire — ' + s.name, {
            kind: 'director-contract',
            club: s.name,
            league: 'Actionnariat',
            reply: 'Vous détenez désormais la majorité. Le mandat salarié prend fin et vous dirigez le club en tant que propriétaire.'
        });
    }
    return true;
}
