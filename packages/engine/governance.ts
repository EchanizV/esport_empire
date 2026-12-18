import type { State } from './engine';
import type { Shareholder } from './funding';
import { fundingValuation } from './funding';
import { financeForecast } from './finance';
import { holding, setupWealth } from './director-wealth';
import { queueMessage } from './messages';
import { findLeague } from './ecosystem';
export type Motion = {
    id: string;
    club: string;
    key: string;
    kind: 'dividend' | 'pact';
    amount: number;
    ready: number;
    day: number;
    status: 'pending' | 'passed' | 'rejected' | 'cancelled';
    votes: {
        name: string;
        bps: number;
        yes: boolean
    }[];
    reason: string
};
export type Governance = {
    motions: Motion[];
    lastDividend: Record<string, number>;
    pacts: Record<string, boolean>;
    holdingName?: string
};
export const governancePolicy = { notice: 7, dividendCooldown: 365, maxDistribution: .5 };
export function governance(s: State) {
    return s.director!.governance ??= { motions: [], lastDividend: {}, pacts: {} };
}
export function shareholderProfile(h: Shareholder) {
    const n = Array.from(h.id).reduce((a, c) => a + c.charCodeAt(0), 0);
    return { ambition: ['Croissance', 'Résultats sportifs', 'Rendement financier', 'Stabilité'][n % 4], patience: 45 + n % 46 };
}
function integer(x: any, min: number, max: number) {
    if (!Number.isSafeInteger(x) || x < min || x > max) throw Error('Montant ou pourcentage invalide');
    return x as number;
}
function mail(s: State, msg: string) {
    queueMessage(s, 'Conseil d’administration — ' + s.name, { kind: 'board-review', club: s.name, league: 'Gouvernance', reply: msg });
}
function privateIncome(s: State, amount: number, label: string, club: string, bps?: number) {
    const w = s.director!.wealth!;
    w.cash += amount;
    w.transactions.unshift({ day: s.day, club, label, amount, bps });
}
export function dividendCapacity(s: State, key: string) {
    const last = s.director!.governance?.lastDividend[key] ?? s.director!.started;
    const profit = s.ledger.filter(l => l.day > last && !/^(Levée de fonds|Apport des actionnaires|Versement du crédit)/.test(l.label)).reduce((n, l) => n + l.amount, 0);
    const f = financeForecast(s);
    return Math.max(0, Math.floor(Math.min(profit * governancePolicy.maxDistribution, f.available - f.required)));
}
export function tickGovernance(s: State) {
    const x = s.director!, g = governance(s);
    for (const m of g.motions.filter(m => m.status === 'pending' && s.day >= m.ready)) {
        if (x.status !== 'employed' || x.wealth?.currentKey !== m.key || !s.funding) {
            m.status = 'cancelled';
            m.reason = 'Mandat terminé';
            continue;
        }
        const healthy = financeForecast(s).sustainable;
        const allowed = m.kind === 'pact' || (s.day >= (g.lastDividend[m.key] ?? x.started) + 365 && m.amount <= dividendCapacity(s, m.key));
        m.votes = s.funding.shareholders.map(h => {
            const p = shareholderProfile(h);
            const yes = h.id === 'SELF' ? true : m.kind === 'pact' ? x.trust >= 65 && p.ambition !== 'Croissance' : healthy && x.trust >= 55 && (p.ambition === 'Rendement financier' || x.trust >= p.patience);
            return { name: h.name, bps: h.bps, yes };
        });
        const yes = m.votes.filter(v => v.yes).reduce((n, v) => n + v.bps, 0);
        m.status = allowed && yes >= (m.kind === 'pact' ? 7500 : 5001) ? 'passed' : 'rejected';
        m.reason = `${yes / 100} % des droits de vote favorables. ` + (m.status === 'passed' ? 'Résolution adoptée.' : 'Résolution refusée : majorité ou capacité financière insuffisante.');
        if (m.status === 'passed') {
            if (m.kind === 'pact') g.pacts[m.key] = true;
            else {
                const own = s.funding.shareholders.find(h => h.id === 'SELF')?.bps ?? 0;
                s.cash -= m.amount;
                s.ledger.unshift({ day: s.day, label: 'Distribution de dividendes', amount: -m.amount });
                x.baselineCash -= m.amount;
                privateIncome(s, Math.floor(m.amount * own / 10000), 'Dividendes', s.name);
                g.lastDividend[m.key] = s.day;
            }
        }
        mail(s, m.reason);
    }
}
export function governanceAction(s: State, a: any) {
    if (!['board-individualize', 'board-motion', 'portfolio-sell', 'portfolio-invest', 'holding-create'].includes(a.type)) return false;
    setupWealth(s);
    const x = s.director!, w = x.wealth!, g = governance(s);
    if (a.type === 'holding-create') {
        const name = typeof a.name === 'string' ? a.name.trim() : '';
        if (name.length < 3 || name.length > 60 || g.holdingName) throw Error('Nom de holding invalide ou holding déjà créée');
        g.holdingName = name;
        return true;
    }
    if (a.type === 'portfolio-invest') {
        const c = s.world!.clubs.find(c => c.id === a.id && c.active);
        if (!c) throw Error('Organisation indisponible');
        if (w.holdings.some(h => h.teamIds.includes(c.id))) throw Error('Participation déjà enregistrée : acquisition supplémentaire non disponible');
        const bps = integer(a.bps, 100, 4900), price = integer(a.price, 1, 1_000_000_000);
        const l = findLeague(c.league, c.game, c.country);
        const valuation = Math.round(Math.max(25000, c.cash + c.reputation * 10000 + (l?.slotPrice ?? 0) * .6));
        const min = Math.ceil(valuation * bps / 10000 * 1.5);
        if (w.cash < price) throw Error('Patrimoine personnel insuffisant');
        if (price < min || x.reputation < 85 || bps > 1000 && x.reputation < 95) throw Error('Les actionnaires refusent de céder : prix, réputation ou importance de la participation insuffisants');
        if ((x.status === 'employed' && s.divisions.some(d => d.game === c.game && d.league === c.league)) || w.holdings.some(h => h.shareholders.some(a => a.id === 'SELF' && a.bps > 0) && s.world!.clubs.some(t => h.teamIds.includes(t.id) && t.game === c.game && t.league === c.league))) throw Error('Conflit de propriété dans le même championnat');
        w.holdings.push({
            key: 'holding-' + (w.holdings.length + 1),
            club: c.name,
            country: c.country,
            teamIds: [c.id],
            shareholders: [{ id: 'SELF', name: 'Vous', bps }, { id: 'BOARD', name: 'Actionnaires historiques', bps: 10000 - bps }],
            granted: 0,
            lastSale: s.day,
            valuation
        });
        privateIncome(s, -price, 'Acquisition de participation', c.name, bps);
        return true;
    }
    if (a.type === 'portfolio-sell') {
        const h = w.holdings.find(h => h.key === a.key);
        if (!h) throw Error('Participation inconnue');
        const current = h.key === w.currentKey && x.status === 'employed' && !!s.funding;
        const shares = current ? s.funding!.shareholders : h.shareholders;
        const self = shares.find(h => h.id === 'SELF');
        if (!self) throw Error('Vous ne détenez aucune part');
        const bps = integer(a.bps, 1, self.bps);
        if (current && x.role === 'owner' && self.bps - bps <= 5000) throw Error('Cession du contrôle non disponible dans ce formulaire');
        if (s.day < h.lastSale + 90) throw Error('Délai de 90 jours entre deux transactions');
        if (current && g.pacts[h.key] && x.trust < 80) throw Error('Le pacte exige l’accord du conseil pour la cession');
        const buyer = shares.filter(h => h.id !== 'SELF').sort((a, b) => b.bps - a.bps)[0];
        if (!buyer) throw Error('Aucun actionnaire acheteur disponible');
        const value = current ? fundingValuation(s) : h.valuation;
        const price = Math.floor(value * bps / 10000 * .8);
        if (price < 1 || x.reputation < 45) throw Error('Aucun acheteur aux conditions proposées');
        self.bps -= bps;
        buyer.bps += bps;
        const next = shares.filter(h => h.bps > 0);
        if (current) s.funding!.shareholders = next;
        h.shareholders = structuredClone(next);
        h.lastSale = s.day;
        privateIncome(s, price, 'Cession de participation', h.club, bps);
        return true;
    }
    if (x.status !== 'employed' || !s.funding) throw Error('Aucun conseil actif');
    const h = holding(s)!;
    if (a.type === 'board-individualize') {
        const board = s.funding.shareholders.find(h => h.id === 'BOARD');
        if (!board || board.bps < 3) throw Error('Aucun bloc historique à détailler');
        if (s.funding.deals.some(d => ['pending', 'offered', 'counter'].includes(d.status)) || w.sale?.status === 'offered' || g.motions.some(m => m.status === 'pending' && m.key === h.key)) throw Error('Terminez les négociations en cours');
        const bps = board.bps;
        const a1 = Math.floor(bps * .5), a2 = Math.floor(bps * .3);
        s.funding.shareholders = s.funding.shareholders.filter(a => a.id !== 'BOARD');
        s.funding.shareholders.push({ id: 'founder-a', name: 'Actionnaire fondateur', bps: a1 }, { id: 'founder-b', name: 'Investisseur historique', bps: a2 }, { id: 'founder-c', name: 'Partenaire de développement', bps: bps - a1 - a2 });
        return true;
    }
    if (g.motions.some(m => m.status === 'pending' && m.key === h.key)) throw Error('Une résolution est déjà en cours');
    const kind = a.kind;
    if (kind !== 'pact' && kind !== 'dividend') throw Error('Résolution inconnue');
    if (kind === 'pact' && g.pacts[h.key]) throw Error('Pacte déjà en vigueur');
    const amount = kind === 'dividend' ? integer(a.amount, 1, dividendCapacity(s, h.key)) : 0;
    if (kind === 'dividend' && s.day < (g.lastDividend[h.key] ?? x.started) + 365) throw Error('Distribution annuelle uniquement');
    g.motions.push({
        id: 'motion-' + g.motions.length,
        club: s.name,
        key: h.key,
        kind,
        amount,
        day: s.day,
        ready: s.day + 7,
        status: 'pending',
        votes: [],
        reason: 'Vote prévu dans sept jours.'
    });
    return true;
}
