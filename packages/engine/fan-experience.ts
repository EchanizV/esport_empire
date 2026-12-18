import type { State, Player } from './engine';
import type { Brand } from './commercial-data';
import { brandAvailableInMarket } from './commercial-data';
import { brandFor } from './treasury';
import { age } from './ecosystem';
import { isLoaned } from './loans';
import { activeStream } from './community';
import { subregionFor } from './geography';
import { audienceFor, gain, syncAudience } from './marketing';
import { queueMessage } from './messages';

// All thresholds and financial values are fictional gameplay settings.
export const fanPolicy = {
    weeklyPlayerGrowthCap: 5000,
    recruitmentReachCap: 5000,
    eventCooldown: 14,
    membershipMaxPrice: 15,
    ambassadorClubShare: .2
} as const;
export const eventCatalog = {
    meetup: { label: 'Rencontre avec les joueurs', fixed: 120, perSeat: 2, appeal: .025 },
    watchparty: { label: 'Watch party', fixed: 180, perSeat: 3, appeal: .035 },
    convention: { label: 'Journée communautaire', fixed: 500, perSeat: 6, appeal: .05 }
} as const;
export type FanEventKind = keyof typeof eventCatalog;
export type PlayerAudience = { followers: number; image: number; updated: number; personalIncome: number };
export type Ambassador = {
    id: string; playerId: string; brandId: string; brandName: string; category: string;
    kind: 'club' | 'personal'; sponsorId?: string; divisionId: string;
    monthly: number; clubShare: number; ready: number; expires: number; end: number; nextDue: number;
    months: number; status: 'pending' | 'offered' | 'active' | 'expired' | 'cancelled';
    paidPlayer: number; paidClub: number;
};
export type FanEvent = {
    id: string; kind: FanEventKind; divisionId: string; country: string; game: string;
    day: number; booked: number; capacity: number; price: number; cost: number; attendance: number;
    revenue: number; gained: number; status: 'planned' | 'completed' | 'cancelled';
};
export type FanExperience = {
    lastWeek: number; knownPlayers: string[]; ambassadors: Ambassador[]; events: FanEvent[];
    serial: number; lastEvent: number; loyalty: number;
    membership: { enabled: boolean; price: number; members: number; nextDue: number; revenue: number };
};
export function setupFanExperience(s: State): FanExperience {
    return s.treasury!.fanExperience ??= {
        lastWeek: s.day, knownPlayers: s.players.filter(p => p.club === 'SELF').map(p => p.id),
        ambassadors: [], events: [], serial: 0, lastEvent: s.day - fanPolicy.eventCooldown,
        loyalty: 50, membership: { enabled: false, price: 5, members: 0, nextDue: 0, revenue: 0 }
    };
}
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
function integer(x: unknown, min: number, max: number): number {
    if (typeof x !== 'number' || !Number.isSafeInteger(x) || x < min || x > max) throw Error('Valeur communautaire invalide');
    return x;
}
export function playerAudience(s: State, p: Player): PlayerAudience {
    // Ratings provide a deterministic initial estimate, not actual social-media statistics.
    const base = Math.round(100 + Math.pow(p.rating / 100, 8) * (p.identityKind === 'real' ? 350000 : 60000));
    return p.publicAudience ?? { followers: base, image: clamp(Math.round(45 + p.morale * .35), 0, 100), updated: s.day, personalIncome: 0 };
}
function ownPlayer(s: State, id: string) {
    return s.players.find(p => p.id === id && p.club === 'SELF' && p.until > s.day && !isLoaned(s, p.id));
}
function activeSponsor(s: State, id: string) {
    return s.treasury!.sponsors.find(x => x.id === id && x.status === 'active' && x.start <= s.day && x.end > s.day);
}
export function ambassadorRequirement(brand: Brand) { return Math.max(1000, Math.ceil(brand.minFans * .3)); }
export function ambassadorConflict(s: State, p: Player, brandId: string, category: string) {
    return (s.treasury?.sponsors ?? []).some(x => x.status === 'active' && x.start <= s.day && x.end > s.day && x.brandId !== brandId && x.exclusive && ((x.scope ?? 'club') === 'club' || x.scope === p.divisionId) && brandFor(s, x.brandId)?.category === category);
}
function eligibleAmbassador(s: State, a: Ambassador) {
    const p = ownPlayer(s, a.playerId);
    if (!p || p.divisionId !== a.divisionId || age(s, p) < 18 || ambassadorConflict(s, p, a.brandId, a.category)) return undefined;
    if (a.kind === 'club') {
        const x = activeSponsor(s, a.sponsorId!);
        if (!x || x.brandId !== a.brandId || (x.scope !== 'club' && x.scope !== p.divisionId)) return undefined;
    }
    return p;
}
export function eventQuote(s: State, kind: string, divisionId: string, capacity: number, price: number) {
    if (!Object.hasOwn(eventCatalog, kind)) throw Error('Type d’événement inconnu');
    const config = eventCatalog[kind as FanEventKind], d = s.divisions.find(d => d.id === divisionId);
    if (!d) throw Error('Division inconnue');
    integer(capacity, 25, 5000); integer(price, 0, 100);
    const local = audienceFor(s, d.country, d.game), loyalty = s.treasury?.fanExperience?.loyalty ?? 50;
    const stars = s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id && p.until > s.day && !isLoaned(s,p.id)).reduce((n,p) => n + playerAudience(s,p).followers, 0);
    const demand = Math.floor((local * config.appeal + Math.sqrt(stars) * .5) * (.5 + loyalty / 100) / (1 + price / 15));
    const expected = Math.min(capacity, Math.max(0, demand));
    const cost = config.fixed + capacity * config.perSeat;
    return { cost, expected, revenue: expected * price, net: expected * price - cost, label: config.label };
}
function ledger(s: State, label: string, amount: number) {
    if (!amount) return;
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label, amount });
}
function notify(s: State, subject: string, reply: string) {
    queueMessage(s, subject, { kind: 'treasury', club: s.name, league: 'Supporters', reply });
}
export function fanAction(s: State, a: any): boolean {
    if (!['fan-ambassador-request','fan-ambassador-confirm','fan-ambassador-cancel','fan-event-plan','fan-event-cancel','fan-membership'].includes(a.type)) return false;
    if (s.director?.status === 'unemployed' || !s.divisions.length) throw Error('Aucun club actif');
    const f = setupFanExperience(s);
    if (a.type === 'fan-membership') {
        if (typeof a.enabled !== 'boolean') throw Error('Paramètre invalide');
        const price = integer(a.price, 1, fanPolicy.membershipMaxPrice);
        const m = f.membership;
        if (a.enabled && !m.enabled) { m.members = 0; m.nextDue = Math.max(s.day + 30, m.nextDue); }
        if (!a.enabled) m.members = 0;
        else if (m.enabled) m.members = Math.floor(s.fans * .02 * (f.loyalty / 100) / (1 + price / 5));
        m.enabled = a.enabled; m.price = price;
        return true;
    }
    if (a.type === 'fan-event-plan') {
        syncAudience(s);
        if (f.events.some(e => e.status === 'planned') || s.day < f.lastEvent + fanPolicy.eventCooldown) throw Error('Un événement maximum tous les 14 jours, sans chevauchement');
        const days = integer(a.days, 3, 14), quote = eventQuote(s, a.kind, a.divisionId, a.capacity, a.price);
        if (quote.cost > s.cash) throw Error('Trésorerie insuffisante');
        const d = s.divisions.find(d => d.id === a.divisionId)!;
        f.events.push({ id: `fan-${++f.serial}`, kind: a.kind, divisionId: d.id, country: d.country, game: d.game,
            day: s.day + days, booked: s.day, capacity: a.capacity, price: a.price, cost: quote.cost,
            attendance: 0, revenue: 0, gained: 0, status: 'planned' });
        f.lastEvent = s.day;
        ledger(s, 'Organisation : ' + quote.label, -quote.cost);
        return true;
    }
    if (a.type === 'fan-event-cancel') {
        const e = f.events.find(e => e.id === a.id && e.status === 'planned');
        if (!e) throw Error('Événement indisponible');
        e.status = 'cancelled'; f.lastEvent = s.day; // Booked venue costs are not refunded.
        return true;
    }
    if (a.type === 'fan-ambassador-request') {
        const p = ownPlayer(s, a.playerId), kind = a.kind;
        if (!p || age(s, p) < 18 || !p.divisionId || !['club', 'personal'].includes(kind)) throw Error('Joueur majeur sous contrat requis');
        const sponsor = kind === 'club' ? activeSponsor(s, a.sponsorId) : undefined;
        const brand = brandFor(s, kind === 'club' ? sponsor?.brandId ?? '' : a.brandId);
        if (!brand || (kind === 'club' && (!sponsor || sponsor.kind === 'facility' || (sponsor.scope !== 'club' && sponsor.scope !== p.divisionId)))) throw Error('Partenaire indisponible');
        if (kind === 'personal' && !brandAvailableInMarket(brand, subregionFor(p.nationality)?.id ?? 'GLOBAL')) throw Error('Marque indisponible sur le marché du joueur');
        const profile = playerAudience(s,p), months = integer(a.months, 1, 12);
        if (profile.followers < ambassadorRequirement(brand) || profile.image < 45) throw Error('Audience ou image du joueur insuffisante');
        if (ambassadorConflict(s,p,brand.id,brand.category)) throw Error('Exclusivité d’un sponsor du club');
        if (f.ambassadors.some(x => x.playerId === p.id && ['pending','offered','active'].includes(x.status) && (x.brandId === brand.id || x.category === brand.category))) throw Error('Un accord par secteur et par joueur');
        if (f.ambassadors.filter(x => x.playerId === p.id && ['pending','offered','active'].includes(x.status)).length >= 3) throw Error('Trois accords maximum par joueur');
        const end = Math.min(p.until, sponsor?.end ?? p.until, s.day + 3 + months * 30);
        if (end < s.day + 33) throw Error('Contrat joueur ou sponsor trop court (30 jours minimum après réponse)');
        const monthly = Math.max(50, Math.min(15000, Math.round(brand.base * .15), Math.round(profile.followers * .012 * profile.image / 70)));
        f.ambassadors.push({ id: `amb-${++f.serial}`, playerId: p.id, brandId: brand.id, brandName: brand.name, category: brand.category,
            kind, sponsorId: sponsor?.id, divisionId: p.divisionId, monthly, clubShare: kind === 'club' ? fanPolicy.ambassadorClubShare : 0,
            ready: s.day + 3, expires: Math.min(s.day + 10, end - 30), end, nextDue: 0, months, status: 'pending', paidPlayer: 0, paidClub: 0 });
        return true;
    }
    const deal = f.ambassadors.find(x => x.id === a.id);
    if (!deal || !['pending','offered','active'].includes(deal.status)) throw Error('Accord indisponible');
    if (a.type === 'fan-ambassador-cancel') { deal.status = 'cancelled'; return true; }
    if (deal.status !== 'offered' || s.day > deal.expires || !eligibleAmbassador(s, deal)) throw Error('Proposition indisponible');
    deal.status = 'active'; deal.end = Math.min(deal.end, s.day + deal.months * 30); deal.nextDue = s.day + 30;
    return true;
}
export function tickFanExperience(s: State) {
    if (s.director?.status === 'unemployed' || !s.divisions.length) return;
    const f = setupFanExperience(s);
    const roster = s.players.filter(p => p.club === 'SELF' && p.until > s.day && !isLoaned(s,p.id));
    for (const p of roster) {
        if (f.knownPlayers.includes(p.id)) continue;
        f.knownPlayers.push(p.id);
        const profile = playerAudience(s,p);
        const gained = Math.min(fanPolicy.recruitmentReachCap, Math.floor(profile.followers * .025));
        if (gained) gain(s, p.nationality, p.game, gained);
    }
    for (const a of f.ambassadors) {
        if (!['pending','offered','active'].includes(a.status)) continue;
        const p = eligibleAmbassador(s,a);
        if (!p || (a.status !== 'active' && s.day > a.expires) || s.day > a.end) { a.status = 'expired'; continue; }
        if (a.status === 'pending' && s.day >= a.ready) { a.status = 'offered'; notify(s,'Proposition ambassadeur', `${a.brandName} propose un accord à ${p.name}.`); }
        if (a.status === 'active' && s.day >= a.nextDue && a.nextDue <= a.end) {
            const club = Math.round(a.monthly * a.clubShare), player = a.monthly - club;
            a.paidClub += club; a.paidPlayer += player; a.nextDue += 30;
            const profile = p.publicAudience ??= playerAudience(s,p);
            profile.personalIncome += player;
            ledger(s, 'Ambassadeur : ' + a.brandName + ' / ' + p.name, club);
        }
        if (s.day >= a.end && a.status === 'active') a.status = 'expired';
    }
    for (const e of f.events) if (e.status === 'planned' && s.day >= e.day) {
        const d = s.divisions.find(d => d.id === e.divisionId && d.country === e.country && d.game === e.game);
        if (!d) { e.status = 'cancelled'; f.lastEvent = s.day; continue; }
        const q = eventQuote(s,e.kind,e.divisionId,e.capacity,e.price);
        e.attendance = q.expected; e.revenue = e.attendance * e.price;
        e.gained = Math.floor(e.attendance * .2); e.status = 'completed'; f.lastEvent = s.day;
        f.loyalty = clamp(f.loyalty + (e.attendance ? Math.min(5, Math.ceil(e.attendance/e.capacity*5)) : -2), 0, 100);
        ledger(s, 'Billetterie : ' + q.label, e.revenue);
        if (e.gained) gain(s,e.country,e.game,e.gained);
        notify(s, q.label + ' terminée', `${e.attendance}/${e.capacity} participants, ${e.revenue} € de recettes.`);
    }
    if (s.day >= f.lastWeek + 7) {
        for (const p of roster) {
            const profile = p.publicAudience ??= playerAudience(s,p), stream = activeStream(s,p);
            profile.image = clamp(Math.round(profile.image * .85 + (.5 * p.morale + 30) * .15), 0, 100);
            const grown = Math.min(fanPolicy.weeklyPlayerGrowthCap, Math.round(Math.sqrt(profile.followers) * (profile.image / 100) * (1 + (stream ? stream.hours / 20 : 0))));
            profile.followers += grown; profile.updated = s.day;
            if (grown) gain(s, p.nationality, p.game, Math.floor(grown * .08));
        }
        const m = f.membership;
        if (m.enabled) m.members = Math.floor(s.fans * .02 * (f.loyalty / 100) / (1 + m.price / 5));
        f.lastWeek = s.day;
    }
    const m = f.membership;
    if (m.enabled && s.day >= m.nextDue) {
        // Never credit missed billing cycles or charge again on the same day.
        const amount = m.members * m.price;
        m.revenue += amount; m.nextDue = s.day + 30;
        ledger(s, 'Abonnements club supporters', amount);
    }
}
