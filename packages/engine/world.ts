import { chooseTarget, type Motive } from './market-decisions';
import { catalogueOpponent, clubNameKey, documentedNames, fictionalClubName, isLegacyClubName } from './club-catalog';
import { relationScore } from './advanced';
import { markRealIdentity } from './identities';
import { paySellOn, pendingSale, loanShare } from './transfer-market';
import { settleStream } from './community';
import { enforceSlotFinance } from './finance';
import { staffSkill } from './staff';
import { queueMessage } from './messages';
import { realClubs } from './real-data';
import { reservedPlayer } from './career-options';
import { disciplines, type State, type Division, type Player } from './engine';
import {
    age,
    country,
    countries,
    region,
    leagueOf,
    findLeague,
    options,
    entry,
    leagues,
    configure,
    splitWindow,
    isLocal,
    lineup,
    scrimLineup,
    leagueSize
} from './ecosystem';
import { belongs, enrich, talentProfile } from './talent';
import { budgetCharge, salaryCheck, leagueConflict, teamPayroll } from './management';
export type Club = {
    id: string;
    name: string;
    game: string;
    country: string;
    league: string;
    cash: number;
    reputation: number;
    strategy: string;
    coachId: string;
    wins: number;
    losses: number;
    income: number;
    expenses: number;
    active: boolean;
    nameKind?: 'documented' | 'fictional' | 'custom';
    rosterKind?: 'documented' | 'simulated'
};
export type Coach = {
    id: string;
    name: string;
    game: string;
    country: string;
    age: number;
    style: string;
    skill: number;
    tactics: number;
    development: number;
    management: number;
    salary: number;
    club: string;
    teamId: string;
    until: number;
    trust: number
};
export type Bid = {
    motive?: Motive;
    counterFee?: number;
    rounds?: number;
    id: string;
    playerId: string;
    clubId: string;
    teamId: string;
    seller: string;
    fee: number;
    salary: number;
    day: number;
    expires: number;
    status: string
};
export type SlotNegotiation = {
    id: string;
    teamId: string;
    seller: string;
    game: string;
    league: string;
    country: string;
    offer: number;
    counter: number;
    sent: number;
    expires: number;
    status: 'pending' | 'counter' | 'accepted' | 'confirmed' | 'refused' | 'expired' | 'cancelled' | 'sold';
    reply: string;
    slotId?: string
};
export type Slot = {
    mode?: 'auction' | 'private';
    dealId?: string;
    settleOn?: number;
    id: string;
    game: string;
    league: string;
    country: string;
    seller: string;
    ask: number;
    end: number;
    status: string;
    bids: {
        clubId: string;
        teamId: string;
        amount: number;
        day: number
    }[];
    winner?: string;
    note: string
};
export type Permit = {
    playerId: string;
    country: string;
    status: 'pending' | 'approved' | 'refused' | 'required';
    ready: number;
    until: number;
    cost: number
};
export type World = {
    slotNegotiations?: SlotNegotiation[];
    version: number;
    academyCatalogue?: number;
    clubs: Club[];
    coaches: Coach[];
    bids: Bid[];
    slots: Slot[];
    agents: {
        id: string;
        name: string;
        commission: number;
        country: string
    }[];
    rumours: {
        day: number;
        text: string
    }[];
    relations: Record<string, {
        a: string;
        b: string;
        teamId: string;
        score: number;
        kind: string
    }>;
    leaders: Record<string, string>;
    requests: {
        playerId: string;
        teamId: string;
        day: number;
        status: string;
        reason: string
    }[];
    permits: Permit[];
    tactics: Record<string, {
        style: string;
        lineup: string[]
    }>;
    reports: Record<string, {
        style: string;
        opponent: string;
        maps: {
            name: string;
            score: string
        }[];
        players: {
            id: string;
            name: string;
            stats: Record<string, number>
        }[]
    }>;
    lastMeeting: Record<string, number>
};
const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
function hash(t: string) {
    let n = 2166136261;
    for (const c of t) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
}
const rng = (key: string) => {
    let n = hash(key);
    return () => {
        n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
        return n / 4294967296;
    };
};
const pick = <T>(a: T[], r: () => number) => a[Math.floor(r() * a.length)];
const styles = ['collectif', 'mécanique', 'équilibré', 'agressif', 'contrôle'];
const first = ['Alex', 'Mika', 'Noah', 'Hugo', 'Jin', 'Min', 'Riku', 'Luca', 'Elias', 'Mateo', 'Sam', 'Kai', 'Dani', 'Nico', 'Yun', 'Leo'];
const last = [
    'Park',
    'Moreau',
    'Silva',
    'Kim',
    'Martin',
    'Sato',
    'Rossi',
    'Lee',
    'Lind',
    'Costa',
    'Reed',
    'Novak',
    'Hansen',
    'Wang',
    'Keller'
];
function human(key: string) {
    const r = rng(key);
    return pick(first, r) + ' ' + pick(last, r);
}
function num(v: any, min: number, max: number) {
    if (!Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur invalide');
    return v as number;
}
function team(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    if (!d) throw Error('Équipe inconnue');
    return d;
}
function player(s: State, id: string) {
    const p = s.players.find(p => p.id === id);
    if (!p) throw Error('Joueur inconnu');
    return p;
}
function news(s: State, text: string) {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
    s.world!.rumours.unshift({ day: s.day, text });
    s.world!.rumours = s.world!.rumours.slice(0, 150);
}
function money(s: State, label: string, amount: number) {
    if (amount < 0 && s.cash + amount < 0) throw Error('Trésorerie insuffisante');
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label, amount });
}
function spend(s: State, d: Division, label: string, cost: number) {
    budgetCharge(s, d.id, cost);
    money(s, label, -cost);
}
export function countryProfile(cc: string) {
    const c = country(cc);
    const eu = ['FR', 'DE', 'ES', 'BE', 'NL', 'PL', 'SE', 'DK', 'IT', 'PT', 'GR', 'CZ', 'FI', 'IE', 'AT', 'RO', 'HU', 'SK', 'LT'];
    const langs: Record<string, string> = {
        FR: 'fr',
        DE: 'de',
        ES: 'es',
        KR: 'ko',
        CN: 'zh',
        JP: 'ja',
        BR: 'pt',
        PT: 'pt',
        RU: 'ru',
        BY: 'be',
        MN: 'mn',
        TR: 'tr',
        PL: 'pl',
        IT: 'it',
        VN: 'vi',
        TH: 'th',
        ID: 'id',
        MX: 'es',
        AR: 'es',
        CL: 'es',
        TW: 'zh',
        MA: 'ar',
        SA: 'ar',
        AE: 'ar',
        TN: 'ar',
        EG: 'ar',
        BE: 'fr',
        NL: 'nl',
        SE: 'sv',
        DK: 'da',
        NO: 'no',
        FI: 'fi',
        CZ: 'cs',
        RS: 'sr',
        GR: 'el',
        HU: 'hu',
        RO: 'ro',
        SK: 'sk',
        LT: 'lt',
        AT: 'de',
        CH: 'de',
        IN: 'hi',
        PH: 'fil'
    };
    return {
        language: langs[cc] ?? 'en',
        zone: eu.includes(cc) || cc === 'NO' || cc === 'CH' ? 'EU' : cc,
        cost: c?.cost ?? 1,
        employer: cc === 'FR' ? .40 : cc === 'US' ? .16 : cc === 'KR' ? .13 : cc === 'DE' ? .23 : eu.includes(cc) ? .25 : .18,
        corporate: cc === 'FR' ? .25 : cc === 'US' ? .21 : cc === 'KR' ? .22 : eu.includes(cc) ? .24 : .22,
        visaDays: cc === 'US' ? 60 : cc === 'KR' ? 30 : 45,
        visaCost: Math.round(900 * (c?.cost ?? 1))
    };
}
export function needsPermit(p: Player, cc: string) {
    return p.nationality !== cc && !(countryProfile(p.nationality).zone === 'EU' && countryProfile(cc).zone === 'EU');
}
export function visaEligible(s: State, p: Player, d: Division) {
    if (!needsPermit(p, d.country)) return true;
    const v = s.world?.permits.find(x => x.playerId === p.id && x.country === d.country);
    return !v || v.status === 'approved' && v.until > s.day;
}// anciens contrats sans dossier : droits acquis simulés
export function languageFit(p: Player, d: Division) {
    return countryProfile(p.nationality).language === countryProfile(d.country).language ? 100 : Math.min(100, 45 + hash(p.id + 'language') % 51 + Math.floor((p.projectTrainingDays ?? 0) / 3));
}
function makeCoach(s: State, game: string, cc: string, key: string, club = '', teamId = ''): Coach {
    const r = rng(key), skill = 45 + Math.floor(r() * 48);
    return {
        id: key,
        name: human(key),
        game,
        country: cc,
        age: 25 + Math.floor(r() * 24),
        style: pick(styles, r),
        skill,
        tactics: clamp(skill + r() * 18 - 9),
        development: clamp(skill + r() * 28 - 14),
        management: clamp(skill + r() * 28 - 14),
        salary: Math.max(1500, Math.round(skill * skill * countryProfile(cc).cost / 100) * 100 / 10),
        club,
        teamId,
        until: club ? s.day + 360 : 0,
        trust: 70
    };
}
export function seedLeague(s: State, l: ReturnType<typeof leagueOf>, cc: string, count = 9) {
    const w = s.world!, g = disciplines.find(x => x.id === l.game)!;
    if (!g) return;
    const used = new Set(s.players.filter(p => p.game === g.id).map(p => p.name.toLowerCase()));
    const documented = realClubs.flatMap(c => c.teams).filter(t => t.league === l.id && t.game === g.id);
    const excluded = s.divisions.filter(d => d.game === l.game).map(d => d.name === 'Équipe principale' ? s.name : d.name);
    for (let i = 0; i < count; i++) {
        const id = l.id + ':' + i;
        if (w.clubs.some(c => c.id === id)) continue;
        const name = catalogueOpponent(l, i, leagues, excluded);
        const taken = (n: string) => excluded.some(x => clubNameKey(x) === clubNameKey(n)) || w.clubs.some(c => c.game === l.game && clubNameKey(c.name) === clubNameKey(n));
        const actualName = !taken(name) ? name : documentedNames(l).find(n => !taken(n)) ?? freeFictionalName(l, i, taken);
        const r = rng(id), real = documented.find(t => t.name === actualName), nat = real?.country ?? (l.countries.includes(cc) ? cc : l.countries[0] ?? cc);
        const c: Club = {
            id,
            name: actualName,
            nameKind: documentedNames(l).includes(actualName) ? 'documented' : 'fictional',
            rosterKind: real ? 'documented' : 'simulated',
            game: g.id,
            country: nat,
            league: l.id,
            cash: Math.max(80000, l.slotPrice * 0.25 + (5 - l.tier) * 130000),
            reputation: clamp(l.strength - 10 + i),
            strategy: pick(['formation', 'performance', 'rentabilité'], r),
            coachId: 'coach-' + id,
            wins: 0,
            losses: 0,
            income: 0,
            expenses: 0,
            active: true
        };
        w.clubs.push(c);
        const coach = makeCoach(s, g.id, nat, c.coachId, id);
        if (real?.coach) coach.name = real.coach;
        w.coaches.push(coach);
        for (let j = 0; j < (real?.players.length ?? g.size + 1); j++) {
            const pid = 'world-' + id + '-' + j, rt = clamp(l.strength + (r() - .5) * 16, 25, 99);
            const playerNat = real?.nationalities[j] ?? nat, res = real?.residents?.includes(real.players[j]) ? l.region : region(g.id, playerNat);
            const p: Player = {
                id: pid,
                name: real?.players[j] ?? '',
                game: g.id,
                rating: rt,
                potential: clamp(rt + 5 + r() * 15, rt, 99),
                club: id,
                salary: Math.max(500, Math.round(rt * rt * countryProfile(nat).cost / 2)),
                buyout: rt * rt * (l.tier === 1 ? 60 : 8),
                until: s.day + 180 + Math.floor(r() * 540),
                morale: 75,
                bonus: 0,
                signing: 0,
                nationality: playerNat,
                residence: res,
                residenceSince: s.day,
                history: {},
                legalRegions: [res],
                currentLeague: l.id,
                age: Math.max(l.age, 17) + Math.floor(r() * 11) - Math.floor((s.day - 1) / 365),
                loyalty: 45 + Math.floor(r() * 40),
                promise: 'none',
                promiseUntil: 0,
                role: talentProfile(g.id).roles[j % talentProfile(g.id).roles.length],
                divisionId: ''
            };
            if (real) markRealIdentity(p);
            enrich(p, used);
            s.players.push(p);
        }
    }
}
export function assignLeagueRivals(s: State, d: Division) {
    const l = leagueOf(d), w = s.world!;
    const rivals = w.clubs.filter(c => c.game === d.game && c.league === d.league && c.active);
    const count = d.opponents.length;
    if (rivals.length < count) {
        seedLeague(s, l, d.country, Math.max(count, w.clubs.filter(c => c.id.startsWith(l.id + ':')).length + count - rivals.length));
    }
    const clubs = w.clubs.filter(c => c.game === d.game && c.league === d.league && c.active).slice(0, count);
    if (clubs.length !== count) return;
    d.opponentIds = clubs.map(c => c.id);
    d.opponents.forEach((o, i) => {
        o.name = clubs[i].name;
    });
}
export function setupWorld(s: State) {
    if (s.world) {
        s.world.slotNegotiations ??= [];
        return;
    }
    s.world = {
        version: 1,
        slotNegotiations: [],
        clubs: [],
        coaches: [],
        bids: [],
        slots: [],
        agents: countries.map(c => ({ id: 'agent-' + c.id, name: human('agent-' + c.id) + ' Agency', commission: 5 + hash(c.id) % 6, country: c.id })),
        rumours: [],
        relations: {},
        leaders: {},
        requests: [],
        permits: [],
        tactics: {},
        reports: {},
        lastMeeting: {}
    };
    syncWorld(s);
}
export function syncWorld(s: State) {
    const w = s.world!;
    for (const d of s.divisions) {
        const l = leagueOf(d);
        seedLeague(s, l, d.country, d.opponents.length);
        if (!d.opponentIds && d.played === 0) assignLeagueRivals(s, d);
        for (const other of leagues.filter(x => x.game === d.game && x.access === 'partner' && x.slotPrice > 0 && !s.divisions.some(t => t.league === x.id))) seedLeague(s, other, other.countries[0] ?? d.country, s.careerOptions?.status === 'real' ? leagueSize(other.id) : 2);
        if (!w.coaches.some(c => c.id === 'free-' + d.game + '-0')) {
            for (let i = 0; i < 8; i++) {
                const cc = i < 5 ? d.country : countries[(hash(d.game) + i) % countries.length].id;
                w.coaches.push(makeCoach(s, d.game, cc, 'free-' + d.game + '-' + i));
            }
        }
        const old = s.recruitment!.coaches[d.id];
        if (old && !w.coaches.some(c => c.teamId === d.id && c.club === 'SELF')) {
            const c = makeCoach(s, d.game, d.country, 'legacy-' + d.id + '-' + s.day, 'SELF', d.id);
            c.name = old.name;
            c.skill = old.skill;
            c.salary = s.staff.find(x => x.role === 'Coach' && x.divisionId === d.id)?.salary ?? 2200;
            w.coaches.push(c);
        }
        w.tactics[d.id] ??= { style: 'équilibré', lineup: [] };
    }
    ensureAcademyCatalogue(s);
    for (const c of w.coaches.filter(c => c.club === 'SELF' && !s.divisions.some(d => d.id === c.teamId))) {
        c.club = '';
        c.teamId = '';
        c.until = 0;
    }
}
export function agentFor(s: State, p: Player) {
    return s.world?.agents.find(a => a.country === p.nationality);
}
function coachDepart(s: State, c: Coach, reason: string) {
    const id = c.teamId;
    s.staff = s.staff.filter(x => !(x.role === 'Coach' && x.divisionId === id));
    delete s.recruitment!.coaches[id];
    delete s.management!.plans[id];
    for (const t of s.recruitment!.trials) if (t.teamId === id && t.status === 'active') t.status = 'cancelled';
    c.club = '';
    c.teamId = '';
    c.until = 0;
    news(s, c.name + ' : ' + reason);
}
export function relation(s: State, d: Division, a: Player, b: Player) {
    const key = [a.id, b.id].sort().join('|');
    return s.world!.relations[key] ??= ({
        a: a.id,
        b: b.id,
        teamId: d.id,
        score: clamp(50 + (a.nationality === b.nationality ? 12 : 0) + (hash(key) % 31 - 15)),
        kind: 'neutre'
    });
}
function visa(s: State, p: Player, d: Division, charge = true) {
    if (!needsPermit(p, d.country)) return;
    const w = s.world!, existing = w.permits.find(x => x.playerId === p.id && x.country === d.country);
    if (existing && (existing.status === 'pending' || existing.status === 'approved' && existing.until > s.day)) return;
    const profile = countryProfile(d.country);
    if (existing) Object.assign(existing, { status: 'pending', ready: s.day + profile.visaDays, until: 0, cost: profile.visaCost });
    else w.permits.push({ playerId: p.id, country: d.country, status: 'pending', ready: s.day + profile.visaDays, until: 0, cost: profile.visaCost });
    if (charge) spend(s, d, 'Dossier de travail ' + p.name, profile.visaCost);
    else money(s, 'Dossier de travail ' + p.name, -profile.visaCost);
}

