import { disciplines, type State, type Division, type Player } from './engine';
import { age, leagueOf, findLeague, transferWindow } from './ecosystem';
import { budgetCharge, salaryCheck } from './management';
import { reservedPlayer } from './career-options';
import { needsPermit } from './world';
export type PlayerLoan = {
    id: string;
    playerId: string;
    teamId: string;
    parent: string;
    parentName: string;
    club: string;
    mandate: number;
    requested: number;
    ready: number;
    expires: number;
    days: number;
    fee: number;
    end: number;
    original?: {
        league: string;
        salary: number;
        buyout: number;
        until: number;
        promise: string;
        promiseUntil: number;
        bonus: number;
        signing: number
    };
    status: 'pending' | 'offered' | 'refused' | 'active' | 'returned' | 'expired' | 'cancelled';
    reason: string
};
export function playerLoans(s: State) {
    return s.season!.sport!.loans ??= [];
}
export function isLoaned(s: State, id: string) {
    return s.season?.sport?.loans?.some(l => l.playerId === id && l.status === 'active') ?? false;
}
export function loanCandidates(s: State, d: Division) {
    return s.players.filter(p => p.game === d.game && p.club && p.club !== 'SELF' && p.until >= s.day + 35 && age(s, p) >= leagueOf(d).age && !needsPermit(p, d.country) && s.world!.clubs.some(c => c.id === p.club && c.active) && !reservedPlayer(s, p.id));
}
function news(s: State, text: string) {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
}
function valid(s: State, l: PlayerLoan) {
    const p = s.players.find(p => p.id === l.playerId), d = s.divisions.find(d => d.id === l.teamId), c = s.world!.clubs.find(c => c.id === l.parent && c.active);
    if (!p || !d || !c || p.club !== c.id || p.game !== d.game || p.until <= s.day + l.days || age(s, p) < leagueOf(d).age || needsPermit(p, d.country) || reservedPlayer(s, p.id) || s.careerOptions?.future.some(f => f.playerId === p.id && ['pending', 'accepted'].includes(f.status))) return undefined;
    return { p, d, c };
}
function minimum(s: State, p: Player, days: number) {
    return Math.max(100, Math.ceil(p.buyout * days / 360 * .2));
}
export function loanMinimum(s: State, p: Player, days: number) {
    return minimum(s, p, days);
}
function returnLoan(s: State, l: PlayerLoan) {
    const p = s.players.find(p => p.id === l.playerId), c = s.world!.clubs.find(c => c.id === l.parent && c.active), o = l.original;
    if (p && p.club === 'SELF' && p.divisionId === l.teamId && o) {
        Object.assign(p, {
            club: c && o.until > s.day ? c.id : '',
            divisionId: '',
            currentLeague: c && o.until > s.day ? c.league : '',
            salary: o.salary,
            buyout: c && o.until > s.day ? o.buyout : 0,
            until: c && o.until > s.day ? o.until : 0,
            promise: o.promise,
            promiseUntil: o.promiseUntil,
            bonus: o.bonus,
            signing: o.signing
        });
    }
    l.status = 'returned';
    l.reason = c ? 'Retour au club prêteur.' : 'Club prêteur indisponible : joueur libre.';
    news(s, 'Prêt de joueur : ' + (p?.name ?? l.playerId) + ' — ' + l.reason);
}
export function closeLoans(s: State, teamId?: string) {
    for (const l of playerLoans(s)) {
        if (teamId && l.teamId !== teamId) continue;
        if (l.status === 'active') returnLoan(s, l);
        else if (['pending', 'offered'].includes(l.status)) {
            l.status = 'cancelled';
            l.reason = 'Mandat ou division terminé.';
        }
    }
}
export function loanAction(s: State, a: any) {
    if (!['loan-request', 'loan-confirm', 'loan-cancel'].includes(a.type)) return false;
    const rows = playerLoans(s);
    if (a.type === 'loan-request') {
        const d = s.divisions.find(d => d.id === a.teamId);
        if (!d) throw Error('Équipe inconnue');
        const p = loanCandidates(s, d).find(p => p.id === a.id);
        if (!p) throw Error('Joueur non éligible au prêt');
        if (![30, 60, 90].includes(a.days) || !Number.isSafeInteger(a.fee) || a.fee < 0 || a.fee > 10000000 || p.until <= s.day + a.days + 2) throw Error('Durée ou indemnité invalide');
        if (rows.some(l => l.playerId === p.id && ['pending', 'offered', 'active'].includes(l.status))) throw Error('Prêt déjà en cours');
        if (rows.filter(l => l.teamId === d.id && ['pending', 'offered', 'active'].includes(l.status)).length >= 3) throw Error('Trois dossiers de prêt maximum par équipe');
        const c = s.world!.clubs.find(c => c.id === p.club)!;
        rows.push({
            id: 'player-loan-' + rows.length,
            playerId: p.id,
            teamId: d.id,
            parent: c.id,
            parentName: c.name,
            club: s.name,
            mandate: s.director?.started ?? 1,
            requested: s.day,
            ready: s.day + 2,
            expires: s.day + 9,
            days: a.days,
            fee: a.fee,
            end: 0,
            status: 'pending',
            reason: 'Dossier transmis au club prêteur.'
        });
        return true;
    }
    const l = rows.find(l => l.id === a.id && l.club === s.name && l.mandate === (s.director?.started ?? 1));
    if (!l) throw Error('Dossier inconnu');
    if (a.type === 'loan-cancel') {
        if (!['pending', 'offered'].includes(l.status)) throw Error('Prêt déjà confirmé ou clos');
        l.status = 'cancelled';
        return true;
    }
    if (l.status !== 'offered' || s.day > l.expires) throw Error('Proposition indisponible');
    const v = valid(s, l);
    if (!v) throw Error('Joueur ou club indisponible');
    const { p, d, c } = v;
    if (!transferWindow(s, d).open) throw Error('Fenêtre de transfert fermée');
    if (s.cash < l.fee) throw Error('Trésorerie insuffisante');
    salaryCheck(s, d, p.salary);
    budgetCharge(s, d.id, l.fee);
    s.cash -= l.fee;
    s.ledger.unshift({ day: s.day, label: 'Indemnité de prêt ' + p.name, amount: -l.fee });
    c.cash += l.fee;
    c.income += l.fee;
    l.original = {
        league: p.currentLeague,
        salary: p.salary,
        buyout: p.buyout,
        until: p.until,
        promise: p.promise,
        promiseUntil: p.promiseUntil,
        bonus: p.bonus,
        signing: p.signing
    };
    Object.assign(p, { club: 'SELF', divisionId: d.id, currentLeague: d.league, promise: 'none', promiseUntil: 0, bonus: 0, signing: 0 });
    l.end = s.day + l.days;
    l.status = 'active';
    l.reason = 'Prêt confirmé ; salaire intégral à la charge de votre club.';
    for (const b of s.world!.bids.filter(b => b.playerId === p.id && ['pending', 'accepted'].includes(b.status))) b.status = 'refused';
    news(s, 'Prêt de joueur : ' + p.name + ' rejoint ' + d.name + ' pour ' + l.days + ' jours.');
    return true;
}
export function tickLoans(s: State) {
    for (const l of playerLoans(s)) {
        if (l.status === 'active') {
            if (s.day >= l.end) returnLoan(s, l);
            continue;
        }
        if (!['pending', 'offered'].includes(l.status)) continue;
        if (l.expires < s.day) {
            l.status = 'expired';
            l.reason = 'Offre expirée.';
            continue;
        }
        if (l.status !== 'pending' || s.day < l.ready) continue;
        const v = valid(s, l);
        if (!v) {
            l.status = 'refused';
            l.reason = 'Joueur ou club indisponible.';
        } else {
            const { p, c } = v, g = disciplines.find(g => g.id === p.game)!, roster = s.players.filter(q => q.club === c.id).sort((a, b) => b.rating - a.rating), reserve = roster.indexOf(p) >= g.size;
            const enough = roster.length > g.size && (reserve || l.fee >= minimum(s, p, l.days) * 3);
            l.status = enough && l.fee >= minimum(s, p, l.days) ? 'offered' : 'refused';
            l.reason = l.status === 'offered' ? 'Le club prêteur accepte la durée et l’indemnité.' : !enough ? 'Le club souhaite conserver son effectif compétitif.' : 'Indemnité de prêt insuffisante.';
        }
        news(s, 'Prêt de joueur : ' + (s.players.find(p => p.id === l.playerId)?.name ?? 'Joueur') + ' — ' + l.reason);
    }
}
