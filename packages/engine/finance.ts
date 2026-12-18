import { loanReturnProvision } from './transfer-market';
import { directorSalary } from './director-wealth';
import { creatorCosts } from './marketing';
import { debtPayments, commercialIncome } from './treasury';
import { disciplines, type State } from './engine';
import { country, leagueOf, findLeague, type League } from './ecosystem';
import { countryProfile } from './world';

// Adjustable simulation policy, not a financial or regulatory requirement.
export const financePolicy = { horizonMonths: 6, reserveMonths: 1, eliteRosterProvision: true };
export const financeRole = 'Directeur financier';
export type SlotProjection = {
    teamId: string;
    league: League;
    country: string;
    amount: number;
    exclude?: string
};
export function financeDirector(s: State) {
    return s.staff.find(x => x.role === financeRole && !x.divisionId && (x.until === undefined || x.until > s.day));
}
const euro = (n: number) => Math.round(n).toLocaleString('fr-FR') + ' €';
export function financeForecast(s: State, proposal?: SlotProjection) {
    const director = financeDirector(s), slots = s.world?.slots ?? [];
    const commitments: SlotProjection[] = slots.filter(x => ['open', 'pending-approval'].includes(x.status) && x.id !== proposal?.exclude).flatMap(x => x.bids.filter(b => b.clubId === 'SELF').flatMap(b => {
        const l = findLeague(x.league, x.game, x.country);
        return l ? [{ teamId: b.teamId, league: l, country: x.country, amount: b.amount }] : [];
    }));
    if (proposal) commitments.push(proposal);
    let reserved = 0;
    for (const x of commitments) {
        const d = s.divisions.find(d => d.id === x.teamId);
        if (d) reserved += x.amount + (d.country === x.country ? 0 : 20000);
    }
    let wages = 0, leagueFees = 0, employer = 0, provision = 0, futureWages = 0;
    for (const d of s.divisions) {
        const players = s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id), staff = s.staff.filter(p => p.divisionId === d.id);
        const playerWages = players.reduce((n, p) => n + p.salary, 0) + loanReturnProvision(s, d.id), staffWages = staff.reduce((n, p) => n + p.salary, 0);
        const future = (s.careerOptions?.future ?? []).filter(f => f.teamId === d.id && f.status === 'committed').reduce((n, f) => {
            const p = players.find(p => p.id === f.playerId);
            return n + Math.max(0, f.offer.salary - (p?.salary ?? 0));
        }, 0);
        // Use the most expensive plausible destination if multiple bids concern one team.
        const scenarios = [{ league: leagueOf(d), country: d.country }, ...commitments.filter(x => x.teamId === d.id)];
        const estimates = scenarios.map(x => {
            const factor = country(x.country)?.cost ?? 1, size = disciplines.find(g => g.id === d.game)?.size ?? 1;
            const floor = financePolicy.eliteRosterProvision && x.league.tier === 1 ? Math.round(size * Math.max(500, x.league.strength ** 2 * factor / 2)) : 0;
            const extra = Math.max(0, floor - playerWages - future) + (floor && !staff.some(p => p.role === 'Coach') && !s.staff.some(p => p.role === 'Coach' && !p.divisionId) ? Math.round(2500 * factor) : 0);
            return {
                fees: Math.round(x.league.fee * factor),
                extra,
                charges: Math.round((playerWages + staffWages + future + extra) * countryProfile(x.country).employer)
            };
        }).sort((a, b) => (b.fees + b.extra + b.charges) - (a.fees + a.extra + a.charges))[0];
        wages += playerWages + staffWages;
        futureWages += future;
        leagueFees += estimates.fees;
        employer += estimates.charges;
        provision += estimates.extra;
    }
    wages += Math.ceil(Math.max(s.director?.contract?.terms?.bonus ?? 0, s.director?.contract?.renewal === 'signed' ? s.director.contract.nextTerms?.bonus ?? 0 : 0) / 12);
    wages += s.staff.filter(p => !p.divisionId).reduce((n, p) => n + p.salary, 0) + Math.max(directorSalary(s), s.director?.status === 'employed' && s.director.role === 'director' && s.director.contract?.renewal === 'signed' ? s.director.contract.nextSalary ?? 0 : 0);
    const premises = Math.round(s.rooms.reduce((n, l) => n + l * 250 * (country(s.country)?.cost ?? 1), 0));
    const debtService = debtPayments(s), commercialRevenue = commercialIncome(s);
    const expenses = wages + futureWages + leagueFees + employer + provision + premises + debtService + creatorCosts(s);
    // Only recurring sponsorship income is considered reliable. No projected wins, merch or future sponsors.
    const commercial = Math.max(0, ...s.staff.filter(x => x.role === 'Commercial' && !x.divisionId).map(x => x.skill ?? 60));
    const income = (s.sponsor ? 3000 + Math.round(3000 * commercial / 500) : 0) + commercialRevenue;
    const available = s.cash - reserved, deficit = Math.max(0, expenses - income), reserve = expenses * financePolicy.reserveMonths;
    // Account for contracts ending inside the forecast horizon, rather than assuming permanent income.
    let running = 0, minimum = 0;
    for (let m = 1; m <= financePolicy.horizonMonths; m++) {
        const end = s.day + m * 30, start = end - 30;
        const sponsorCash = (s.treasury?.sponsors ?? []).filter(x => x.status === 'active' && x.nextDue <= end && x.end >= start + 1).reduce((n, x) => {
            const due = x.nextDue + Math.max(0, Math.floor((start - x.nextDue) / 30) + 1) * 30;
            return n + (due <= end && due <= x.end ? x.monthly : 0);
        }, 0);
        const loanCash = (s.treasury?.loans ?? []).filter(x => x.status === 'active').reduce((n, x) => {
            const k = Math.max(0, Math.floor((start - x.nextDue) / 30) + 1), due = x.nextDue + k * 30;
            return n + (k < x.remaining && due <= end ? x.payment : 0);
        }, 0);
        running += (income - commercialRevenue + sponsorCash) - (expenses - debtService + loanCash);
        minimum = Math.min(minimum, running);
    }
    const required = -minimum + reserve, projected = available + running;
    const affordable = available >= 0, sustainable = available >= required;
    const allowed = affordable && (!director || sustainable);
    const reason = !affordable ? 'Trésorerie insuffisante : engagements supérieurs aux fonds disponibles.' : !sustainable ? `Réserve insuffisante : ${euro(available)} disponibles, ${euro(required)} nécessaires pour couvrir ${financePolicy.horizonMonths} mois de déficit et ${financePolicy.reserveMonths} mois de charges.` : 'Financement et réserve de fonctionnement suffisants.';
    return {
        director,
        available,
        reserved,
        debtService,
        commercialRevenue,
        wages,
        futureWages,
        leagueFees,
        employer,
        provision,
        premises,
        expenses,
        income,
        deficit,
        reserve,
        required,
        projected,
        affordable,
        sustainable,
        allowed,
        reason,
        horizon: financePolicy.horizonMonths
    };
}
export function enforceSlotFinance(s: State, proposal: SlotProjection) {
    const f = financeForecast(s, proposal);
    if (f.director && !f.allowed) throw Error('Refus du directeur financier — ' + f.reason);
    if (!f.affordable) throw Error(f.reason);
    return f;
}
const investments = new Set([
    'fan-event-plan',
    'group-start',
    'expand',
    'slot',
    'team-move',
    'sign',
    'renew',
    'contract-confirm',
    'offer-confirm',
    'future-confirm',
    'staff-hire',
    'staff-renew',
    'coach-hire',
    'coach-renew',
    'hire-team-coach',
    'staff',
    'product',
    'room',
    'marketing-campaign',
    'marketing-creator',
    'academy-intake',
    'academy-promote',
    'loan-confirm'
]);
// Called on the proposed cloned result, before persistence: refusal is atomic.
export function enforceInvestment(before: State, after: State, type: string) {
    if (!investments.has(type)) return;
    // A new obligation cannot worsen an already overdrawn account, even without a CFO.
    if (after.cash < 0) {
        const old = financeForecast(before), next = financeForecast(after);
        if (after.cash < before.cash || next.expenses > old.expenses) throw Error('Trésorerie insuffisante : compte à découvert');
    }
    if (!financeDirector(before)) return;
    const old = financeForecast(before), next = financeForecast(after);
    if (next.available >= old.available && next.required <= old.required) return;
    if (!next.allowed) throw Error('Refus du directeur financier — ' + next.reason);
}