const liveSlot = (x: Slot) => ['open', 'pending-approval'].includes(x.status);
export function announceSlot(s: State, x: Slot) {
    const l = findLeague(x.league, x.game, x.country);
    const seller = s.world!.clubs.find(c => c.id === x.seller);
    queueMessage(s, `Nouvelle enchère : ${seller?.name ?? s.name} — ${l?.name ?? x.league}`, { kind: 'auction', club: seller?.name ?? s.name, league: l?.name ?? x.league, amount: x.ask, day: x.end, slotId: x.id });
}
function slotContactMessage(s: State, n: SlotNegotiation, kind: 'private-reply' | 'private-confirmed' = 'private-reply') {
    const club = s.world!.clubs.find(c => c.id === n.seller)?.name ?? n.seller, l = findLeague(n.league, n.game, n.country)?.name ?? n.league;
    queueMessage(s, `${club} — ${l} : ${n.status} (${n.id})`, {
        kind,
        club,
        league: l,
        amount: n.status === 'counter' ? n.counter : n.offer,
        reply: n.reply,
        day: n.slotId ? s.world!.slots.find(x => x.id === n.slotId)?.settleOn : undefined,
        dealId: n.id,
        slotId: n.slotId
    });
}
function privateAvailable(s: State, n: SlotNegotiation) {
    const c = s.world!.clubs.find(c => c.id === n.seller && c.active && c.league === n.league), d = s.divisions.find(d => d.id === n.teamId), l = findLeague(n.league, n.game, n.country);
    return !!(c && d && l && d.game === l.game && d.league !== l.id && !leagueConflict(s, l, d.id) && !s.world!.slots.some(x => x.seller === n.seller && liveSlot(x) && x.id !== n.slotId));
}
function slotFunds(s: State, d: Division, amount: number, countryCode: string, league: ReturnType<typeof leagueOf>, exclude = '') {
    const cost = amount + (d.country === countryCode ? 0 : 20000), b = s.management!.budgets[d.id];
    const committed = s.world!.slots.filter(x => liveSlot(x) && x.id !== exclude).flatMap(x => x.bids.filter(b => b.clubId === 'SELF').map(b => ({ amount: b.amount + (s.divisions.find(d => d.id === b.teamId)?.country === x.country ? 0 : 20000), team: b.teamId })));
    if (s.cash < cost + committed.reduce((a, b) => a + b.amount, 0)) throw Error('Trésorerie insuffisante compte tenu des autres offres');
    if (b.market && b.spent + cost + committed.filter(x => x.team === d.id).reduce((a, b) => a + b.amount, 0) > b.market) throw Error('Budget de marché insuffisant');
    enforceSlotFinance(s, { teamId: d.id, league, country: countryCode, amount, exclude });
}
function tickPrivateSlots(s: State) {
    const w = s.world!;
    for (const n of w.slotNegotiations ?? []) {
        if (n.status === 'confirmed') {
            const x = w.slots.find(x => x.id === n.slotId);
            if (x && !liveSlot(x)) {
                n.status = x.status === 'sold' ? 'sold' : 'refused';
                n.reply = x.note;
            }
            continue;
        }
        if (!['pending', 'counter', 'accepted'].includes(n.status)) continue;
        if (!privateAvailable(s, n)) {
            n.status = 'cancelled';
            n.reply = 'Le club ou la place n’est plus disponible (cession concurrente, fermeture ou changement de ligue).';
            slotContactMessage(s, n);
            continue;
        }
        if (s.day > n.expires) {
            n.status = 'expired';
            n.reply = 'La proposition a expiré.';
            slotContactMessage(s, n);
            continue;
        }
        if (n.status !== 'pending' || s.day < n.sent + 2) continue;
        const c = w.clubs.find(c => c.id === n.seller)!, l = findLeague(n.league, n.game, n.country)!;
        const distressed = c.cash < l.slotPrice * .18, multiplier = distressed ? .9 : c.strategy === 'rentabilité' ? 1.15 : c.strategy === 'formation' ? 1.35 : 1.55;
        const minimum = Math.round(l.slotPrice * multiplier / 10000) * 10000;
        n.counter = minimum;
        if (n.offer === 0) {
            n.status = 'counter';
            n.reply = 'Nous ne sommes pas officiellement vendeurs, mais nous étudierions une proposition à partir de ce montant.';
        } else if (n.offer >= minimum) {
            n.status = 'accepted';
            n.reply = 'Nous acceptons le montant proposé, sous réserve d’une confirmation et de la validation de la ligue.';
        }
        else if (n.offer < minimum * .6) {
            n.status = 'refused';
            n.reply = 'Notre projet sportif reste prioritaire et votre proposition ne justifie pas une cession.';
        }
        else {
            n.status = 'counter';
            n.reply = 'Nous pouvons envisager une cession à un montant supérieur.';
        }
        slotContactMessage(s, n);
    }
}

