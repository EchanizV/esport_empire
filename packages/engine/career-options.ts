import { calendarProfile } from './next-generation';
import { marketLocked } from './transfer-market';
import { attachMedia, validateMedia } from './community';
import type { State, Division, Player } from './engine';
import type { Offer } from './recruitment';
import { disciplines, random } from './engine';
import { age, configure, country, findLeague, interest, leagueOf, lineup, options, splitWindow, isLocal } from './ecosystem';
import { leagueConflict, salaryCheck, budgetCharge, coachOpinion, coachPlan } from './management';
import { transferApproval, syncWorld, seedLeague, markRelocation, competingOffer, announceSlot } from './world';
export const statuses = [
    { id: 'fragile', name: 'Fragile', cash: 25000, fans: 100, description: 'Petite structure, ressources limitées.' },
    { id: 'stable', name: 'Stable', cash: 100000, fans: 500, description: 'Des fonds pour structurer un premier roster.' },
    { id: 'ambitious', name: 'Ambitieuse', cash: 500000, fans: 2500, description: 'Projet soutenu par des investisseurs.' },
    { id: 'established', name: 'Établie', cash: 1500000, fans: 8000, description: 'Structure solide et forte visibilité.' }
];
export function regionalStartingCash(base: number, cc: string) {
    return Math.round(base * (country(cc)?.cost ?? 1) / 100) * 100;
}
export type FutureDeal = {
    id: string;
    teamId: string;
    playerId: string;
    seller: string;
    start: number;
    sent: number;
    expires: number;
    offer: Offer;
    status: 'pending' | 'accepted' | 'counter' | 'refused' | 'committed' | 'signed' | 'cancelled';
    reply: string;
    reserved: number
};
export type OpenEntry = {
    id: string;
    teamId: string;
    source: string;
    target: string;
    day: number;
    status: 'registered' | 'qualified' | 'eliminated' | 'cancelled';
    rounds: {
        opponent: string;
        score: string
    }[];
    note: string
};
export type CareerOptions = {
    preseasonStart?: string;
    firstSplitDay?: number;
    status: string;
    future: FutureDeal[];
    opens: OpenEntry[];
    snapshot?: string;
    prospects?: Record<string, number>
};
export function setupOptions(s: State) {
    s.careerOptions ??= { status: 'migrated', future: [], opens: [] };
}
const num = (v: unknown, min: number, max: number) => {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur invalide');
    return v;
};
const message = (s: State, text: string) => {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
};
function money(s: State, label: string, amount: number) {
    if (s.cash + amount < 0 && amount < 0) throw Error('Trésorerie insuffisante');
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label, amount });
}
export function futureDates(s: State, d: Division) {
    const duration = calendarProfile(d).duration;
    let start = d.splitStart + duration;
    while (start <= s.day) start += duration;
    return [start, start + duration, start + duration * 2, start + duration * 3];
}
export function reservedPlayer(s: State, id: string) {
    return marketLocked(s, id) || (s.careerOptions?.future.some(f => f.playerId === id && f.status === 'committed') ?? false) || (s.season?.sport?.loans?.some(l => l.playerId === id && l.status === 'active') ?? false);
}
export function qualifierTargets(d: Division) {
    const l = leagueOf(d);
    return l.access === 'open' && l.next ? options(d.game, d.country).filter(x => x.id === l.next && x.access !== 'partner') : [];
}
export function openDate(s: State) {
    return Math.ceil(Math.max(s.day + 3, s.careerOptions?.firstSplitDay ?? 1) / 14) * 14;
}
function validTeam(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    if (!d) throw Error('Équipe introuvable');
    return d;
}
function activeDeal(s: State, id: string) {
    return s.careerOptions!.future.find(f => f.id === id);
}
function fail(s: State, f: FutureDeal, reason: string) {
    if (f.reserved) money(s, 'Restitution réservation ' + f.id, f.reserved);
    f.reserved = 0;
    f.status = 'cancelled';
    f.reply = reason;
    message(s, reason);
}
export function cancelTeamOptions(s: State, teamId: string, reason: string) {
    for (const f of s.careerOptions?.future ?? []) if (f.teamId === teamId && ['pending', 'accepted', 'committed'].includes(f.status)) fail(s, f, reason);
    for (const x of s.careerOptions?.opens ?? []) if (x.teamId === teamId && x.status === 'registered') {
        x.status = 'cancelled';
        x.note = reason;
    }
}
export function optionsAction(s: State, a: any) {
    setupOptions(s);
    const c = s.careerOptions!;
    switch (a.type) {
        case 'future-offer':
            {
                if (a.schedule !== undefined && a.schedule !== 'full') throw Error('Horaires aménagés : signature immédiate uniquement');
                if (a.project && Object.values(a.project).some(x => x === true)) throw Error('Engagements de projet : signature immédiate uniquement');
                const d = validTeam(s, a.teamId), p = s.players.find(p => p.id === a.id && p.game === d.game);
                if (!p) throw Error('Joueur inconnu');
                const start = num(a.start, s.day + 1, s.day + 400);
                if (!futureDates(s, d).includes(start)) throw Error('Choisissez un début de split futur');
                if (c.future.some(f => f.playerId === p.id && ['pending', 'accepted', 'committed'].includes(f.status))) throw Error('Une offre future existe déjà pour ce joueur');
                if (age({ ...s, day: start }, p) < leagueOf(d).age) throw Error('Âge minimum non atteint à la date prévue');
                if (p.club === 'SELF' && p.divisionId !== d.id) throw Error('Prolongation limitée à son équipe actuelle');
                const offer: Offer = {
                    salary: num(a.salary, 500, 100000),
                    months: num(a.months, 1, 48),
                    buyout: num(a.buyout, 0, 10000000),
                    signing: num(a.signing, 0, 1000000),
                    bonus: num(a.bonus, 0, 100000),
                    fee: num(a.fee, 0, 10000000),
                    promise: ['none', 'starter', 'title'].includes(a.promise) ? a.promise : 'none'
                };
                if (a.media) {
                    if (age({ ...s, day: start }, p) < 16) throw Error('Âge minimum média : 16 ans (simulation)');
                    offer.media = validateMedia(p, a.media);
                }
                if (p.club === 'SELF' && p.until > start) throw Error('Choisissez un split après la fin du contrat actuel');
                if (p.until <= start || !p.club) offer.fee = 0;
                c.future.push({
                    id: 'future-' + (c.future.length + 1),
                    teamId: d.id,
                    playerId: p.id,
                    seller: p.club,
                    start,
                    sent: s.day,
                    expires: s.day + 10,
                    offer,
                    status: 'pending',
                    reply: 'Réponse sous deux jours.',
                    reserved: 0
                });
                break;
            }
        case 'future-confirm':
            {
                const f = activeDeal(s, a.offerId);
                if (!f || f.status !== 'accepted' || s.day > f.expires || s.day >= f.start) throw Error('Accord indisponible');
                const d = validTeam(s, f.teamId), p = s.players.find(p => p.id === f.playerId)!;
                if (p.club !== f.seller && p.club) throw Error('Le joueur a changé de club');
                const opinion = coachOpinion(s, d, p);
                if (opinion && coachPlan(s, d).authority === 'approval' && opinion.score < 70 && a.overrideCoach !== true) throw Error('Le coach refuse ce profil : confirmation explicite requise');
                salaryCheck(s, d, f.offer.salary - (p.club === 'SELF' ? p.salary : 0));
                const projected = c.future.filter(x => x !== f && x.teamId === d.id && x.status === 'committed').reduce((n, x) => n + x.offer.salary, 0);
                if (projected) salaryCheck(s, d, projected + f.offer.salary);
                const reserve = f.offer.fee + f.offer.signing;
                budgetCharge(s, d.id, reserve);
                money(s, 'Réservation contrat futur ' + p.name, -reserve);
                f.reserved = reserve;
                f.status = 'committed';
                f.reply = 'Accord signé. Arrivée prévue au prochain split choisi.';
                message(s, p.name + ' : contrat futur confirmé.');
                break;
            }
        case 'future-cancel':
            {
                const f = activeDeal(s, a.offerId);
                if (!f || !['pending', 'accepted', 'counter'].includes(f.status)) throw Error('Un accord signé ne peut pas être retiré');
                f.status = 'cancelled';
                f.reply = 'Offre retirée.';
                break;
            }
        case 'slot-prospect':
            {
                const g = disciplines.find(g => g.id === a.game), cc = String(a.country);
                if (!g || !country(cc)) throw Error('Discipline ou pays inconnu');
                const l = options(g.id, cc).find(x => x.id === a.league && x.access === 'partner' && x.slotPrice > 0 && x.countries.includes(cc));
                if (!l) throw Error('Aucun marché de slots pour ce circuit');
                if (s.world!.slots.some(x => x.league === l.id && ['open', 'pending-approval'].includes(x.status))) throw Error('Une annonce est déjà disponible pour cette ligue');
                c.prospects ??= {};
                if ((c.prospects[l.id] ?? -100) >= s.day - 28 || s.world!.slots.some(x => x.league === l.id && x.end >= s.day - 28)) throw Error('Le marché a été consulté récemment');
                c.prospects[l.id] = s.day;
                seedLeague(s, l, cc, 2);
                const seller = s.world!.clubs.filter(x => x.league === l.id && x.active && !s.world!.slotNegotiations?.some(n => n.seller === x.id && ['accepted', 'confirmed'].includes(n.status))).sort((a, b) => a.cash - b.cash)[0];
                if (!seller) throw Error('Aucun vendeur disponible');
                if (random(s) < .35) {
                    message(s, 'Prospection ' + l.name + ' : aucun vendeur intéressé.');
                    break;
                }
                s.world!.slots.push({
                    id: 'slot-' + s.world!.slots.length,
                    game: g.id,
                    league: l.id,
                    country: seller.country,
                    seller: seller.id,
                    ask: Math.round(l.slotPrice * .9),
                    end: s.day + 14,
                    status: 'open',
                    bids: [],
                    note: 'Vendeur intéressé après prospection (simulation)'
                });
                announceSlot(s, s.world!.slots.at(-1)!);
                break;
            }
        case 'open-register':
            {
                const d = validTeam(s, a.teamId), l = leagueOf(d), target = qualifierTargets(d).find(x => x.id === a.league);
                if (!target || leagueConflict(s, target, d.id)) throw Error('Qualification non accessible');
                if (c.opens.some(x => x.teamId === d.id && x.status === 'registered')) throw Error('Une inscription est déjà en cours');
                const g = disciplines.find(g => g.id === d.game)!;
                if (lineup(s, d, g.size).length !== g.size) throw Error('Effectif réglementaire incomplet');
                if (c.opens.some(x => x.teamId === d.id && x.day >= s.day - 7 && x.status !== 'cancelled')) throw Error('Attendez la prochaine session');
                budgetCharge(s, d.id, 200);
                money(s, 'Inscription qualification ' + l.name, -200);
                c.opens.push({
                    id: 'open-' + (c.opens.length + 1),
                    teamId: d.id,
                    source: l.id,
                    target: target.id,
                    day: openDate(s),
                    status: 'registered',
                    rounds: [],
                    note: 'Qualification ouverte, format simulé.'
                });
                break;
            }
        case 'open-cancel':
            {
                const x = c.opens.find(x => x.id === a.openId && x.status === 'registered');
                if (!x) throw Error('Inscription inconnue');
                x.status = 'cancelled';
                x.note = 'Retrait, frais non remboursés.';
                break;
            }
        default:
            return false;
    }
    return true;
}
export function tickOptions(s: State) {
    const c = s.careerOptions!;
    for (const f of c.future) {
        const d = s.divisions.find(d => d.id === f.teamId), p = s.players.find(p => p.id === f.playerId);
        if (['signed', 'cancelled', 'refused', 'counter'].includes(f.status)) continue;
        if (!d || !p) {
            fail(s, f, 'Contrat futur annulé : équipe ou joueur indisponible.');
            continue;
        }
        if (p.club && p.club !== f.seller) {
            fail(s, f, 'Contrat futur annulé : changement de club.');
            continue;
        }
        if (f.status === 'pending' && s.day >= f.sent + 2) {
            const r = p.club === 'SELF' ? { accepted: f.offer.salary >= p.salary, score: 60 } : interest(s, p, d, f.offer);
            const rival = competingOffer(s, p);
            const min = p.club && p.club !== 'SELF' && p.until > f.start && !transferApproval(s, p, f.offer.fee) ? Math.ceil(p.buyout * .85) : 0;
            if (r.accepted && f.offer.fee >= min && (!rival || f.offer.salary >= rival.salary * .85)) {
                f.status = 'accepted';
                f.reply = 'Accord de principe, à confirmer.';
            } else {
                f.status = r.score >= 25 ? 'counter' : 'refused';
                f.reply = f.offer.fee < min ? 'Indemnité demandée : ' + min + ' €' : 'Conditions salariales ou projet insuffisants.';
            }
            message(s, p.name + ' : ' + f.reply);
        }
        if (['accepted', 'pending'].includes(f.status) && s.day > f.expires) {
            f.status = 'cancelled';
            f.reply = 'Offre expirée.';
        }
        if (f.status === 'committed' && s.day >= f.start) {
            if (age(s, p) < leagueOf(d).age || p.club && p.club !== 'SELF' && p.until > f.start && f.offer.fee === 0) {
                fail(s, f, 'Contrat futur annulé : conditions non réunies.');
                continue;
            }
            try {
                if (f.offer.media) {
                    if (age(s, p) < 16) throw Error('Âge média');
                    validateMedia(p, f.offer.media);
                }
                salaryCheck(s, d, f.offer.salary - (p.club === 'SELF' ? p.salary : 0));
            } catch {
                fail(s, f, 'Contrat futur annulé : plafond salarial dépassé.');
                continue;
            }
            const old = p.club;
            Object.assign(p, {
                club: 'SELF',
                divisionId: d.id,
                salary: f.offer.salary,
                buyout: f.offer.buyout,
                until: s.day + f.offer.months * 30,
                bonus: f.offer.bonus,
                signing: f.offer.signing,
                currentLeague: d.league,
                promise: f.offer.promise,
                promiseUntil: s.day + 84
            });
            if (s.community) delete s.community.contracts[p.id];
            attachMedia(s, p, f.offer.media);
            const seller = s.world!.clubs.find(x => x.id === old && old !== 'SELF');
            if (seller) {
                seller.cash += f.offer.fee;
                seller.income += f.offer.fee;
            } else if (!old && f.offer.fee) {
                money(s, 'Restitution indemnité non due ' + p.name, f.offer.fee);
            }
            for (const b of s.world!.bids.filter(b => b.playerId === p.id && ['pending', 'accepted'].includes(b.status))) b.status = 'refused';
            for (const n of s.recruitment!.negotiations.filter(n => n.playerId === p.id && ['pending', 'accepted', 'counter'].includes(n.status))) {
                n.status = 'refused';
                n.reply = 'Contrat futur exécuté.';
            }
            markRelocation(s, d);
            f.reserved = 0;
            f.status = 'signed';
            f.reply = 'Le joueur a rejoint son équipe.';
            message(s, p.name + ' rejoint ' + d.name + ' (accord futur).');
        }
    }
    for (const x of c.opens) {
        if (x.status !== 'registered') continue;
        const d = s.divisions.find(d => d.id === x.teamId);
        if (!d || d.league !== x.source) {
            x.status = 'cancelled';
            x.note = 'Équipe ou circuit modifié.';
            continue;
        }
        if (s.day < x.day) continue;
        const target = qualifierTargets(d).find(l => l.id === x.target), g = disciplines.find(g => g.id === d.game)!;
        const roster = lineup(s, d, g.size);
        if (!target || leagueConflict(s, target, d.id) || roster.length !== g.size) {
            x.status = 'eliminated';
            x.note = 'Forfait ou place incompatible.';
            continue;
        }
        const rating = roster.reduce((n, p) => n + p.rating, 0) / g.size + (d.training - 50) * .12;
        let wins = 0;
        for (let i = 0; i < 3; i++) {
            const opponent = target.strength - 10 + i * 3;
            const win = random(s) < 1 / (1 + Math.exp((opponent - rating) / 10));
            x.rounds.push({ opponent: ['Qualification', 'Demi-finale', 'Finale'][i], score: win ? '2–0' : '0–2' });
            if (!win) break;
            wins++;
        }
        if (wins === 3) {
            x.status = 'qualified';
            x.note = 'Place sportive obtenue dans ' + target.name;
            configure(d, target, Math.max(s.day, s.careerOptions?.firstSplitDay ?? 1));
            for (const p of s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id)) p.currentLeague = d.league;
            syncWorld(s);
            message(s, d.name + ' : ' + x.note);
        } else {
            x.status = 'eliminated';
            x.note = 'Élimination en qualification.';
            message(s, d.name + ' : ' + x.note);
        }
    }
}
