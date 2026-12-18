import { disciplines, type State, type Player, type Division } from './engine';
import { age, findLeague, isLocal, leagueOf, transferWindow, selectEligibleLineup } from './ecosystem';
import { agentFor, needsPermit, visaEligible, worldAction, type Club } from './world';
import { reservedPlayer } from './career-options';
import { settleStream } from './community';
import { belongs, talentProfile } from './talent';
export const transferPolicy = { auctionDays: 7, decisionDays: 5, maxSellOn: 25, maxLoanDays: 90 };
type Scope = {
    club: string;
    mandate: number;
    teamId: string
};
export type Auction = Scope & {
    id: string;
    playerId: string;
    reserve: number;
    sellOn: number;
    end: number;
    expires: number;
    status: 'open' | 'decision' | 'sold' | 'cancelled' | 'expired';
    bids: {
        clubId: string;
        fee: number;
        salary: number;
        day: number
    }[]
};
export type OutgoingLoan = Scope & {
    id: string;
    playerId: string;
    borrower: string;
    days: number;
    fee: number;
    clubShare: number;
    ready: number;
    expires: number;
    end: number;
    status: 'pending' | 'offered' | 'refused' | 'active' | 'returned' | 'cancelled' | 'expired';
    reason: string;
    original?: {
        salary: number;
        until: number;
        buyout: number;
        promise: string;
        promiseUntil: number;
        bonus: number;
        signing: number
    }
};
export type AgentContact = Scope & {
    id: string;
    playerId: string;
    ready: number;
    expires: number;
    status: 'pending' | 'answered' | 'expired' | 'cancelled';
    salary: number;
    fee: number;
    commission: number;
    reply: string
};
export type SellOn = {
    playerId: string;
    holder: string;
    teamId: string;
    club: string;
    mandate: number;
    buyer: string;
    percent: number;
    status: 'active' | 'paid' | 'expired';
    paid: number
};
export type AgencyRequest = Scope & {
    id: string;
    agencyId: string;
    game: string;
    role: string;
    maxAge: number;
    maxSalary: number;
    ready: number;
    expires: number;
    status: 'pending' | 'answered' | 'expired' | 'cancelled';
    playerIds: string[]
};
export type TransferMarket = {
    agencyRequests?: AgencyRequest[];
    auctions: Auction[];
    outgoing: OutgoingLoan[];
    contacts: AgentContact[];
    sellOns: SellOn[]
};
export function transferMarket(s: State) {
    return s.transferMarket ??= { auctions: [], outgoing: [], contacts: [], sellOns: [] };
}
const scoped = (s: State, x: Scope) => x.club === s.name && x.mandate === (s.director?.started ?? 1);
const scope = (s: State, d: Division): Scope => ({ club: s.name, mandate: s.director?.started ?? 1, teamId: d.id });
function num(v: unknown, min: number, max: number) {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur de négociation invalide');
    return v;
}
function news(s: State, t: string) {
    s.news.unshift('Mercato : ' + t);
    s.news = s.news.slice(0, 100);
}
function team(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    if (!d) throw Error('Équipe indisponible');
    return d;
}
function owned(s: State, id: string, d: Division) {
    const p = s.players.find(p => p.id === id && belongs(s, p, d) && p.until > s.day);
    if (!p || reservedPlayer(s, p.id)) throw Error('Joueur indisponible ou déjà engagé');
    return p;
}
export function agencyTalents(s: State, agencyId: string, d: Division, role = '', maxAge = 0, maxSalary = 0) {
    const agency = s.world?.agents.find(a => a.id === agencyId);
    if (!agency) return [];
    return s.players.filter(p => p.game === d.game && !p.club && !reservedPlayer(s, p.id) && p.nationality === agency.country && age(s, p) >= leagueOf(d).age && (!role || p.role === role) && (!maxAge || age(s, p) <= maxAge) && (!maxSalary || p.salary <= maxSalary)).sort((a, b) => b.rating - a.rating || a.salary - b.salary || a.id.localeCompare(b.id));
}
export function agencyAvailable(s: State, x: AgencyRequest) {
    if (!scoped(s, x) || x.status !== 'answered' || x.expires < s.day) return [];
    const d = s.divisions.find(d => d.id === x.teamId);
    if (!d) return [];
    const available = new Set(agencyTalents(s, x.agencyId, d, x.role, x.maxAge, x.maxSalary).map(p => p.id));
    return x.playerIds.flatMap(id => {
        const p = s.players.find(p => p.id === id);
        return p && available.has(id) ? [p] : [];
    });
}
export function marketLocked(s: State, id: string) {
    return s.transferMarket?.outgoing.some(l => l.playerId === id && l.status === 'active') ?? false;
}
export function pendingSale(s: State, id: string) {
    return s.transferMarket?.auctions.some(x => x.playerId === id && ['open', 'decision'].includes(x.status) && scoped(s, x)) ?? false;
}
export function loanShare(s: State, teamId: string) {
    return (s.transferMarket?.outgoing ?? []).filter(l => l.teamId === teamId && l.status === 'active' && scoped(s, l)).reduce((n, l) => n + (l.original?.salary ?? 0) - Math.round((l.original?.salary ?? 0) * l.clubShare / 100), 0);
}
export function loanReturnProvision(s: State, teamId: string) {
    return (s.transferMarket?.outgoing ?? []).filter(l => l.teamId === teamId && l.status === 'active' && scoped(s, l)).reduce((n, l) => n + (l.original?.salary ?? 0), 0);
}
export function borrowerCandidates(s: State, p: Player) {
    return (s.world?.clubs ?? []).filter(c => {
        const l = findLeague(c.league, c.game, c.country);
        return c.active && c.game === p.game && !!l && age(s, p) >= l.age && (!l.minLocal || isLocal(p, l)) && !needsPermit(p, c.country) && p.rating >= l.strength - 22 && p.rating <= l.strength + 35;
    });
}
function validBuyer(s: State, p: Player, c: Club, fee: number, salary: number) {
    return borrowerCandidates(s, p).some(x => x.id === c.id) && c.cash >= fee + salary * 2 && (!(p.loyalty > 85 && salary < p.salary * 1.5));
}
function eligibleRoster(s: State, d: Division, p: Player) {
    return s.players.filter(q => q.id !== p.id && belongs(s, q, d) && !q.academySquad && !q.reserveSquad && q.until > s.day && age(s, q) >= leagueOf(d).age && visaEligible(s, q, d));
}
function loanEligible(s: State, p: Player, d: Division, c: Club, l: OutgoingLoan) {
    return borrowerCandidates(s, p).some(x => x.id === c.id) && p.until > s.day + l.days && c.cash >= l.fee + Math.ceil(p.salary * l.clubShare / 100) * Math.ceil(l.days / 30) && (!(p.loyalty > 85 && l.days > 60)) && selectEligibleLineup(eligibleRoster(s, d, p), leagueOf(d), d.game, disciplines.find(g => g.id === d.game)!.size).length === disciplines.find(g => g.id === d.game)!.size;
}
function returnLoan(s: State, l: OutgoingLoan) {
    const p = s.players.find(p => p.id === l.playerId), d = s.divisions.find(d => d.id === l.teamId), o = l.original;
    if (p && d && o && scoped(s, l)) {
        Object.assign(p, o, {
            club: o.until > s.day ? 'SELF' : '',
            divisionId: o.until > s.day ? d.id : '',
            currentLeague: o.until > s.day ? d.league : '',
            buyout: o.until > s.day ? o.buyout : 0,
            until: o.until > s.day ? o.until : 0
        });
    }
    l.status = 'returned';
    l.reason = 'Retour au club propriétaire.';
    news(s, (p?.name ?? l.playerId) + ' — ' + l.reason);
}
export function closeTransferMarket(s: State, teamId?: string) {
    const m = transferMarket(s);
    for (const l of m.outgoing.filter(x => scoped(s, x) && (!teamId || x.teamId === teamId))) {
        if (l.status === 'active') returnLoan(s, l);
        else if (['pending', 'offered'].includes(l.status)) l.status = 'cancelled';
    }
    for (const a of m.auctions.filter(x => scoped(s, x) && (!teamId || x.teamId === teamId) && ['open', 'decision'].includes(x.status))) a.status = 'cancelled';
    for (const a of m.contacts.filter(x => scoped(s, x) && (!teamId || x.teamId === teamId) && ['pending', 'answered'].includes(x.status))) a.status = 'cancelled';
    for (const x of m.agencyRequests ?? []) if (scoped(s, x) && (!teamId || x.teamId === teamId) && ['pending', 'answered'].includes(x.status)) x.status = 'cancelled';
    if (!teamId) for (const x of m.sellOns.filter(x => x.holder === 'SELF' && scoped(s, x))) x.holder = x.teamId;
}
export function paySellOn(s: State, p: Player, oldClub: string, fee: number) {
    const rows = transferMarket(s).sellOns.filter(x => x.playerId === p.id && x.buyer === oldClub && x.status === 'active');
    let paid = 0;
    for (const x of rows) {
        const amount = Math.floor(fee * x.percent / 100);
        const c = s.world!.clubs.find(c => c.id === x.holder);
        if (x.holder === 'SELF' && scoped(s, x) || s.divisions.some(d => d.id === x.holder)) {
            s.cash += amount;
            s.ledger.unshift({ day: s.day, label: 'Clause de revente ' + p.name, amount });
            news(s, 'Clause de revente de ' + p.name + ' : ' + amount + ' €');
        } else if (c) {
            c.cash += amount;
            c.income += amount;
        } else {
            x.status = 'expired';
            continue;
        }
        x.paid = amount;
        x.status = 'paid';
        paid += amount;
    }
    return paid;
}
export function transferAction(s: State, a: any) {
    if (![
        'player-auction-open',
        'player-auction-confirm',
        'player-auction-cancel',
        'outloan-request',
        'outloan-confirm',
        'outloan-cancel',
        'agent-contact',
        'agency-request',
        'agency-cancel'
    ].includes(a.type)) return false;
    const m = transferMarket(s);
    if (s.director?.status === 'unemployed') throw Error('Aucun mandat actif');
    if (a.type === 'agency-request') {
        const d = team(s, a.teamId), agency = s.world?.agents.find(x => x.id === a.agencyId);
        if (!agency) throw Error('Agence inconnue');
        const role = a.role ?? '', maxAge = num(a.maxAge ?? 0, 0, 100), maxSalary = num(a.maxSalary ?? 0, 0, 10000000);
        if (typeof role !== 'string' || role && !talentProfile(d.game).roles.includes(role) || maxAge > 0 && maxAge < leagueOf(d).age) throw Error('Critères de recherche invalides');
        const rows = m.agencyRequests ??= [];
        if (rows.some(x => scoped(s, x) && x.teamId === d.id && x.agencyId === agency.id && ['pending', 'answered'].includes(x.status) && x.expires >= s.day)) throw Error('Une demande à cette agence est déjà en cours pour cette équipe');
        rows.push({
            ...scope(s, d),
            id: 'agency-' + rows.length,
            agencyId: agency.id,
            game: d.game,
            role,
            maxAge,
            maxSalary,
            ready: s.day + 2,
            expires: s.day + 16,
            status: 'pending',
            playerIds: []
        });
        return true;
    }
    if (a.type === 'agency-cancel') {
        const x = m.agencyRequests?.find(x => x.id === a.id && scoped(s, x));
        if (!x || !['pending', 'answered'].includes(x.status)) throw Error('Demande indisponible');
        x.status = 'cancelled';
        return true;
    }
    if (a.type === 'agent-contact') {
        const d = team(s, a.teamId), p = s.players.find(p => p.id === a.id && p.game === d.game && p.club !== 'SELF');
        if (!p || reservedPlayer(s, p.id) || age(s, p) < leagueOf(d).age) throw Error('Joueur indisponible');
        if (m.contacts.some(x => scoped(s, x) && x.teamId === d.id && x.playerId === p.id && ['pending', 'answered'].includes(x.status) && x.expires >= s.day)) throw Error('Contact déjà en cours');
        m.contacts.push({
            ...scope(s, d),
            id: 'agent-' + m.contacts.length,
            playerId: p.id,
            ready: s.day + 2,
            expires: s.day + 9,
            status: 'pending',
            salary: 0,
            fee: 0,
            commission: agentFor(s, p)?.commission ?? 5,
            reply: 'Approche confidentielle envoyée.'
        });
        return true;
    }
    if (a.type === 'player-auction-open') {
        const d = team(s, a.teamId), p = owned(s, a.id, d);
        if (pendingSale(s, p.id) || m.outgoing.some(x => x.playerId === p.id && ['pending', 'offered', 'active'].includes(x.status))) throw Error('Dossier concurrent en cours');
        const reserve = num(a.reserve, 100, 10000000), sellOn = num(a.sellOn ?? 0, 0, transferPolicy.maxSellOn);
        m.auctions.push({
            ...scope(s, d),
            id: 'auction-' + m.auctions.length,
            playerId: p.id,
            reserve,
            sellOn,
            end: s.day + transferPolicy.auctionDays,
            expires: s.day + transferPolicy.auctionDays + transferPolicy.decisionDays,
            status: 'open',
            bids: []
        });
        news(s, 'Mise aux enchères de ' + p.name);
        return true;
    }
    if (a.type.startsWith('player-auction-')) {
        const x = m.auctions.find(x => x.id === a.id && scoped(s, x));
        if (!x || !['open', 'decision'].includes(x.status)) throw Error('Enchère indisponible');
        if (a.type === 'player-auction-cancel') {
            x.status = 'cancelled';
            return true;
        }
        if (x.status !== 'decision' || s.day > x.expires) throw Error('Attendez la clôture des enchères');
        const d = team(s, x.teamId), p = owned(s, x.playerId, d), b = x.bids.find(b => b.clubId === a.buyer), c = s.world!.clubs.find(c => c.id === b?.clubId);
        if (!b || !c || !validBuyer(s, p, c, b.fee, b.salary) || !transferWindow(s, d).open) throw Error('Acheteur indisponible ou mercato fermé');
        const bid = {
            id: 'bid-' + s.world!.bids.length,
            playerId: p.id,
            clubId: c.id,
            teamId: d.id,
            seller: 'SELF',
            fee: b.fee,
            salary: b.salary,
            day: s.day,
            expires: s.day + 1,
            status: 'pending'
        };
        s.world!.bids.push(bid);
        x.status = 'sold';
        worldAction(s, { type: 'world-sell', id: bid.id, accept: true });
        if (x.sellOn) m.sellOns.push({ playerId: p.id, holder: 'SELF', ...scope(s, d), buyer: c.id, percent: x.sellOn, status: 'active', paid: 0 });
        news(s, 'Enchère conclue : ' + p.name + ' rejoint ' + c.name);
        return true;
    }
    if (a.type === 'outloan-request') {
        const d = team(s, a.teamId), p = owned(s, a.id, d), c = s.world!.clubs.find(c => c.id === a.borrower);
        if (!c || !borrowerCandidates(s, p).some(x => x.id === c.id) || pendingSale(s, p.id) || m.outgoing.some(x => x.playerId === p.id && ['pending', 'offered', 'active'].includes(x.status))) throw Error('Club emprunteur ou joueur indisponible');
        const days = num(a.days, 30, 90), fee = num(a.fee, 0, 10000000), clubShare = num(a.clubShare, 0, 100);
        if (![30, 60, 90].includes(days) || p.until <= s.day + days + 2) throw Error('Durée incompatible avec le contrat');
        m.outgoing.push({
            ...scope(s, d),
            id: 'outloan-' + m.outgoing.length,
            playerId: p.id,
            borrower: c.id,
            days,
            fee,
            clubShare,
            ready: s.day + 2,
            expires: s.day + 9,
            end: 0,
            status: 'pending',
            reason: 'Demande transmise.'
        });
        return true;
    }
    const l = m.outgoing.find(x => x.id === a.id && scoped(s, x));
    if (!l || !['pending', 'offered'].includes(l.status)) throw Error('Prêt indisponible');
    if (a.type === 'outloan-cancel') {
        l.status = 'cancelled';
        return true;
    }
    if (l.status !== 'offered' || l.expires < s.day) throw Error('Accord indisponible');
    const d = team(s, l.teamId), p = owned(s, l.playerId, d), c = s.world!.clubs.find(c => c.id === l.borrower && c.active);
    if (!c || !loanEligible(s, p, d, c, l) || !transferWindow(s, d).open) throw Error('Prêt devenu impossible (effectif, fonds ou fenêtre)');
    settleStream(s, p);
    l.original = {
        salary: p.salary,
        until: p.until,
        buyout: p.buyout,
        promise: p.promise,
        promiseUntil: p.promiseUntil,
        bonus: p.bonus,
        signing: p.signing
    };
    c.cash -= l.fee;
    c.expenses += l.fee;
    s.cash += l.fee;
    s.ledger.unshift({ day: s.day, label: 'Indemnité prêt sortant ' + p.name, amount: l.fee });
    Object.assign(p, {
        club: c.id,
        divisionId: '',
        currentLeague: c.league,
        salary: Math.round(p.salary * l.clubShare / 100),
        promise: 'none',
        bonus: 0,
        signing: 0
    });
    const tactic = s.world!.tactics[d.id];
    if (tactic?.lineup.includes(p.id)) tactic.lineup = [];
    l.status = 'active';
    l.end = s.day + l.days;
    l.reason = 'Prêt confirmé.';
    news(s, p.name + ' prêté à ' + c.name);
    return true;
}
export function tickTransferMarket(s: State) {
    const m = transferMarket(s);
    for (const l of m.outgoing) {
        if (l.status === 'active') {
            const c = s.world!.clubs.find(c => c.id === l.borrower);
            if (s.day >= l.end || !c?.active) returnLoan(s, l);
            continue;
        }
        if (!scoped(s, l) || !['pending', 'offered'].includes(l.status)) continue;
        if (s.day > l.expires) {
            l.status = 'expired';
            continue;
        }
        if (l.status !== 'pending' || s.day < l.ready) continue;
        const d = s.divisions.find(d => d.id === l.teamId), p = s.players.find(p => p.id === l.playerId), c = s.world!.clubs.find(c => c.id === l.borrower && c.active);
        const ok = !!(d && p && belongs(s, p, d) && c && loanEligible(s, p, d, c, l) && l.fee <= Math.max(500, p.buyout * l.days / 360 * .25));
        l.status = ok ? 'offered' : 'refused';
        l.reason = ok ? 'Le club accepte le prêt.' : 'Refus : effectif, coût ou projet incompatible.';
        news(s, (p?.name ?? l.playerId) + ' — ' + l.reason);
    }
    for (const a of m.auctions) {
        if (!scoped(s, a) || !['open', 'decision'].includes(a.status)) continue;
        const p = s.players.find(p => p.id === a.playerId && p.club === 'SELF' && p.divisionId === a.teamId && p.until > s.day);
        if (!p || reservedPlayer(s, p.id)) {
            a.status = 'cancelled';
            continue;
        }
        if (s.day > a.expires) {
            a.status = 'expired';
            continue;
        }
        if (a.status === 'decision') continue;
        if (s.day >= a.end) {
            a.status = a.bids.length ? 'decision' : 'expired';
            news(s, 'Enchères de ' + p.name + ' clôturées : ' + a.bids.length + ' offre(s).');
            continue;
        }
        if (s.day <= a.end - transferPolicy.auctionDays || s.day % 2 !== 0 || a.bids.some(b => b.day === s.day)) continue;
        const max = Math.max(a.reserve - 1, ...a.bids.map(b => b.fee));
        const candidates = borrowerCandidates(s, p).filter(c => !a.bids.some(b => b.clubId === c.id));
        const c = candidates.filter(c => {
            const fee = Math.max(a.reserve, Math.ceil(max * 1.05));
            return fee <= Math.max(p.buyout, p.rating * 1000) * (1.2 - a.sellOn / 100) && validBuyer(s, p, c, fee, Math.ceil(p.salary * 1.5));
        }).sort((x, y) => y.reputation - x.reputation || x.id.localeCompare(y.id))[0];
        if (c) {
            a.bids.push({ clubId: c.id, fee: Math.max(a.reserve, Math.ceil(max * 1.05)), salary: Math.ceil(p.salary * 1.5), day: s.day });
            news(s, 'Enchère de ' + p.name + ' : nouvelle offre de ' + c.name);
        }
    }
    for (const x of m.agencyRequests ?? []) {
        if (!scoped(s, x) || !['pending', 'answered'].includes(x.status)) continue;
        if (s.day > x.expires) {
            x.status = 'expired';
            continue;
        }
        const d = s.divisions.find(d => d.id === x.teamId);
        if (!d) {
            x.status = 'cancelled';
            continue;
        }
        if (x.status !== 'pending' || s.day < x.ready) continue;
        const agency = s.world?.agents.find(a => a.id === x.agencyId);
        if (!agency) {
            x.status = 'cancelled';
            continue;
        }
        x.playerIds = agencyTalents(s, x.agencyId, d, x.role, x.maxAge, x.maxSalary).slice(0, 30).map(p => p.id);
        x.status = 'answered';
        news(s, 'Agence ' + agency.name + ' — ' + d.name + ' : ' + x.playerIds.length + ' talent(s) libre(s) correspondant à votre recherche. Consultez le dossier dans Agences de joueurs. [' + x.id + ']');
    }
    for (const a of m.contacts) {
        if (!scoped(s, a) || !['pending', 'answered'].includes(a.status)) continue;
        if (s.day > a.expires) {
            a.status = 'expired';
            continue;
        }
        if (a.status !== 'pending' || s.day < a.ready) continue;
        const p = s.players.find(p => p.id === a.playerId && p.club !== 'SELF');
        if (!p) {
            a.status = 'cancelled';
            continue;
        }
        a.salary = Math.ceil(p.salary * (p.rating >= 85 ? 1.3 : 1.12));
        a.fee = p.club ? Math.ceil(p.buyout * (p.until - s.day < 90 ? .55 : .85)) : 0;
        a.reply = p.rating >= 85 ? 'Le joueur privilégie un projet ambitieux.' : 'Le joueur reste ouvert à une proposition sportive.';
        a.status = 'answered';
        news(s, 'Agent de ' + p.name + ' : ' + a.reply);
    }
    for (const x of m.sellOns.filter(x => x.status === 'active')) {
        const p = s.players.find(p => p.id === x.playerId);
        if (!p || (!p.club && !marketLocked(s, p.id))) x.status = 'expired';
    }
}