export function worldAction(s: State, a: any) {
    const w = s.world!;
    switch (a.type) {
        case 'coach-hire':
            {
                const d = team(s, a.teamId), c = w.coaches.find(x => x.id === a.id);
                if (!c || c.club || c.game !== d.game || s.recruitment!.coaches[d.id]) throw Error('Coach indisponible ou poste occupé');
                const salary = num(a.salary, 1500, 100000), months = num(a.months, 6, 48);
                if (salary < c.salary || leagueOf(d).strength < c.skill - 35 && salary < c.salary * 1.6) throw Error('Le coach refuse le projet ou le salaire');
                salaryCheck(s, d, salary);
                spend(s, d, 'Signature coach ' + c.name, Math.round(salary * .5));
                Object.assign(c, { club: 'SELF', teamId: d.id, salary, until: s.day + months * 30, trust: 70 });
                s.staff.push({ role: 'Coach', salary, divisionId: d.id });
                s.recruitment!.coaches[d.id] = { name: c.name, skill: c.skill };
                delete s.management!.plans[d.id];
                news(s, c.name + ' rejoint ' + d.name);
                return true;
            }
        case 'coach-fire':
        case 'coach-renew':
            {
                const d = team(s, a.teamId), c = w.coaches.find(x => x.club === 'SELF' && x.teamId === d.id);
                if (!c) throw Error('Coach indisponible');
                if (a.type === 'coach-fire') {
                    spend(s, d, 'Indemnité coach ' + c.name, Math.ceil(c.salary * Math.max(0, c.until - s.day) / 30));
                    coachDepart(s, c, 'licenciement');
                } else {
                    const salary = num(a.salary, c.salary, 100000);
                    salaryCheck(s, d, salary - c.salary);
                    c.salary = salary;
                    c.until = s.day + num(a.months, 6, 48) * 30;
                    const st = s.staff.find(x => x.role === 'Coach' && x.divisionId === d.id);
                    if (st) st.salary = salary;
                }
                return true;
            }
        case 'world-bid':
            {
                const d = team(s, a.teamId), p = player(s, a.id);
                if (p.game !== d.game || p.club === 'SELF' || !p.club) throw Error('Transfert entre clubs requis');
                if (w.bids.some(b => b.playerId === p.id && b.clubId === 'SELF' && ['pending', 'counter', 'accepted'].includes(b.status))) throw Error('Offre déjà en cours');
                const fee = num(a.fee, 0, 10000000), salary = num(a.salary, 500, 100000);
                if (s.cash < fee) throw Error('Trésorerie insuffisante');
                w.bids.push({
                    id: 'bid-' + w.bids.length,
                    clubId: 'SELF',
                    teamId: d.id,
                    playerId: p.id,
                    seller: p.club,
                    fee,
                    salary,
                    day: s.day,
                    expires: s.day + 7,
                    status: 'pending'
                });
                return true;
            }
        case 'world-counter':
            {
                const b = w.bids.find(x => x.id === a.id && x.expires >= s.day && (x.clubId === 'SELF' && x.status === 'counter' || x.seller === 'SELF' && x.status === 'pending'));
                if (!b) throw Error('Négociation indisponible');
                const p = player(s, b.playerId);
                if (p.club !== b.seller || reservedPlayer(s, p.id) || pendingSale(s, p.id)) throw Error('Joueur indisponible');
                const fee = num(a.fee, 0, 10000000);
                if ((b.rounds ?? 0) >= 3) throw Error('Limite de contre-propositions atteinte');
                b.rounds = (b.rounds ?? 0) + 1;
                if (b.clubId === 'SELF') {
                    if (s.cash < fee) throw Error('Trésorerie insuffisante');
                    b.fee = fee;
                    b.day = s.day;
                    b.expires = s.day + 7;
                    b.status = 'pending';
                    delete b.counterFee;
                } else {
                    const c = w.clubs.find(c => c.id === b.clubId && c.active);
                    if (!c) throw Error('Acheteur indisponible');
                    if (fee <= c.cash - b.salary * 2 && fee <= Math.max(b.fee, p.buyout) * 1.25) {
                        b.fee = fee;
                        b.expires = s.day + 5;
                        news(s, 'Contre-proposition acceptée par ' + c.name + ' pour ' + p.name);
                    } else {
                        b.status = 'refused';
                        news(s, c.name + ' refuse la contre-proposition pour ' + p.name);
                    }
                }
                return true;
            }
        case 'world-bid-cancel':
            {
                const b = w.bids.find(x => x.id === a.id && x.clubId === 'SELF' && ['pending', 'counter', 'accepted'].includes(x.status));
                if (!b) throw Error('Offre indisponible');
                b.status = 'cancelled';
                return true;
            }
        case 'world-sell':
            {
                const b = w.bids.find(x => x.id === a.id && x.seller === 'SELF' && x.status === 'pending' && x.expires >= s.day), c = w.clubs.find(c => c.id === b?.clubId);
                if (!b || !c || !c.active || c.cash < b.fee) throw Error('Offre indisponible');
                const p = player(s, b.playerId);
                if (p.club !== 'SELF' || reservedPlayer(s, p.id) || pendingSale(s, p.id)) throw Error('Joueur indisponible ou accord futur signé');
                if (a.accept !== true) {
                    b.status = 'refused';
                    return true;
                }
                if (p.loyalty > 85 && b.salary < p.salary * 1.5) throw Error('Le joueur refuse de quitter votre club');
                settleStream(s, p);
                c.cash -= b.fee;
                c.expenses += b.fee;
                money(s, 'Transfert ' + p.name, b.fee);
                Object.assign(p, {
                    club: c.id,
                    divisionId: '',
                    currentLeague: c.league,
                    salary: b.salary,
                    until: s.day + 360,
                    buyout: Math.max(b.fee, p.rating * 1000),
                    promise: 'none'
                });
                b.status = 'signed';
                for (const other of w.bids.filter(x => x !== b && x.playerId === p.id && ['pending', 'accepted', 'counter'].includes(x.status))) other.status = 'refused';
                for (const tactic of Object.values(w.tactics)) if (tactic.lineup.includes(p.id)) tactic.lineup = [];
                news(s, p.name + ' rejoint ' + c.name);
                return true;
            }
        case 'slot-directory':
            {
                const d = team(s, a.teamId), l = leagues.find(l => l.id === a.league && l.game === d.game && l.access === 'partner' && l.slotPrice > 0);
                if (!l) throw Error('Ligue partenaire inconnue');
                seedLeague(s, l, l.countries.includes(d.country) ? d.country : l.countries[0], leagueSize(l.id) - (s.divisions.some(d => d.league === l.id) ? 1 : 0));
                return true;
            }
        case 'slot-contact':
            {
                const d = team(s, a.teamId), c = w.clubs.find(c => c.id === a.id && c.active), l = c && findLeague(c.league, c.game, c.country);
                if (!c || !l || l.game !== d.game || l.access !== 'partner' || !l.slotPrice || d.league === l.id || leagueConflict(s, l, d.id)) throw Error('Ce slot ne peut pas être acquis par cette équipe');
                if (w.slots.some(x => x.seller === c.id && liveSlot(x))) throw Error('Ce club a déjà engagé une cession : consultez les annonces');
                const n = (w.slotNegotiations ??= []).find(n => n.seller === c.id && n.teamId === d.id && ['pending', 'counter', 'accepted', 'confirmed'].includes(n.status));
                if (n) throw Error('Une négociation est déjà active');
                if (w.slotNegotiations.some(n => n.seller === c.id && n.teamId === d.id && n.sent > s.day - 7)) throw Error('Attendez avant de recontacter ce club');
                const offer = num(a.amount, 0, 100000000);
                if (offer) slotFunds(s, d, offer, c.country, l);
                w.slotNegotiations.push({
                    id: 'deal-' + w.slotNegotiations.length,
                    teamId: d.id,
                    seller: c.id,
                    game: c.game,
                    league: c.league,
                    country: c.country,
                    offer,
                    counter: 0,
                    sent: s.day,
                    expires: s.day + 12,
                    status: 'pending',
                    reply: 'Approche envoyée. Réponse sous deux jours.'
                });
                return true;
            }
        case 'slot-counter':
            {
                const n = w.slotNegotiations?.find(n => n.id === a.id && n.teamId === a.teamId && n.status === 'counter');
                if (!n || s.day > n.expires || !privateAvailable(s, n)) throw Error('Négociation indisponible');
                const d = team(s, n.teamId), amount = num(a.amount, 1, 100000000);
                slotFunds(s, d, amount, n.country, findLeague(n.league, n.game, n.country)!);
                n.offer = amount;
                n.sent = s.day;
                n.expires = s.day + 12;
                n.status = 'pending';
                n.reply = 'Nouvelle proposition envoyée.';
                return true;
            }
        case 'slot-confirm':
            {
                const n = w.slotNegotiations?.find(n => n.id === a.id && n.teamId === a.teamId && n.status === 'accepted');
                if (!n || s.day > n.expires || !privateAvailable(s, n)) throw Error('Accord indisponible');
                const d = team(s, n.teamId);
                slotFunds(s, d, n.offer, n.country, findLeague(n.league, n.game, n.country)!);
                const day = splitWindow(s, d) && s.day + 1 - d.splitStart < 7 ? s.day + 1 : Math.max(s.day + 1, d.splitStart + 84);
                const x: Slot = {
                    id: 'slot-' + w.slots.length,
                    mode: 'private',
                    dealId: n.id,
                    game: n.game,
                    league: n.league,
                    country: n.country,
                    seller: n.seller,
                    ask: n.offer,
                    end: s.day,
                    settleOn: day,
                    status: 'pending-approval',
                    bids: [{ clubId: 'SELF', teamId: d.id, amount: n.offer, day: s.day }],
                    note: 'Accord privé : validation de la ligue en attente'
                };
                w.slots.push(x);
                n.slotId = x.id;
                n.status = 'confirmed';
                n.reply = x.note;
                slotContactMessage(s, n, 'private-confirmed');
                return true;
            }
        case 'slot-cancel':
            {
                const n = w.slotNegotiations?.find(n => n.id === a.id && n.teamId === a.teamId && ['pending', 'counter', 'accepted'].includes(n.status));
                if (!n) throw Error('Négociation non annulable');
                n.status = 'cancelled';
                n.reply = 'Approche retirée par votre direction.';
                return true;
            }
        case 'slot-bid':
            {
                const d = team(s, a.teamId), x = w.slots.find(x => x.id === a.id && x.status === 'open' && x.end > s.day && x.mode !== 'private');
                if (!x || x.seller === 'SELF' || x.game !== d.game) throw Error('Slot indisponible');
                const l = findLeague(x.league, x.game, x.country)!;
                if (d.league === l.id || leagueConflict(s, l, d.id)) throw Error('Conflit de propriété');
                const highest = Math.max(0, ...x.bids.map(b => b.amount)), minimum = highest ? Math.max(x.ask, highest + 10000) : x.ask;
                const amount = num(a.amount, minimum, 100000000);
                slotFunds(s, d, amount, x.country, l, x.id);
                x.bids = x.bids.filter(b => b.clubId !== 'SELF');
                x.bids.push({ clubId: 'SELF', teamId: d.id, amount, day: s.day });
                return true;
            }
        case 'slot-list':
            {
                const d = team(s, a.teamId), l = leagueOf(d);
                if (l.access !== 'partner' || l.slotPrice <= 0 || w.slots.some(x => x.seller === 'SELF' && x.winner === d.id && liveSlot(x))) throw Error('Place non cessible ou déjà en vente');
                w.slots.push({
                    id: 'slot-' + w.slots.length,
                    game: d.game,
                    league: d.league,
                    country: d.country,
                    seller: 'SELF',
                    winner: d.id,
                    ask: num(a.amount, 10000, 100000000),
                    end: s.day + 7,
                    status: 'open',
                    bids: [],
                    note: 'Vente sous réserve de validation'
                });
                return true;
            }
        case 'tactics':
            {
                const d = team(s, a.teamId), ids = a.lineup;
                if (!styles.includes(a.style) || !Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some(id => !s.players.some(p => p.id === id && belongs(s, p, d) && !p.academySquad && !p.reserveSquad))) throw Error('Composition invalide');
                const g = disciplines.find(g => g.id === d.game)!;
                if (ids.length && ids.length !== g.size) throw Error('Sélectionnez exactement ' + g.size + ' titulaires ou aucun (automatique)');
                w.tactics[d.id] = { style: a.style, lineup: ids };
                return true;
            }
        case 'leader':
            {
                const d = team(s, a.teamId), p = player(s, a.id);
                if (!belongs(s, p, d)) throw Error('Capitaine invalide');
                w.leaders[d.id] = p.id;
                return true;
            }
        case 'mediate':
            {
                const d = team(s, a.teamId), p = player(s, a.id), q = player(s, a.otherId);
                if (p === q || !belongs(s, p, d) || !belongs(s, q, d) || !s.recruitment!.coaches[d.id] && !s.staff.some(x => x.role === 'Coach' && !x.divisionId)) throw Error('Coach et deux joueurs requis');
                if (w.lastMeeting[d.id] === s.day) throw Error('Une médiation par jour');
                w.lastMeeting[d.id] = s.day;
                const x = relation(s, d, p, q), c = w.coaches.find(x => x.club === 'SELF' && x.teamId === d.id), delta = clamp((c?.management ?? 65) / 10 - 4 + (hash(s.day + x.a) % 7 - 3), -5, 10);
                x.score = clamp(x.score + delta);
                p.morale = clamp(p.morale + delta);
                q.morale = clamp(q.morale + delta);
                news(s, 'Médiation ' + p.name + ' / ' + q.name + ' : ' + (delta >= 0 ? 'dialogue constructif' : 'désaccord persistant'));
                return true;
            }
        case 'departure-response':
            {
                const x = w.requests.find(x => x.playerId === a.id && x.status === 'open' && (!a.teamId || x.teamId === a.teamId));
                if (!x) throw Error('Demande indisponible');
                const p = player(s, x.playerId);
                if (p.club !== 'SELF') throw Error('Joueur parti');
                if (a.accept === true) {
                    x.status = 'listed';
                    p.buyout = Math.min(p.buyout || p.rating * 1000, p.rating * 1000);
                } else {
                    x.status = 'refused';
                    p.morale = clamp(p.morale - 8);
                }
                return true;
            }
        case 'visa-request':
            {
                const d = team(s, a.teamId), p = player(s, a.id);
                if (!belongs(s, p, d)) throw Error('Joueur hors effectif');
                visa(s, p, d);
                return true;
            }
        default:
            return false;
    }
}
function transferAI(s: State, p: Player, c: Club, salary: number, fee: number) {
    const old = s.world!.clubs.find(x => x.id === p.club);
    if (old) {
        const net = fee - paySellOn(s, p, p.club, fee);
        old.cash += net;
        old.income += net;
    }
    c.cash -= fee;
    c.expenses += fee;
    Object.assign(p, {
        rookie: false,
        club: c.id,
        divisionId: '',
        currentLeague: c.league,
        salary,
        until: s.day + 360,
        buyout: Math.max(p.rating * 1000, fee),
        promise: 'none'
    });
    const size = disciplines.find(g => g.id === c.game)!.size;
    const roster = s.players.filter(q => q.club === c.id);
    if (roster.length > size + 2) {
        const q = roster.filter(q => q.id !== p.id && !reservedPlayer(s, q.id)).sort((a, b) => a.rating - b.rating)[0];
        if (!q) return;
        const cost = Math.ceil(q.salary * Math.max(0, q.until - s.day) / 30);
        if (c.cash >= cost) {
            c.cash -= cost;
            c.expenses += cost;
            Object.assign(q, { club: '', currentLeague: '', until: 0, buyout: 0 });
        }
    }
}
function clubStrength(s: State, c: Club) {
    const g = disciplines.find(g => g.id === c.game)!;
    const roster = s.players.filter(p => p.club === c.id).sort((a, b) => b.rating - a.rating).slice(0, g.size);
    return roster.length === g.size ? roster.reduce((n, p) => n + p.rating, 0) / g.size : 30;
}
export function syncOpponents(s: State) {
    for (const d of s.divisions) for (let i = 0; i < d.opponents.length; i++) {
        const c = s.world!.clubs.find(c => c.id === d.league + ':' + i && c.active);
        if (c && c.league === d.league) d.opponents[i].rating = clubStrength(s, c);
        else if (c) d.opponents[i].rating = 30;
    }
}
export function competingOffer(s: State, p: Player) {
    return s.world?.bids.filter(b => b.playerId === p.id && b.clubId !== 'SELF' && b.status === 'pending' && b.expires >= s.day).sort((a, b) => b.salary - a.salary)[0];
}
export function finishSigning(s: State, p: Player, d: Division, oldClub: string, fee: number) {
    if (transferApprovalForOld(s, p, oldClub, fee)) {
        const commission = Math.round(fee * (agentFor(s, p)?.commission ?? 5) / 100);
        if (commission) money(s, 'Commission agent ' + p.name, -commission);
    }
    const c = s.world!.clubs.find(x => x.id === oldClub);
    if (c) {
        const net = fee - paySellOn(s, p, oldClub, fee);
        c.cash += net;
        c.income += net;
    }
    for (const b of s.world!.bids.filter(b => b.playerId === p.id && ['pending', 'accepted', 'counter'].includes(b.status))) b.status = b.clubId === 'SELF' ? 'signed' : 'refused';
    if (needsPermit(p, d.country)) visa(s, p, d, false);
}
function transferApprovalForOld(s: State, p: Player, oldClub: string, fee: number) {
    return s.world?.bids.some(b => b.playerId === p.id && b.clubId === 'SELF' && b.status === 'accepted' && b.seller === oldClub && b.fee <= fee && b.expires >= s.day);
}
export function transferApproval(s: State, p: Player, fee: number) {
    const b = s.world?.bids.find(b => b.playerId === p.id && b.clubId === 'SELF' && b.status === 'accepted' && b.seller === p.club && b.fee <= fee && b.expires >= s.day);
    return !!b;
}
function slotTick(s: State, r: () => number) {
    const w = s.world!;
    for (const x of w.slots.filter(liveSlot)) {
        const l = findLeague(x.league, x.game, x.country);
        if (!l) {
            x.status = 'rejected';
            continue;
        }
        if (x.status === 'open' && s.day < x.end && s.day % 2 === 0) {
            const buyer = w.clubs.filter(c => c.active && c.game === x.game && c.league !== x.league && c.id !== x.seller && c.cash >= Math.max(x.ask, Math.max(0, ...x.bids.map(b => b.amount)) + 10000) && region(c.game, c.country) === l.region).sort((a, b) => b.cash - a.cash)[0];
            if (buyer && !x.bids.some(b => b.clubId === buyer.id)) x.bids.push({
                clubId: buyer.id,
                teamId: '',
                amount: Math.min(buyer.cash, Math.max(Math.max(0, ...x.bids.map(b => b.amount)) + 10000, Math.round(x.ask * (1 + r() * .12)))),
                day: s.day
            });
        }
        if (x.status === 'open' && s.day < x.end) continue;
        if (x.status === 'pending-approval' && s.day < (x.settleOn ?? x.end)) continue;
        const bids = x.bids.slice().sort((a, b) => b.amount - a.amount);
        if (x.status === 'open' && bids.length && (bids[0].clubId === 'SELF' || x.seller === 'SELF')) {
            const d = s.divisions.find(d => d.id === (x.seller === 'SELF' ? x.winner : bids[0].teamId));
            if (d && !splitWindow(s, d)) {
                x.status = 'pending-approval';
                x.settleOn = d.splitStart + 84;
                x.note = 'Enchère clôturée : validation au prochain intersplit';
                continue;
            }
        }
        let done = false, financeRefusal = '';
        for (const b of bids) {
            if (b.clubId === 'SELF') {
                const d = s.divisions.find(d => d.id === b.teamId), seller = w.clubs.find(c => c.id === x.seller && c.active && c.league === x.league);
                if (!d || !seller || d.league === l.id || !splitWindow(s, d) || leagueConflict(s, l, d.id) || s.fans < 5000 || s.cash < b.amount) continue;
                const budget = s.management!.budgets[d.id];
                if (budget.market && budget.spent + b.amount > budget.market) continue;
                const cost = b.amount + (d.country === x.country ? 0 : 20000);
                if (s.cash < cost || budget.market && budget.spent + cost > budget.market) continue;
                const projected = teamPayroll(s, d) - Math.round(leagueOf(d).fee * (country(d.country)?.cost ?? 1)) + Math.round(l.fee * (country(x.country)?.cost ?? 1));
                if (budget.monthly && projected > budget.monthly) continue;
                try {
                    enforceSlotFinance(s, { teamId: d.id, league: l, country: x.country, amount: b.amount, exclude: x.id });
                } catch (e) {
                    financeRefusal = (e as Error).message;
                    continue;
                }
                seedLeague(s, l, x.country, 10);
                spend(s, d, 'Slot négocié ' + l.name, cost);
                seller.cash += b.amount;
                seller.income += b.amount;
                seller.league = entry(seller.game, seller.country).id;
                for (const p of s.players.filter(p => p.club === seller.id)) p.currentLeague = seller.league;
                d.country = x.country;
                configure(d, l, Math.max(s.day, s.careerOptions?.firstSplitDay ?? 1));
                assignLeagueRivals(s, d);
                markRelocation(s, d);
                for (const p of s.players.filter(p => belongs(s, p, d))) p.currentLeague = l.id;
                for (const scrim of s.management!.scrims.filter(q => q.teamId === d.id && ['pending', 'accepted'].includes(q.status))) {
                    scrim.status = 'cancelled';
                    scrim.reason = 'Changement de ligue';
                }
                x.winner = 'SELF';
                done = true;
                break;
            } else {
                const c = w.clubs.find(c => c.id === b.clubId && c.active);
                if (!c || c.cash < b.amount) continue;
                if (x.seller === 'SELF') {
                    const d = s.divisions.find(d => d.id === x.winner && d.league === x.league);
                    if (!d || !splitWindow(s, d)) continue;
                    const fallback = entry(d.game, d.country);
                    if (leagueConflict(s, fallback, d.id)) continue;
                    c.cash -= b.amount;
                    c.expenses += b.amount;
                    money(s, 'Revente du slot ' + l.name, b.amount);
                    configure(d, fallback, Math.max(s.day, s.careerOptions?.firstSplitDay ?? 1));
                    for (const p of s.players.filter(p => belongs(s, p, d))) p.currentLeague = fallback.id;
                } else {
                    const seller = w.clubs.find(c => c.id === x.seller && c.active && c.league === x.league);
                    if (!seller) continue;
                    c.cash -= b.amount;
                    c.expenses += b.amount;
                    seller.cash += b.amount;
                    seller.income += b.amount;
                    seller.league = entry(seller.game, seller.country).id;
                    for (const p of s.players.filter(p => p.club === seller.id)) p.currentLeague = seller.league;
                }
                c.league = l.id;
                c.country = x.country;
                for (const p of s.players.filter(p => p.club === c.id)) p.currentLeague = l.id;
                x.winner = c.id;
                done = true;
                break;
            }
        }
        x.status = done ? 'sold' : 'rejected';
        x.note = done ? 'Transaction validée par l’éditeur (simulation)' : (financeRefusal || 'Aucune offre éligible : financement, propriété, calendrier ou visibilité');
        if (financeRefusal) queueMessage(s, 'Direction financière : acquisition refusée (' + x.id + ')', {
            kind: 'finance-review',
            club: s.name,
            league: l.name,
            reply: financeRefusal,
            amount: bids.find(b => b.clubId === 'SELF')?.amount
        });
        queueMessage(s, 'Marché des slots · ' + l.name + ' : ' + x.note + ' (' + x.id + ')', {
            kind: 'slot-result',
            club: w.clubs.find(c => c.id === x.seller)?.name ?? s.name,
            league: l.name,
            reply: x.note,
            amount: bids[0]?.amount,
            slotId: x.id,
            dealId: x.dealId
        });
    }
}
export function tickWorld(s: State) {
    const w = s.world!, r = rng('world:' + s.seed + ':' + s.day);
    for (const v of w.permits) {
        if (v.status === 'pending' && s.day >= v.ready) {
            v.status = r() < .9 ? 'approved' : 'refused';
            v.until = v.status === 'approved' ? s.day + 730 : 0;
            news(s, 'Dossier de travail ' + (s.players.find(p => p.id === v.playerId)?.name ?? '') + ' : ' + v.status);
        } else if (v.status === 'approved' && v.until <= s.day) v.status = 'refused';
    }
    for (const c of w.coaches.filter(c => c.club === 'SELF')) {
        const p = s.management!.plans[c.teamId];
        if (p) c.trust = p.trust;
        if (c.until <= s.day) coachDepart(s, c, 'fin de contrat');
        else if (c.trust < 25 && s.day % 7 === 0 && r() < .4) coachDepart(s, c, 'démission après désaccords');
    }
    for (const b of w.bids.filter(b => ['pending', 'accepted', 'counter'].includes(b.status))) {
        const p = s.players.find(p => p.id === b.playerId);
        if (!p || p.club !== b.seller || reservedPlayer(s, p.id)) {
            b.status = 'refused';
            continue;
        }
        if (s.day > b.expires) {
            b.status = 'expired';
            continue;
        }
        if (b.clubId === 'SELF' && b.status === 'pending' && s.day >= b.day + 2) {
            const seller = w.clubs.find(c => c.id === p.club);
            const min = Math.ceil(p.buyout * (seller && seller.cash < 100000 ? .65 : p.until - s.day < 90 ? .55 : .85) * (1 - (relationScore(s, p.club) - 50) / 500));
            b.status = b.fee >= min ? 'accepted' : 'counter';
            b.counterFee = b.status === 'counter' ? min : undefined;
            news(s, 'Offre de transfert ' + p.name + ' : ' + (b.status === 'accepted' ? 'accord du club' : 'indemnité demandée ' + min + ' €'));
        } else if (b.clubId !== 'SELF' && b.seller !== 'SELF' && s.day >= b.day + 3) {
            const c = w.clubs.find(c => c.id === b.clubId && c.active);
            const hasBetter = w.bids.some(x => x !== b && x.playerId === p.id && x.status === 'pending' && x.salary > b.salary);
            if (c && c.cash >= b.fee && !hasBetter && b.salary >= p.salary && (!p.club || b.fee >= Math.ceil(p.buyout * .85))) {
                const offers = s.recruitment!.negotiations.filter(n => n.playerId === p.id && ['accepted', 'pending'].includes(n.status));
                if (offers.some(n => n.offer.salary >= b.salary * 1.1) && r() < .7) continue;
                transferAI(s, p, c, b.salary, b.fee);
                b.status = 'signed';
                for (const n of offers) {
                    n.status = 'refused';
                    n.reply = 'Le joueur a choisi ' + c.name;
                }
                news(s, p.name + ' signe chez ' + c.name);
            } else b.status = 'refused';
        }
    }
    if (s.day % 7 === 0) {
        syncWorld(s);
        const poolByGame = new Map<string, Player[]>();
        for (const p of s.players) {
            const arr = poolByGame.get(p.game) ?? [];
            arr.push(p);
            poolByGame.set(p.game, arr);
        }
        for (const c of w.clubs.filter(c => c.active)) {
            const l = findLeague(c.league, c.game, c.country);
            if (!l) continue;
            const pool = poolByGame.get(c.game) ?? [], g = disciplines.find(g => g.id === c.game)!;
            const roster = pool.filter(p => p.club === c.id);
            const reserve = roster.reduce((n, p) => n + p.salary, 0) * (c.strategy === 'rentabilité' ? 3 : c.strategy === 'formation' ? 2 : 1);
            const spendable = Math.max(0, c.cash - reserve);
            const rt = roster.length ? roster.reduce((n, p) => n + p.rating, 0) / roster.length : 0;
            const coach = w.coaches.find(x => x.id === c.coachId);
            if (coach && coach.until <= s.day) {
                const replacement = w.coaches.filter(x => !x.club && x.game === c.game && x.salary * 6 < c.cash).sort((a, b) => b.skill - a.skill)[0];
                if (replacement && replacement.skill > coach.skill + 5) {
                    coach.club = '';
                    coach.until = 0;
                    replacement.club = c.id;
                    replacement.until = s.day + 360;
                    c.coachId = replacement.id;
                } else {
                    coach.until = s.day + 360;
                    coach.salary = Math.round(coach.salary * 1.05);
                }
            }
            if (roster.length < g.size + 1 && c.cash > 1000) {
                const candidates = pool.filter(p => !p.club && !reservedPlayer(s, p.id) && age(s, p) >= l.age && isLocal(p, l));
                const target = chooseTarget(candidates, roster, c.strategy, spendable, true);
                if (target) transferAI(s, target.player, c, target.player.salary, 0);
            } else if (r() < .10 || pool.some(p => p.club === 'SELF' && p.transferListed)) {
                const candidates = pool.filter(p => p.club !== c.id && !reservedPlayer(s, p.id) && !pendingSale(s, p.id) && age(s, p) >= l.age && isLocal(p, l) && (p.rating > rt + 4 || p.club === 'SELF' && p.transferListed) && p.rating <= l.strength + 10 && p.salary * 4 + Math.ceil(p.buyout * .85) < spendable && !w.bids.some(b => b.clubId === c.id && b.playerId === p.id && b.status === 'pending'));
                const listed = candidates.filter(p => p.club === 'SELF' && p.transferListed);
                const target = chooseTarget(listed, roster, c.strategy, spendable)
                    ?? chooseTarget(candidates, roster, c.strategy, spendable);
                if (target) {
                    const p = target.player, fee = p.club ? Math.ceil(p.buyout * .9) : 0;
                    const salary = Math.round(p.salary * (1.12 + r() * .3));
                    w.bids.push({
                        id: 'bid-' + w.bids.length,
                        clubId: c.id,
                        teamId: p.club === 'SELF' ? p.divisionId ?? '' : '',
                        motive: target.motive,
                        playerId: p.id,
                        seller: p.club,
                        fee,
                        salary,
                        day: s.day,
                        expires: s.day + 7,
                        status: 'pending'
                    });
                    if (p.club === 'SELF' && p.projectTerms?.higherLeague && (p.projectTermsUntil ?? 0) > s.day) {
                        const own = s.divisions.find(d => belongs(s, p, d));
                        if (own && l.tier < leagueOf(own).tier) {
                            p.transferListed = true;
                            news(s, 'Clause projet : ' + p.name + ' est disponible pour négocier avec ' + c.name + ' (ligue supérieure).');
                        }
                    }
                    if (p.club === 'SELF' || s.shortlist.includes(p.id)) news(s, 'Offre de transfert : ' + c.name + ' propose ' + fee + ' € pour ' + p.name);
                }
            }
        }
        for (const d of s.divisions) {
            const roster = s.players.filter(p => belongs(s, p, d));
            let sum = 0, count = 0;
            for (let i = 0; i < roster.length; i++)for (let j = i + 1; j < roster.length; j++) {
                const a = roster[i], b = roster[j], x = relation(s, d, a, b);
                x.teamId = d.id;
                x.score = clamp(x.score + (r() - .5) * 8 + (a.personality === 'Collectif' || b.personality === 'Collectif' ? 2 : 0) + (a.morale + b.morale - 140) * .04);
                x.kind = x.score >= 75 ? 'amitié' : x.score <= 30 ? 'rivalité' : 'neutre';
                if (x.kind === 'rivalité') {
                    a.morale = clamp(a.morale - 2);
                    b.morale = clamp(b.morale - 2);
                }
                sum += x.score;
                count++;
            }
            if (count) {
                const leader = roster.find(p => p.id === w.leaders[d.id]);
                const leadership = leader ? (leader.personality === 'Collectif' ? 3 : 1) + (leader.morale - 70) / 20 : 0;
                s.recruitment!.cohesion[d.id] = clamp((sum / count - 50) / 3 + leadership, -15, 15);
            }
            for (const p of roster) {
                if (p.morale < 35 && !w.requests.some(x => x.playerId === p.id && ['open', 'listed'].includes(x.status))) {
                    w.requests.push({ playerId: p.id, teamId: d.id, day: s.day, status: 'open', reason: 'Moral et projet sportif insuffisants' });
                    news(s, p.name + ' demande à quitter ' + d.name);
                }
            }
        }
        syncOpponents(s);
    }
    if (s.day % 30 === 0) {
        const wageByClub = new Map<string, number>();
        for (const p of s.players) if (p.club) wageByClub.set(p.club, (wageByClub.get(p.club) ?? 0) + p.salary);
        for (const c of w.clubs.filter(c => c.active)) {
            const wages = (wageByClub.get(c.id) ?? 0) + (w.coaches.find(x => x.id === c.coachId)?.salary ?? 0);
            const profile = countryProfile(c.country), l = findLeague(c.league, c.game, c.country);
            const cost = Math.round(wages * (1 + profile.employer) + (l?.fee ?? 0));
            const income = Math.round(c.reputation * 900 + (l?.tier === 1 ? 150000 : 10000));
            c.cash += income - cost;
            c.income += income;
            c.expenses += cost;
            if (c.cash < 0) {
                c.active = false;
                for (const p of s.players.filter(p => p.club === c.id)) {
                    p.club = '';
                    p.currentLeague = '';
                    p.until = 0;
                    p.buyout = 0;
                }
                const coach = w.coaches.find(x => x.id === c.coachId);
                if (coach) {
                    coach.club = '';
                    coach.until = 0;
                }
                news(s, c.name + ' cesse son activité (insolvabilité)');
            } else if (c.cash < cost * 3 && l?.access === 'partner' && l.slotPrice > 0 && !w.slots.some(x => x.seller === c.id && liveSlot(x)) && !w.slotNegotiations?.some(n => n.seller === c.id && ['accepted', 'confirmed'].includes(n.status))) {
                w.slots.push({
                    id: 'slot-' + w.slots.length,
                    game: c.game,
                    league: c.league,
                    country: c.country,
                    seller: c.id,
                    ask: Math.round(l.slotPrice * .85),
                    end: s.day + 7,
                    status: 'open',
                    bids: [],
                    note: 'Difficultés financières'
                });
                announceSlot(s, w.slots.at(-1)!);
            }
        }
        for (const d of s.divisions) {
            const payroll = loanShare(s, d.id) + s.players.filter(p => belongs(s, p, d)).reduce((n, p) => n + p.salary, 0) + s.staff.filter(p => p.divisionId === d.id).reduce((n, p) => n + p.salary, 0);
            const cost = Math.round(payroll * countryProfile(d.country).employer);
            if (cost) {
                s.cash -= cost;
                s.ledger.unshift({ day: s.day, label: 'Charges employeur ' + d.name, amount: -cost });
                s.management!.budgets[d.id].operating += cost;
            }
        }
        const taxable = s.ledger.filter(x => x.day > s.day - 30 && x.day <= s.day).reduce((n, x) => n + x.amount, 0);
        const tax = Math.round(Math.max(0, taxable) * countryProfile(s.country).corporate);
        if (tax) {
            s.cash -= tax;
            s.ledger.unshift({ day: s.day, label: 'Provision fiscale simulée', amount: -tax });
        }
    }
    if (s.day % 14 === 0) {
        const c = w.clubs.filter(c => c.active && findLeague(c.league, c.game, c.country)?.slotPrice && !w.slots.some(x => x.seller === c.id && liveSlot(x)) && !w.slotNegotiations?.some(n => n.seller === c.id && ['accepted', 'confirmed'].includes(n.status))).sort((a, b) => a.cash - b.cash)[0];
        if (c) {
            const l = findLeague(c.league, c.game, c.country)!;
            w.slots.push({
                id: 'slot-' + w.slots.length,
                game: c.game,
                league: c.league,
                country: c.country,
                seller: c.id,
                ask: Math.round(l.slotPrice * .9),
                end: s.day + 7,
                status: 'open',
                bids: [],
                note: 'Recherche d’investisseurs / cession stratégique'
            });
            announceSlot(s, w.slots.at(-1)!);
        }
    }
    tickPrivateSlots(s);
    slotTick(s, r);
    tickPrivateSlots(s);
    for (const x of s.management!.scrims.filter(x => x.status === 'complete' && !w.reports[x.id])) {
        const d = s.divisions.find(d => d.id === x.teamId);
        if (!d) continue;
        const g = disciplines.find(g => g.id === d.game)!, roster = x.playerIds ? x.playerIds.map(id => s.players.find(p => p.id === id)).filter((p): p is Player => !!p) : scrimLineup(s, d, g.size), style = w.tactics[d.id]?.style ?? 'équilibré';
        const names = g.id === '6' ? ['Mirage', 'Inferno', 'Nuke', 'Ancient', 'Dust II'] : g.id === '7' ? ['Ascent', 'Bind', 'Haven', 'Lotus', 'Split'] : g.family === 'MOBA' ? ['Partie', 'Partie', 'Partie', 'Partie', 'Partie'] : g.family === 'RACE' ? ['Course', 'Course', 'Course', 'Course', 'Course'] : ['Manche', 'Manche', 'Manche', 'Manche', 'Manche'];
        const results = [...Array(x.ours).fill(true), ...Array(x.theirs).fill(false)];
        for (let i = results.length - 1; i > 0; i--) {
            const j = Math.floor(r() * (i + 1));
            [results[i], results[j]] = [results[j], results[i]];
        }
        const maps = results.map((win, i) => ({
            name: names[i % names.length] + ' ' + (i + 1),
            score: g.family === 'FPS' && (g.id === '6' || g.id === '7') ? (win ? '13–' + Math.floor(4 + r() * 8) : Math.floor(4 + r() * 8) + '–13') : win ? 'Victoire' : 'Défaite'
        }));
        const players = roster.map(p => {
            const rt = p.rating / 100;
            const n = (base: number, variance: number) => Math.round(base * rt + (r() - .5) * variance);
            const stats: Record<string, number> = {};
            if (g.family === 'MOBA') {
                Object.assign(stats, { Kills: Math.max(0, n(8, 5)), Deaths: Math.max(1, n(5, 4)), Assists: Math.max(0, n(12, 6)), CS: Math.max(0, n(260, 50)) });
            } else if (g.family === 'FPS') {
                Object.assign(stats, { Kills: Math.max(0, n(24, 12)), Deaths: Math.max(1, n(20, 10)), ADR: Math.max(0, n(120, 25)) });
            } else if (g.id === '21') {
                Object.assign(stats, { Buts: Math.max(0, n(5, 4)), Passes: Math.max(0, n(4, 4)), Arrêts: Math.max(0, n(6, 5)) });
            } else if (g.family === 'BR') {
                Object.assign(stats, {
                    Éliminations: Math.max(0, n(10, 6)),
                    Dégâts: Math.max(0, n(2200, 800)),
                    Placement: Math.max(1, Math.round(20 * (1 - rt) + r() * 5))
                });
            } else if (g.family === 'RACE') {
                Object.assign(stats, { Placement: Math.max(1, Math.round(15 * (1 - rt) + r() * 4)), Incidents: Math.max(0, n(3, 5)) });
            } else Object.assign(stats, { Exécution: clamp(p.rating + (r() - .5) * 20), Régularité: clamp(p.morale + (r() - .5) * 20) });
            return { id: p.id, name: p.name, stats };
        });
        w.reports[x.id] = { style, opponent: x.opponent, maps, players };
    }
}

export function markRelocation(s: State, d: Division) {
    for (const p of s.players.filter(p => belongs(s, p, d) && needsPermit(p, d.country))) {
        if (!s.world!.permits.some(x => x.playerId === p.id && x.country === d.country)) s.world!.permits.push({ playerId: p.id, country: d.country, status: 'required', ready: 0, until: 0, cost: 0 });
    }
}
export function tacticalBonus(s: State, d: Division) {
    const style = s.world?.tactics[d.id]?.style;
    const analyst = staffSkill(s, 'Analyste', d.id) / 35;
    if (!style || style === 'équilibré') return analyst;
    const coach = s.world?.coaches.find(c => c.club === 'SELF' && c.teamId === d.id);
    return analyst + (coach?.style === style ? 3 : 0) + (coach ? (coach.tactics - 60) / 15 : 0) + (style === 'collectif' ? (s.recruitment?.cohesion[d.id] ?? 0) * .15 : style === 'mécanique' ? (d.training - 50) * .05 : style === 'agressif' ? 1 : 0);
}

export function ensureScrimClub(s: State, d: Division, id: string) {
    const pos = id.lastIndexOf(':');
    const l = findLeague(id.slice(0, pos), d.game, d.country) ?? leagues.find(x => x.id === id.slice(0, pos) && x.game === d.game);
    if (l) seedLeague(s, l, l.countries.includes(d.country) ? d.country : l.countries[0] ?? d.country, Math.max(leagueSize(l.id), Number(id.slice(pos + 1)) + 1 || 0));
}
export function liveOpponent(s: State, id: string) {
    const c = s.world?.clubs.find(c => c.id === id);
    return c ? { active: c.active, strength: clubStrength(s, c), league: c.league, name: c.name } : null;
}

function freeFictionalName(l: ReturnType<typeof leagueOf>, slot: number, taken: (name: string) => boolean): string {
    let candidate = fictionalClubName(l, slot, leagues);
    for (let i = 1; taken(candidate); i++) candidate = fictionalClubName(l, slot + 64 * i, leagues);
    return candidate;
}

/** Repair old generated names without changing any club or player identifiers. */
export function repairLegacyClubNames(s: State) {
    const w = s.world!;
    const occupied = new Set(w.clubs.filter(c => c.nameKind === 'custom' || !isLegacyClubName(c.name)).map(c => c.game + ':' + clubNameKey(c.name)));
    for (const d of s.divisions) occupied.add(d.game + ':' + clubNameKey(d.name === 'Équipe principale' ? s.name : d.name));
    for (const c of w.clubs) {
        if (c.nameKind === 'custom' || !isLegacyClubName(c.name)) continue;
        const l = findLeague(c.league, c.game, c.country);
        const slot = Number(c.id.slice(c.id.lastIndexOf(':') + 1));
        if (!l || !Number.isSafeInteger(slot) || slot < 0 || !c.id.startsWith(l.id + ':')) continue;
        const preferred = catalogueOpponent(l, slot, leagues);
        const name = !occupied.has(c.game + ':' + clubNameKey(preferred)) ? preferred
            : documentedNames(l).find(n => !occupied.has(c.game + ':' + clubNameKey(n))) ?? freeFictionalName(l, slot, n => occupied.has(c.game + ':' + clubNameKey(n)));
        c.name = name;
        c.nameKind = documentedNames(l).includes(name) ? 'documented' : 'fictional';
        c.rosterKind = 'simulated';
        occupied.add(c.game + ':' + clubNameKey(name));
    }
    const byId = new Map(w.clubs.map(c => [c.id, c.name]));
    for (const d of s.divisions) d.opponents.forEach((o, i) => {
        const id = d.opponentIds?.[i] ?? d.league + ':' + i;
        if (byId.has(id)) o.name = byId.get(id)!;
        else if (isLegacyClubName(o.name)) o.name = catalogueOpponent(leagueOf(d), i, leagues);
    });
    for (const event of s.season?.customCompetitions ?? []) if (event.status === 'scheduled' || event.status === 'active') {
        for (const team of event.teams) team.name = byId.get(team.id) ?? team.name;
    }
    for (const q of s.management?.scrims ?? []) if (['pending', 'accepted'].includes(q.status)) q.opponent = byId.get(q.opponentId) ?? q.opponent;
    for (const m of s.season?.matches ?? []) if (m.status === 'scheduled') {
        m.homeName = byId.get(m.home) ?? m.homeName;
        m.awayName = byId.get(m.away) ?? m.awayName;
    }
}

/** Make development circuits discoverable in the world directory, once per career. */
export function ensureAcademyCatalogue(s: State) {
    const w = s.world!;
    if ((w.academyCatalogue ?? 0) >= 1 || !s.divisions.some(d => d.game === '0')) return;
    for (const id of ['lckcl', 'nacl', 'cd', 'lfl', 'lfl-2', 'cblol', 'lcp']) {
        const l = leagues.find(x => x.id === id)!;
        const owned = s.divisions.some(d => d.league === id && d.game === '0');
        seedLeague(s, l, l.countries[0], leagueSize(id) - Number(owned));
    }
    w.academyCatalogue = 1;
}
