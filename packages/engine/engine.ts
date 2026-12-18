import { deadlines } from './deadlines';
import { fanAction, setupFanExperience, tickFanExperience, type PlayerAudience } from './fan-experience';
import { creditRecruitmentGrant } from './commercial-growth';
import { merchandiseQuote, tickMerchandise } from './merchandising';
import { repairLegacyClubNames, ensureAcademyCatalogue } from './world';
import { generationAction, tickGeneration, generation, calendarProfile, prepareOfficial, type Generation } from './next-generation';
import { experienceAction, tickExperience, validateSchedule, type Experience, type Schedule } from './club-experience';
import { validateProject, projectCost, type ProjectTerms } from './project-terms';
import { customAction, tickCustomCompetitions } from './custom-competitions';
import { advancedAction, tickClauses, recordRelations, type Advanced } from './advanced';
import { clubLifeAction, tickClubLife, type ClubLife } from './club-life';
import { type LockerRoom, setupLocker, lockerAction, tickLocker } from './locker-room';
import { setupIdentities } from './identities';
import {
    type TransferMarket,
    transferMarket,
    transferAction,
    tickTransferMarket,
    closeTransferMarket,
    pendingSale
} from './transfer-market';
import {
    type Community,
    setupCommunity,
    communityAction,
    tickCommunity,
    attachMedia,
    settleStream,
    settleTeamStreams
} from './community';
import { setupWealth, initialSalary, tickPay, holding } from './director-wealth';
import { subregionFor } from './geography';
import { loanAction, tickLoans, closeLoans, isLoaned } from './loans';
import { sportAction, tickSport } from './sport';
import { gain as gainAudience } from './marketing';
import { setupTreasury, treasuryAction, tickTreasury, setJerseyPlacements, type Treasury } from './treasury';
import { setupFunding, fundingAction, tickFunding, type Funding } from './funding';
import { enforceInvestment } from './finance';
import { type StaffMember, setupStaff, staffAction, tickStaff, staffSkill } from './staff';
import { setupDirector, directorAction, tickDirector, initialTerms, type Director } from './director';
import { cleanOpponentName } from './ecosystem';
import {
    statuses,
    regionalStartingCash,
    setupOptions,
    optionsAction,
    tickOptions,
    reservedPlayer,
    cancelTeamOptions
} from './career-options';
import { realClubs, realDataEdition, type RealTeam } from './real-data';
import { enrich } from './talent';
import {
    type Season,
    setupSeason,
    seasonAction,
    ownRound,
    tickSeason,
    capture,
    qualifyEvent,
    roundInterval,
    tickPlayoffs,
    playoffRank
} from './season';
import {
    World,
    setupWorld,
    syncWorld,
    worldAction,
    tickWorld,
    finishSigning,
    transferApproval,
    competingOffer,
    markRelocation,
    tacticalBonus
} from './world';
import {
    Management,
    setupManagement,
    newTeamId,
    leagueConflict,
    canAcquire,
    accessCost,
    managementAction,
    tickManagement,
    budgetCharge,
    salaryCheck,
    teamPayroll,
    coachPlan,
    coachOpinion
} from './management';
import { Recruitment, setupRecruitment, recruitmentAction, tickRecruitment } from './recruitment';
import {
    setupTalent,
    tickTalent,
    starterTalent,
    expandLadder,
    serverFor,
    teamFor,
    belongs,
    ScoutReport,
    LadderProfile,
    talentProfile
} from './talent';
import {
    countries,
    country,
    region,
    leagues,
    options,
    entry,
    leagueOf,
    configure,
    isLocal,
    lineup,
    age,
    splitWindow,
    interest,
    Standing,
    findLeague,
    transferWindow
} from './ecosystem';
export const disciplines = [
    ['League of Legends', 'MOBA', 5],
    ['Dota 2', 'MOBA', 5],
    ['SMITE', 'MOBA', 5],
    ['Mobile Legends', 'MOBA', 5],
    ['Honor of Kings', 'MOBA', 5],
    ['Pokémon Unite', 'MOBA', 5],
    ['Counter-Strike 2', 'FPS', 5],
    ['Valorant', 'FPS', 5],
    ['Rainbow Six Siege', 'FPS', 5],
    ['Call of Duty', 'FPS', 4],
    ['Overwatch', 'FPS', 5],
    ['Halo', 'FPS', 4],
    ['CrossFire', 'FPS', 5],
    ['Team Fortress 2', 'FPS', 6],
    ['Marvel Rivals', 'FPS', 6],
    ['Fortnite', 'BR', 2],
    ['Apex Legends', 'BR', 3],
    ['PUBG', 'BR', 4],
    ['PUBG Mobile', 'BR', 4],
    ['Free Fire', 'BR', 4],
    ['Warzone', 'BR', 3],
    ['Rocket League', 'SPORT', 3],
    ['EA Sports FC', 'SPORT', 1],
    ['eFootball', 'SPORT', 1],
    ['NBA 2K', 'SPORT', 5],
    ['NHL', 'SPORT', 6],
    ['Madden NFL', 'SPORT', 1],
    ['Trackmania', 'RACE', 1],
    ['Gran Turismo', 'RACE', 1],
    ['iRacing', 'RACE', 1],
    ['F1', 'RACE', 1],
    ['Assetto Corsa Competizione', 'RACE', 1],
    ['Rennsport', 'RACE', 1],
    ['Street Fighter', 'FIGHT', 1],
    ['Tekken', 'FIGHT', 1],
    ['Super Smash Bros.', 'FIGHT', 1],
    ['Mortal Kombat', 'FIGHT', 1],
    ['Guilty Gear', 'FIGHT', 1],
    ['Dragon Ball FighterZ', 'FIGHT', 1],
    ['StarCraft II', 'STRATEGY', 1],
    ['Age of Empires IV', 'STRATEGY', 1],
    ['Warcraft III', 'STRATEGY', 1],
    ['Hearthstone', 'STRATEGY', 1],
    ['Teamfight Tactics', 'STRATEGY', 1],
    ['Magic: The Gathering', 'STRATEGY', 1],
    ['Clash Royale', 'STRATEGY', 1],
    ['Brawl Stars', 'MOBA', 3],
    ['World of Warcraft', 'MOBA', 3],
    ['osu!', 'SKILL', 1],
    ['GeoGuessr', 'SKILL', 1],
    ['Chess', 'STRATEGY', 1],
    ['Wild Rift', 'MOBA', 5],
    ['Arena of Valor', 'MOBA', 5],
    ['Deadlock', 'MOBA', 6],
    ['Heroes of the Storm', 'MOBA', 5],
    ['Splatoon 3', 'FPS', 4],
    ['Paladins', 'FPS', 5],
    ['Quake Champions', 'FPS', 1],
    ['Age of Empires II', 'STRATEGY', 1],
    ['Age of Mythology', 'STRATEGY', 1],
    ['Stormgate', 'STRATEGY', 1],
    ['Legends of Runeterra', 'STRATEGY', 1],
    ['Pokémon VGC', 'STRATEGY', 1],
    ['Yu-Gi-Oh! Master Duel', 'STRATEGY', 1],
    ['The King of Fighters XV', 'FIGHT', 1],
    ['Brawlhalla', 'FIGHT', 1],
    ['Granblue Fantasy Versus Rising', 'FIGHT', 1],
    ['Virtua Fighter', 'FIGHT', 1],
    ['Super Smash Bros. Melee', 'FIGHT', 1],
    ['Clash of Clans', 'STRATEGY', 5],
    ['Delta Force', 'FPS', 4]
].map(([name, family, size], id) => ({ id: String(id), name: String(name), family: String(family), size: Number(size) }));
// Stable IDs are retained for existing saves. Only these disciplines are open to new investments.
export const enabledGameIds = new Set([
    '0',
    '1',
    '3',
    '4',
    '51',
    '52',
    '6',
    '7',
    '8',
    '9',
    '10',
    '12',
    '15',
    '16',
    '17',
    '18',
    '19',
    '20',
    '21',
    '22',
    '27',
    '29',
    '30',
    '33',
    '34',
    '35',
    '39',
    '43',
    '25',
    '58',
    '45',
    '46'
]);
export const enabledDisciplines = disciplines.filter(g => enabledGameIds.has(g.id));
export function isEnabledGame(id: unknown) {
    return typeof id === 'string' && enabledGameIds.has(id);
}
export function requireEnabledGame(id: unknown) {
    if (!isEnabledGame(id)) throw Error('Discipline retirée du catalogue actif');
}
export function gameAvailable(s: State, id: string) {
    return isEnabledGame(id) || s.divisions.some(d => d.game === id);
}
export const clubs = ['NOVA Esports', 'TITANS Gaming', 'ORBIT Club'];
export const rooms = [
    { name: 'Salle entraînement', cost: 12000 },
    { name: 'Chambres', cost: 9000 },
    { name: 'Studio streaming', cost: 15000 },
    { name: 'Salle analyse', cost: 8000 },
    { name: 'Cuisine', cost: 5000 },
    { name: 'Salle de sport', cost: 7000 }
];
export type Player = {
    publicAudience?: PlayerAudience;
    schedule?: Schedule;
    projectTerms?: ProjectTerms;
    projectTermsUntil?: number;
    projectTrainingDays?: number;
    rookie?: boolean;
    academySquad?: boolean;
    reserveSquad?: boolean;
    transferListed?: boolean;
    biography?: import('./biography').Biography;
    identityKind?: 'real' | 'fictional';
    identityKey?: string;
    fictionalFullName?: string;
    fullName?: string;
    divisionId?: string;
    role?: string;
    birthday?: number;
    personality?: string;
    ladder?: LadderProfile;
    id: string;
    name: string;
    game: string;
    rating: number;
    potential: number;
    club: string;
    salary: number;
    buyout: number;
    until: number;
    morale: number;
    bonus: number;
    signing: number;
    nationality: string;
    residence: string;
    residenceSince: number;
    history: Record<string, number>;
    legalRegions: string[];
    currentLeague: string;
    age: number;
    loyalty: number;
    promise: string;
    promiseUntil: number
};
export type Division = {
    seasonalCalendar?: boolean;
    interactiveOfficial?: boolean;
    lobbyPoints?: number;
    customRules?: {
        league: string;
        name: string;
        age: number;
        minLocal: number
    };
    id: string;
    name: string;
    game: string;
    wins: number;
    losses: number;
    training: number;
    country: string;
    league: string;
    opponentIds?: string[];
    splitStart: number;
    splitWins: number;
    splitLosses: number;
    points: number;
    played: number;
    opponents: Standing[];
    guest: boolean;
    qualified: string;
    lastRank: number
};
export type State = {
    generation?: Generation;
    experience?: Experience;
    ladderSerial?: number;
    advanced?: Advanced;
    clubLife?: ClubLife;
    locker?: LockerRoom;
    transferMarket?: TransferMarket;
    community?: Community;
    treasury?: Treasury;
    funding?: Funding;
    director?: Director;
    careerOptions?: import('./career-options').CareerOptions;
    season?: Season;
    world?: World;
    management?: Management;
    recruitment?: Recruitment;
    talentVersion?: number;
    scouting: ScoutReport[];
    shortlist: string[];
    name: string;
    country: string;
    residencyMode: string;
    day: number;
    cash: number;
    fans: number;
    seed: number;
    divisions: Division[];
    players: Player[];
    news: string[];
    ledger: {
        day: number;
        label: string;
        amount: number
    }[];
    jersey: {
        primary: string;
        secondary: string;
        pattern: string;
        sponsor: string
    };
    products: {
        id: string;
        name: string;
        stock: number;
        price: number;
        sold: number;
        unitCost?: number;
        supplier?: string;
        supplierId?: string;
        productId?: string;
        scope?: string;
        edition?: string;
        playerId?: string;
        playerName?: string;
        freeUnits?: number;
        royalty?: number;
        royaltiesPaid?: number;
        recommendedPrice?: number;
        productionCost?: number
    }[];
    rooms: number[];
    staff: StaffMember[];
    delegation: Record<string, string>;
    sponsor: boolean
};
export function random(s: State) {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
}
function integer(x: unknown, min: number, max: number) {
    if (typeof x !== 'number' || !Number.isSafeInteger(x) || x < min || x > max) throw Error('Montant ou valeur invalide');
    return x;
}
function str(x: unknown, max = 80) {
    if (typeof x !== 'string' || !x.trim() || x.length > max) throw Error('Texte invalide');
    return x.trim();
}
function game(id: unknown) {
    const g = disciplines.find(g => g.id === id);
    if (!g) throw Error('Discipline inconnue');
    return g;
}
function log(s: State, label: string, amount = 0) {
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label, amount });
}
function pay(s: State, label: string, amount: number) {
    if (s.cash < amount) throw Error('Trésorerie insuffisante');
    log(s, label, -amount);
}
function news(s: State, t: string) {
    s.news.unshift(t);
    s.news = s.news.slice(0, 100);
}
function division(g: string, cc: string, day: number, id = 'team-1', name = 'Équipe principale'): Division {
    const d = { id, name, game: g, wins: 0, losses: 0, training: 50, country: cc } as Division;
    configure(d, entry(g, cc), day);
    return d;
}
function countryCode(x: unknown) {
    if (typeof x !== 'string' || !country(x)) throw Error('Pays inconnu');
    return x;
}
export function migrate(old: State): State {
    const s = structuredClone(old);
    const legacy = !s.country;
    s.country ??= 'FR';
    s.residencyMode ??= 'strict';
    for (const [i, d] of s.divisions.entries()) {
        d.id ??= 'team-' + (i + 1);
        d.name ??= 'Équipe principale';
        d.country ??= s.country;
        if (!d.league) configure(d, entry(d.game, d.country), s.day);
    }
    for (const p of s.players) {
        if (!p.nationality) {
            const cc = p.club === 'SELF' ? s.divisions.find(d => d.game === p.game)?.country ?? s.country : countries[Number(p.id.split('-')[1] || 0) % countries.length].id;
            Object.assign(p, {
                nationality: cc,
                residence: region(p.game, cc),
                residenceSince: 1,
                history: {},
                legalRegions: [region(p.game, cc)],
                currentLeague: p.club === 'SELF' ? s.divisions.find(d => d.game === p.game)?.league ?? '' : p.club ? entry(p.game, cc).id : '',
                age: 18 + Number(p.id.split('-')[1] || 0) % 9,
                loyalty: 50,
                promise: 'none',
                promiseUntil: 0
            });
        }
    }
    if (legacy) {
        const pool = createCareer({
            name: s.name,
            game: enabledGameIds.has(s.divisions[0]?.game) ? s.divisions[0].game : enabledDisciplines[0].id,
            country: s.country,
            cash: 100000,
            seed: s.seed
        });
        const ids = new Set(s.players.map(p => p.id));
        for (const p of pool.players) if (!ids.has(p.id)) {
            p.until = p.club ? s.day + 365 : 0;
            p.residenceSince = s.day;
            s.players.push(p);
        }
    }
    for (const p of s.players) {
        if (p.club === 'SELF' && !p.divisionId) p.divisionId = teamFor(s, p)?.id;
    }
    if (disciplines.some(d => gameAvailable(s, d.id) && !s.players.some(p => p.game === d.id))) {
        fillInitial(s, s.country);
        s.talentVersion = undefined;
    }
    setupTalent(s);
    starterTalent(s);
    setupRecruitment(s);
    setupManagement(s);
    setupWorld(s);
    setupSeason(s);
    setupOptions(s);
    setupDirector(s);
    setupStaff(s);
    setupFunding(s);
    setupTreasury(s);
    setupFanExperience(s);
    setupWealth(s);
    holding(s);
    setupCommunity(s);
    transferMarket(s);
    setupIdentities(s);
    setupLocker(s);
    for (const d of s.divisions) for (const o of d.opponents) o.name = cleanOpponentName(o.name);
    for (const c of s.world!.clubs) if (c.nameKind !== 'custom') c.name = cleanOpponentName(c.name);
    for (const q of s.management!.scrims) q.opponent = cleanOpponentName(q.opponent);
    for (const q of Object.values(s.world!.reports)) q.opponent = cleanOpponentName(q.opponent);
    for (const m of s.season!.matches) {
        m.homeName = cleanOpponentName(m.homeName);
        m.awayName = cleanOpponentName(m.awayName);
    }
    repairLegacyClubNames(s);
    ensureAcademyCatalogue(s);
    return s;
}
function fillInitial(s: State, cc: string) {
    for (const d of disciplines) {
        if (!gameAvailable(s, d.id) || s.players.some(p => p.game === d.id)) continue;
        const count = Math.max(36, d.size * 8);
        for (let i = 0; i < count; i++) {
            const local = i < d.size * 2;
            const nat = local ? cc : (d.id === '0' && i === 14 ? 'KR' : countries[Math.floor(random(s) * countries.length)].id);
            const ls = options(d.id, nat);
            const elite = !local && i % 7 === 0;
            const top = ls.find(l => l.tier === 1 && l.access !== 'guest');
            const rating = elite ? 88 + Math.floor(random(s) * 11) : local ? 42 + Math.floor(random(s) * 17) : 48 + Math.floor(random(s) * 34);
            const owner = i < d.size || i % 5 === 0 ? '' : i % 2 ? 'ORBIT Club' : 'TITANS Gaming';
            const currentLeague = owner ? (elite && top ? top.id : entry(d.id, nat).id) : '';
            const salary = Math.max(500, Math.round((elite ? rating * 160 : 500 + rating * 35) * country(nat)!.cost));
            s.players.push({
                id: `${d.id}-${i}`,
                name: `${['Raven', 'Nexus', 'Echo', 'Astra', 'Kairo', 'Vortex', 'Milo', 'Zero', 'Atlas', 'Ghost', 'Nova', 'Zen'][i % 12]}-${d.id}-${i}`,
                game: d.id,
                rating,
                potential: Math.min(99, rating + 10 + Math.floor(random(s) * 12)),
                club: owner,
                salary,
                buyout: owner ? rating * (elite ? 9000 : 900) : 0,
                until: owner ? 365 + Math.floor(random(s) * 365) : 0,
                morale: 75,
                bonus: 0,
                signing: 0,
                nationality: nat,
                residence: region(d.id, nat),
                residenceSince: 1,
                history: {},
                legalRegions: [region(d.id, nat)],
                currentLeague,
                age: 18 + Math.floor(random(s) * 10),
                loyalty: elite ? 65 + Math.floor(random(s) * 30) : 25 + Math.floor(random(s) * 50),
                promise: 'none',
                promiseUntil: 0
            });
        }
    }
}
export function createCareer(a: any): State {
    const real = a.mode === 'real' ? realClubs.find(c => c.name === a.club) : undefined;
    if (a.mode === 'real' && !real) throw Error('Organisation réelle inconnue');
    if (real && a.realRegion && subregionFor(real.country)?.region !== a.realRegion) throw Error('Organisation hors région sélectionnée');
    const existing = a.mode === 'existing';
    const status = statuses.find(x => x.id === a.status);
    if (a.status !== undefined && !status && !existing && !real) throw Error('Statut inconnu');
    const name = real ? real.name : existing ? str(a.club) : str(a.name);
    if (existing && !clubs.includes(name)) throw Error('Structure inconnue');
    requireEnabledGame(real?.teams[0].game ?? a.game);
    const g = game(real?.teams[0].game ?? a.game), cc = countryCode(real?.country ?? a.country ?? 'FR');
    const s: State = {
        scouting: [],
        shortlist: [],
        name,
        country: cc,
        residencyMode: a.residencyMode === 'two-years' ? 'two-years' : 'strict',
        day: 1,
        cash: real ? real.cash : existing ? 350000 : status ? regionalStartingCash(status.cash, cc) : integer(a.cash, 5000, 100000000),
        fans: real ? real.fans : existing ? 12000 : status?.fans ?? 100,
        seed: integer(a.seed ?? 12345, 0, 4294967295),
        divisions: [division(g.id, cc, 1)],
        players: [],
        news: ['Bienvenue dans votre nouvelle carrière.'],
        ledger: [],
        jersey: { primary: '#161d35', secondary: '#7867ff', pattern: 'diagonal', sponsor: '' },
        products: [],
        rooms: rooms.map(() => 0),
        staff: [],
        delegation: { recruitment: 'manual', training: 'manual', commerce: 'manual' },
        sponsor: false
    };
    const active = s.divisions[0];
    if (existing && a.league) {
        const l = options(g.id, cc).find(l => l.id === a.league);
        if (!l) throw Error('Ligue incompatible');
        configure(active, l, 1);
        s.cash = l.tier === 1 ? 1500000 : 350000;
        s.fans = l.tier === 1 ? 100000 : 12000;
    }
    fillInitial(s, cc);
    if (real) {
        s.divisions = real.teams.map((t, i) => {
            const d = division(t.game, t.country, 1, 'team-' + (i + 1), t.name), l = findLeague(t.league, t.game, t.country);
            if (!l) throw Error('Ligue du pack inconnue');
            configure(d, l, 1);
            return d;
        });
        s.rooms[0] = 1;
        s.sponsor = true;
    }
    if (existing) {
        s.players.filter(p => p.game === g.id && !p.club).slice(0, g.size).forEach((p, i) => {
            p.role = talentProfile(g.id).roles[i % talentProfile(g.id).roles.length];
            p.club = 'SELF';
            p.divisionId = active.id;
            p.until = 365;
            p.buyout = p.rating * 1500;
            p.currentLeague = active.league;
            p.rating = Math.max(p.rating, leagueOf(active).strength - 5);
            p.potential = Math.max(p.potential, p.rating);
        });
        s.staff.push({ role: 'Coach', salary: 2200 });
        s.rooms[0] = 1;
    }
    setupTalent(s);
    starterTalent(s);
    setupRecruitment(s);
    setupManagement(s);
    setupWorld(s);
    setupOptions(s);
    s.careerOptions!.status = real ? 'real' : existing ? 'existing' : status?.id ?? 'legacy';
    if (real) {
        s.careerOptions!.snapshot = realDataEdition;
        seedRealCareer(s, real.name);
    }
    setupSeason(s);
    setupDirector(s, real || existing ? 'director' : a.role === 'owner' || a.role === 'director' ? a.role : undefined);
    setupFunding(s);
    setupTreasury(s);
    setupFanExperience(s);
    initialSalary(s, a.directorSalary);
    initialTerms(s, a.directorTerms);
    holding(s);
    setupCommunity(s);
    transferMarket(s);
    setupIdentities(s);
    setupLocker(s);
    if (!real && !existing && status?.id === 'fragile') {
        expandLadder(s, g.id, 200);
        expandLadder(s, g.id, 100, serverFor(g.id, cc));
    }
    if (a.preseason === true) {
        s.careerOptions!.preseasonStart = '2026-09-30';
        s.careerOptions!.firstSplitDay = 63;
        for (const d of s.divisions) {
            d.splitStart = 63;
            d.seasonalCalendar = true;
        }
        s.news.unshift('Présaison : premier split le 1 décembre 2026 (calendrier simulé).');
    }
    return s;
}
function seedRealCareer(s: State, chosen: string) {
    const selected = realClubs.find(c => c.name === chosen)!;
    const add = (t: RealTeam, club: string, teamId: string) => {
        const l = findLeague(t.league, t.game, t.country)!;
        const used = new Set(s.players.filter(p => p.game === t.game).map(p => p.name.toLowerCase()));
        const roles = talentProfile(t.game).roles;
        for (const [i, name] of t.players.entries()) {
            const nat = t.nationalities[i], r = t.residents?.includes(name) ? l.region : region(t.game, nat);
            const rating = Math.min(96, l.strength + 4 + (i % 3));
            const p: Player = {
                id: 'real-' + t.game + '-' + name.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + club + '-' + teamId,
                name,
                game: t.game,
                rating,
                potential: Math.min(99, rating + 6),
                club,
                divisionId: teamId,
                salary: Math.max(500, Math.round(rating * (l.tier === 1 ? 90 : 35))),
                buyout: rating * 1500,
                until: 365,
                morale: 75,
                bonus: 0,
                signing: 0,
                nationality: nat,
                residence: r,
                residenceSince: 1,
                history: {},
                legalRegions: [r],
                currentLeague: t.league,
                age: Math.max(l.age, 22),
                loyalty: 65,
                promise: 'none',
                promiseUntil: 0,
                role: roles[i % roles.length]
            };
            enrich(p, used);
            s.players.push(p);
        }
    };
    for (const [i, t] of selected.teams.entries()) {
        const d = s.divisions[i];
        add(t, 'SELF', d.id);
        if (t.coach) {
            s.recruitment!.coaches[d.id] = { name: t.coach, skill: 78 };
            s.staff.push({ role: 'Coach', salary: 3500, divisionId: d.id });
        }
    }

    syncWorld(s);
    s.news.unshift('Base historique saison 2026 : effectifs documentés partiels ; attributs, contrats et finances simulés.');
}
function targetTeam(s: State, a: any, gameId?: string) {
    const d = a.divisionId ? s.divisions.find(d => d.id === a.divisionId) : s.divisions.find(d => d.game === (gameId ?? a.game));
    if (!d || (gameId && d.game !== gameId)) throw Error('Équipe de destination invalide');
    return d;
}
export function recruitmentReport(s: State, p: Player, offer: any) {
    const d = targetTeam(s, offer, p.game);
    if (!d) throw Error('Division inconnue');
    return interest(s, p, d, {
        salary: Number(offer.salary) || 0,
        signing: Number(offer.signing) || 0,
        promise: offer.promise ?? 'none',
        project: validateProject(offer.project),
        schedule: validateSchedule(offer.schedule, d)
    });
}
export function apply(old: State, a: any): State {
    const s = applyInternal(old, a);
    for (const p of s.players) {
        if (p.club && p.rookie) p.rookie = false;
        if (p.club !== 'SELF' || (p.projectTermsUntil ?? 0) <= s.day) {
            delete p.projectTerms;
            delete p.projectTermsUntil;
        }
        if (p.club !== 'SELF') {
            delete p.schedule;
            delete p.academySquad;
            delete p.reserveSquad;
            delete p.transferListed;
        }
    }
    recordRelations(s);
    enforceInvestment(old, s, a.type);
    setupLocker(s);
    capture(s);
    return s;
}
function applyInternal(old: State, a: any): State {
    const s = migrate(old);
    if (directorAction(s, a)) return s;
    if (generationAction(s, a)) return s;
    if (experienceAction(s, a)) return s;
    if (a.type === 'ladder-expand') {
        if (s.director?.status === 'unemployed') throw Error('Aucun club actif');
        if (a.server !== undefined && typeof a.server !== 'string') throw Error('Serveur invalide');
        expandLadder(s, a.game, integer(a.count, 1, 250), a.server ?? '');
        return s;
    }
    if (customAction(s, a)) return s;
    if (advancedAction(s, a)) return s;
    if (lockerAction(s, a)) return s;
    if (clubLifeAction(s, a)) return s;
    if (transferAction(s, a)) return s;
    if (communityAction(s, a)) return s;
    if (fanAction(s, a)) return s;
    if (loanAction(s, a)) return s;
    if (isLoaned(s, a.id) && ['sign', 'renew', 'sell', 'release', 'assign', 'future-offer', 'world-bid'].includes(a.type)) throw Error('Joueur sous contrat de prêt');
    if (fundingAction(s, a)) return s;
    if (treasuryAction(s, a)) return s;
    if (staffAction(s, a)) return s;
    if (a.type === 'slot-prospect') requireEnabledGame(a.game);
    if (optionsAction(s, a)) return s;
    if (['sell', 'release', 'assign'].includes(a.type) && pendingSale(s, a.id)) throw Error('Enchère de joueur en cours');
    if (['sign', 'renew', 'sell', 'release', 'assign'].includes(a.type) && reservedPlayer(s, a.id)) throw Error('Un accord futur signé existe pour ce joueur');
    if (['roster-level', 'roster-list'].includes(a.type)) {
        const p = s.players.find(p => p.id === a.id && p.club === 'SELF');
        if (!p || s.director?.status === 'unemployed' || p.until <= s.day || reservedPlayer(s, p.id) || pendingSale(s, p.id) || isLoaned(s, p.id)) throw Error('Joueur indisponible');
        const d = teamFor(s, p);
        if (!d) throw Error('Division inconnue');
        if (a.type === 'roster-list') {
            p.transferListed = !p.transferListed;
        } else {
            if (p.academySquad && age(s, p) < leagueOf(d).age) throw Error('Âge minimum non atteint');
            p.academySquad = !p.academySquad;
            p.reserveSquad = false;
            const tactics = s.world?.tactics[d.id];
            if (tactics?.lineup.includes(p.id)) tactics.lineup = [];
        }
        return s;
    }
    if (sportAction(s, a)) return s;
    if (seasonAction(s, a)) return s;
    if (worldAction(s, a)) return s;
    if (a.type === 'team-move' && s.transferMarket?.outgoing.some(l => l.teamId === a.teamId && l.status === 'active')) throw Error('Attendez le retour des joueurs prêtés avant de déménager');
    if (a.type === 'team-close' && a.confirm === true) {
        closeTransferMarket(s, a.teamId);
        closeLoans(s, a.teamId);
        settleTeamStreams(s, a.teamId);
    }
    if (managementAction(s, a)) {
        if (a.type === 'team-close' || a.type === 'team-move') cancelTeamOptions(s, a.teamId, 'Accord ou inscription annulé : fermeture ou déménagement.');
        syncWorld(s);
        if (a.type === 'team-move') markRelocation(s, s.divisions.find(d => d.id === a.teamId)!);
        return s;
    }
    const beforeCash = s.cash;
    const originalTeam = a.id ? s.players.find(p => p.id === a.id)?.divisionId : undefined;
    const chargeTeam = () => {
        const id = a.teamId || a.divisionId || (a.id ? s.players.find(p => p.id === a.id)?.divisionId : undefined) || originalTeam || (a.game ? s.divisions.find(d => d.game === a.game)?.id : undefined);
        if (id) budgetCharge(s, id, Math.max(0, beforeCash - s.cash));
    };
    if (a.type === 'offer-confirm') {
        const n = s.recruitment!.negotiations.find(n => n.id === a.offerId && n.status === 'accepted' && n.expires >= s.day);
        if (!n) throw Error('Offre non acceptée ou expirée');
        const next = apply(s, { type: 'sign', id: n.playerId, divisionId: n.teamId, ...n.offer, overrideCoach: a.overrideCoach });
        Object.assign(next.recruitment!.negotiations.find(x => x.id === n.id)!, { status: 'signed', reply: 'Contrat signé.' });
        return next;
    }
    if (a.type === 'hire-team-coach') {
        const d = s.divisions.find(d => d.id === a.teamId);
        if (d) salaryCheck(s, d, Number(a.salary) || 0);
    }
    if (recruitmentAction(s, a, () => random(s))) {
        chargeTeam();
        syncWorld(s);
        return s;
    }
    switch (a.type) {
        case 'expand':
            {
                requireEnabledGame(a.game);
                const g = game(a.game), cc = countryCode(a.country ?? s.country);
                const l = a.league ? options(g.id, cc).find(x => x.id === a.league) : entry(g.id, cc);
                if (!l) throw Error('Ligue incompatible');
                if (leagueConflict(s, l)) throw Error('Conflit de propriété : une seule équipe élite par discipline réglementée et une par ligue');
                if (!canAcquire(l, a.acquisition === true)) throw Error('Accès par qualification uniquement');
                if (l.access === 'partner' && s.fans < 5000) throw Error('Dossier partenaire refusé : visibilité insuffisante');
                pay(s, 'Ouverture ' + g.name + ' — ' + l.name, 10000 + accessCost(l));
                const d = division(g.id, cc, s.day, newTeamId(s), a.name ? str(a.name, 60) : g.name + ' ' + l.name);
                configure(d, l, Math.max(s.day, s.careerOptions?.firstSplitDay ?? 1));
                s.divisions.push(d);
                setupManagement(s);
                break;
            }
        case 'shortlist':
            {
                const p = s.players.find(p => p.id === a.id);
                if (!p) throw Error('Joueur inconnu');
                s.shortlist = s.shortlist.includes(p.id) ? s.shortlist.filter(id => id !== p.id) : [...s.shortlist, p.id];
                break;
            }
        case 'scout':
            {
                const p = s.players.find(p => p.id === a.id);
                if (!p || p.club === 'SELF') throw Error('Joueur indisponible');
                const teamId = a.divisionId ? targetTeam(s, a, p.game).id : '';
                const days = integer(a.days, 3, 14);
                if (![3, 7, 14].includes(days)) throw Error('Durée invalide');
                const scout = s.staff.filter(x => x.role === 'Scout' && (!x.divisionId || x.divisionId === teamId)).sort((a, b) => (b.skill ?? 60) - (a.skill ?? 60)).find(x => s.scouting.filter(r => r.status === 'active' && (r.scoutId === x.id || (!r.scoutId && !x.divisionId))).length < 3);
                if (!scout) throw Error('Recrutez un scout disponible dans Personnel (trois missions par scout)');
                if (s.scouting.some(x => x.playerId === p.id && x.status === 'active')) throw Error('Observation déjà en cours');
                pay(s, 'Observation ' + p.name, days * 75);
                s.scouting.push({
                    playerId: p.id,
                    divisionId: teamId,
                    started: s.day,
                    days,
                    progress: 0,
                    rating: 0,
                    potential: 0,
                    status: 'active',
                    scoutId: scout.id,
                    scoutSkill: scout.skill ?? 60
                });
                break;
            }
        case 'assign':
            {
                const p = s.players.find(p => p.id === a.id && p.club === 'SELF');
                if (!p) throw Error('Joueur indisponible');
                const d = targetTeam(s, a, p.game), l = leagueOf(d);
                if (age(s, p) < l.age) throw Error('Âge minimum non atteint');
                if (p.divisionId !== d.id) salaryCheck(s, d, p.salary);
                if (!splitWindow(s, d) || !splitWindow(s, teamFor(s, p)!)) throw Error('Réaffectation uniquement en intersplit (modèle)');
                p.divisionId = d.id;
                p.currentLeague = d.league;
                news(s, p.name + ' rejoint ' + d.name);
                break;
            }
        case 'sign':
            {
                const p = s.players.find(p => p.id === a.id);
                if (!p || p.club === 'SELF' || !s.divisions.some(d => d.game === p.game)) throw Error('Joueur indisponible');
                const salary = integer(a.salary, 500, 100000), months = integer(a.months, 1, 48), buyout = integer(a.buyout, 0, 10000000), signing = integer(a.signing, 0, 1000000), bonus = integer(a.bonus, 0, 100000);
                const fee = integer(a.fee, 0, 10000000);
                if (p.club && fee < Math.ceil(p.buyout * .85) && !transferApproval(s, p, fee)) throw Error('Le club refuse cette indemnité');
                const d = targetTeam(s, a, p.game);
                const l = leagueOf(d);
                if (p.club && !transferWindow(s, d).open) throw Error('Fenêtre de transfert fermée : négociez une arrivée au prochain split.');
                if (age(s, p) < l.age) throw Error('Le joueur ne remplit pas la condition d’âge');
                salaryCheck(s, d, salary);
                const opinion = coachOpinion(s, d, p);
                if (opinion) {
                    const plan = coachPlan(s, d);
                    if (plan.authority === 'approval' && opinion.score < 70 && a.overrideCoach !== true) throw Error('Le coach ne valide pas ce profil : confirmation explicite requise');
                    s.management!.plans[d.id] = { ...plan, trust: Math.max(0, Math.min(100, plan.trust + (opinion.score >= 70 ? 2 : -5))) };
                    s.management!.decisions.push({ day: s.day, teamId: d.id, playerId: p.id, score: opinion.score, note: opinion.note, override: a.overrideCoach === true });
                }
                const promise = ['none', 'starter', 'title'].includes(a.promise) ? a.promise : 'none';
                const project = validateProject(a.project), schedule = validateSchedule(a.schedule, d);
                const report = interest(s, p, d, { salary, signing, promise, project, schedule });
                if (!report.accepted) throw Error('Le joueur refuse le projet : intérêt ' + report.score + '/100. ' + report.factors.filter(f => f.value < 0).map(f => f.label).join(', '));
                const oldClub = p.club;
                const rival = competingOffer(s, p);
                if (rival && salary < rival.salary * .85) throw Error('Une offre concurrente est nettement plus attractive');
                creditRecruitmentGrant(s, p, d.id, (p.club ? fee : 0) + signing);
                pay(s, 'Transfert et signature ' + p.name, (p.club ? fee : 0) + signing + projectCost(project));
                Object.assign(p, {
                    rookie: false,
                    club: 'SELF',
                    divisionId: d.id,
                    salary,
                    buyout,
                    until: s.day + months * 30,
                    bonus,
                    signing,
                    currentLeague: d.league,
                    promise,
                    promiseUntil: s.day + 84,
                    projectTerms: project,
                    projectTermsUntil: s.day + months * 30,
                    projectTrainingDays: 0,
                    schedule
                });
                for (const n of s.recruitment!.negotiations) if (n.playerId === p.id && ['pending', 'accepted', 'counter'].includes(n.status)) {
                    n.status = 'refused';
                    n.reply = 'Le joueur a signé un contrat.';
                }
                for (const c of s.recruitment!.campaigns) for (const app of c.applications) if (app.playerId === p.id) app.status = c.teamId === d.id ? 'signed' : 'rejected';
                for (const t of s.recruitment!.trials) if (t.playerId === p.id && t.status === 'active') t.status = 'cancelled';
                if (s.community) delete s.community.contracts[p.id];
                attachMedia(s, p, a.media);
                finishSigning(s, p, d, oldClub, oldClub ? fee : 0);
                news(s, p.name + ' rejoint le club.');
                break;
            }
        case 'renew':
            {
                const p = s.players.find(p => p.id === a.id && p.club === 'SELF');
                if (!p) throw Error('Joueur inconnu');
                const salary = integer(a.salary, 500, 100000);
                if (salary < p.salary) throw Error('Le joueur refuse la baisse');
                salaryCheck(s, teamFor(s, p)!, salary - p.salary);
                p.salary = salary;
                p.until = s.day + integer(a.months, 1, 48) * 30;
                p.buyout = integer(a.buyout, 0, 10000000);
                if (a.media) attachMedia(s, p, a.media);
                else if (s.community?.contracts[p.id]) s.community.contracts[p.id].until = p.until;
                break;
            }
        case 'release':
            {
                const p = s.players.find(p => p.id === a.id && p.club === 'SELF');
                if (!p) throw Error('Joueur inconnu');
                settleStream(s, p);
                pay(s, 'Rupture ' + p.name, Math.ceil(p.salary * Math.max(0, p.until - s.day) / 30));
                p.club = '';
                p.divisionId = '';
                p.currentLeague = '';
                p.until = 0;
                p.buyout = 0;
                break;
            }
        case 'sell':
            {
                const p = s.players.find(p => p.id === a.id && p.club === 'SELF');
                if (!p) throw Error('Joueur inconnu');
                settleStream(s, p);
                const fee = Math.min(p.buyout || p.rating * 700, p.rating * 1000);
                log(s, 'Vente ' + p.name, fee);
                p.club = 'ORBIT Club';
                p.divisionId = '';
                p.currentLeague = entry(p.game, p.nationality).id;
                p.until = s.day + 360;
                p.buyout = p.rating * 1200;
                break;
            }
        case 'slot':
            {
                const d = targetTeam(s, a);
                if (!d) throw Error('Division inconnue');
                const l = options(d.game, d.country).find(l => l.id === a.league);
                if (!l || l.access !== 'partner' || l.slotPrice <= 0 || leagueConflict(s, l, d.id)) throw Error('Slot indisponible');
                if (!splitWindow(s, d)) throw Error('Négociation de slot uniquement en intersaison simulée');
                if (s.fans < 5000) throw Error('Dossier refusé : visibilité minimale de 5 000 supporters (modèle)');
                salaryCheck(s, d, Math.max(0, Math.round((l.fee - leagueOf(d).fee) * (country(d.country)?.cost ?? 1))));
                pay(s, 'Acquisition de slot ' + l.name, l.slotPrice);
                for (const x of s.management!.scrims) if (x.teamId === d.id && ['pending', 'accepted'].includes(x.status)) {
                    x.status = 'cancelled';
                    x.reason = 'Changement de ligue';
                }
                configure(d, l, Math.max(s.day, s.careerOptions?.firstSplitDay ?? 1));
                s.players.filter(p => belongs(s, p, d)).forEach(p => p.currentLeague = l.id);
                news(s, 'Accord de la ligue simulé : ' + l.name);
                break;
            }
        case 'residency':
            {
                const p = s.players.find(p => p.id === a.id && p.club === 'SELF' && p.game === '0');
                if (!p) throw Error('Joueur LoL indisponible');
                const d = teamFor(s, p)!, r = leagueOf(d).region;
                if (p.residence === r) throw Error('Déjà résident');
                if (!splitWindow(s, d)) throw Error('Demande uniquement entre les splits');
                if (s.day - p.residenceSince < 730 || (p.history[r] ?? 0) < 730) throw Error('Délai de 24 mois non atteint');
                if (s.residencyMode === 'strict' && !p.legalRegions.includes(r)) throw Error('Statut juridique permanent non acquis (simulation)');
                p.residence = r;
                p.residenceSince = s.day;
                news(s, p.name + ' : changement de résidence approuvé (simulation).');
                break;
            }
        case 'jersey':
            {
                if (a.divisionId && a.placements) setJerseyPlacements(s, a.divisionId, a.placements);
                if (!/^#[0-9a-f]{6}$/i.test(a.primary) || !/^#[0-9a-f]{6}$/i.test(a.secondary) || !['diagonal', 'stripes', 'plain'].includes(a.pattern)) throw Error('Design invalide');
                s.jersey = { primary: a.primary, secondary: a.secondary, pattern: a.pattern, sponsor: '' };
                break;
            }
        case 'product':
            {
                const qty = integer(a.qty, 1, 100000), price = integer(a.price, 1, 5000);
                const productId = a.productId ?? 'jersey', scope = a.scope ?? 'club';
                const edition = a.edition ?? 'standard', playerId = a.playerId ?? '';
                const quote = merchandiseQuote(s, productId, qty, scope, edition, playerId);
                if (edition !== 'standard' && s.products.some(p => p.edition === edition && p.productId === productId && p.scope === scope && p.playerId === quote.playerId)) throw Error('Cette édition spéciale a déjà été produite');
                const name = a.name ? str(a.name) : quote.product + (edition === 'limited' ? ' — édition limitée' : quote.playerName ? ' — ' + quote.playerName : '');
                // Ignore caller-supplied cost: the authoritative quote is calculated here.
                pay(s, 'Production ' + name, quote.total);
                const supplier = s.treasury?.sponsors.find(x => x.id === quote.supplierId);
                if (supplier && quote.freeUnits) supplier.freeUnitsUsed = (supplier.freeUnitsUsed ?? 0) + quote.freeUnits;
                s.products.push({ id: String(s.day) + '-' + s.products.length, name, stock: qty, price, sold: 0,
                    unitCost: quote.unitCost, supplier: quote.supplier, supplierId: quote.supplierId, productId, scope, edition,
                    playerId: quote.playerId, playerName: quote.playerName, freeUnits: quote.freeUnits, royalty: quote.royalty,
                    royaltiesPaid: 0, recommendedPrice: quote.recommendedPrice, productionCost: quote.total });
                break;
            }
        case 'room':
            {
                const i = integer(a.index, 0, rooms.length - 1);
                if (s.rooms[i] >= 5) throw Error('Niveau maximum');
                pay(s, rooms[i].name, rooms[i].cost * (s.rooms[i] + 1));
                s.rooms[i]++;
                break;
            }
        case 'staff':
            {
                const role = str(a.role);
                if (!['Coach', 'Scout', 'Commercial'].includes(role) || s.staff.some(x => x.role === role && !x.divisionId)) throw Error('Poste indisponible');
                s.staff.push({ role, salary: role === 'Coach' ? 2200 : 1800 });
                break;
            }
        case 'delegate':
            {
                if (!['training', 'recruitment', 'commerce'].includes(a.task) || !['manual', 'approval', 'auto'].includes(a.mode)) throw Error('Responsabilité invalide');
                s.delegation[a.task] = a.mode;
                break;
            }
        case 'sponsor':
            {
                if (s.sponsor || s.fans < 200) throw Error('Sponsor indisponible');
                s.sponsor = true;
                news(s, 'Un sponsor rejoint le club.');
                break;
            }
        case 'train':
            {
                const d = targetTeam(s, a);
                if (!d) throw Error('Division inconnue');
                d.training = Math.min(100, d.training + 10);
                break;
            }
        case 'advance':
            {
                const days = integer(a.days, 1, 30);
                for (let n = 0; n < days; n++) {
                    if (a.stopOnDecision === true && deadlines(s, 0).length) break;
                    const firstMessage = s.season!.inbox[0]?.id;
                    generation(s);
                    if (prepareOfficial(s)) break;
                    s.day++;
                    tickClauses(s);
                    tickCommunity(s);
                    tickStaff(s);
                    for (const p of s.players) {
                        if (p.club) {
                            if (p.club === 'SELF' && p.projectTerms?.english && (p.projectTermsUntil ?? 0) > s.day) {
                                p.projectTrainingDays = Math.min(30, (p.projectTrainingDays ?? 0) + 1);
                            }
                            const loc = p.club === 'SELF' ? teamFor(s, p) : undefined;
                            const r = loc ? leagueOf(loc).region : findLeague(p.currentLeague, p.game, p.nationality)?.region ?? region(p.game, p.nationality);
                            p.history[r] = (p.history[r] ?? 0) + 1;
                            if (p.history[r] >= 1825 && s.day % 365 === 0 && !p.legalRegions.includes(r) && random(s) < .6) {
                                p.legalRegions.push(r);
                                if (p.club === 'SELF' && p.game === '0') news(s, p.name + ' : statut juridique permanent obtenu (événement fictif).');
                            }
                        }
                        if (p.club && p.until <= s.day) {
                            if (p.club === 'SELF') news(s, p.name + ' est en fin de contrat.');
                            p.club = '';
                            p.divisionId = '';
                            p.currentLeague = '';
                            p.buyout = 0;
                        }
                    }
                    if (s.day % 30 === 0) {
                        for (const d of s.divisions) {
                            const cost = teamPayroll(s, d);
                            log(s, 'Charges ' + d.name, -cost);
                            s.management!.budgets[d.id].operating += cost;
                            if (s.management!.budgets[d.id].monthly && cost > s.management!.budgets[d.id].monthly) news(s, d.name + ' dépasse son budget mensuel.');
                        }
                        log(s, 'Charges du siège', -s.staff.filter(p => !p.divisionId).reduce((t, p) => t + p.salary, 0) - Math.round(s.rooms.reduce((t, l) => t + l * 250 * (country(s.country)?.cost ?? 1), 0)));
                        if (s.sponsor) log(s, 'Sponsoring', 3000 + Math.round(3000 * staffSkill(s, 'Commercial', '') / 500));
                    }
                    if (s.delegation.training === 'auto' && s.staff.some(x => x.role === 'Coach')) s.divisions.filter(d => s.staff.some(x => x.role === 'Coach' && (!x.divisionId || x.divisionId === d.id))).forEach(d => d.training = Math.min(100, d.training + 2));
                    for (const d of s.divisions) {
                        const g = game(d.game), l = leagueOf(d), elapsed = s.day - d.splitStart;
                        if (elapsed > 0 && elapsed % roundInterval(d) === 0 && d.played < d.opponents.length) {
                            const roster = lineup(s, d, g.size), match = ownRound(s, d), opp = { name: match.home === d.id ? match.awayName : match.homeName };
                            d.played++;
                            const valid = roster.length === g.size;
                            const win = valid && (match.home === d.id ? match.score[0] > match.score[1] : match.score[1] > match.score[0]);
                            if (win) {
                                d.wins++;
                                d.splitWins++;
                                d.points += 3;
                                gainAudience(s, d.country, d.game, 150);
                                const net = Math.max(0, (4 - l.tier) * 500 + 500) - roster.reduce((t, p) => t + p.bonus, 0);
                                log(s, 'Récompense ' + l.name, net);
                                s.management!.budgets[d.id].revenue += net;
                            } else {
                                d.losses++;
                                d.splitLosses++;
                                gainAudience(s, d.country, d.game, 20);
                            }
                            news(s, d.name + ' · ' + l.name + ' contre ' + opp.name + ': ' + (!valid ? 'forfait (effectif ou quota invalide)' : win ? 'Victoire' : 'Défaite'));
                            d.training = Math.max(0, d.training - 5);
                            for (const p of roster) {
                                p.morale = Math.max(0, Math.min(100, p.morale + (win ? 2 : -2)));
                                if (random(s) < .15) p.rating = Math.min(p.potential, p.rating + 1);
                            }
                            for (const p of s.players.filter(p => belongs(s, p, d) && p.promise === 'starter' && !roster.includes(p))) p.morale = Math.max(0, p.morale - 3);
                        }
                        tickPlayoffs(s, d);
                        if (elapsed >= calendarProfile(d).duration) {
                            const rank = playoffRank(s, d, 1 + d.opponents.filter(o => g.family === 'BR' ? (o.lobbyPoints ?? 0) > (d.lobbyPoints ?? 0) || ((o.lobbyPoints ?? 0) === (d.lobbyPoints ?? 0) && o.wins > d.splitWins) : o.wins > d.splitWins || o.wins === d.splitWins && o.losses <= d.splitLosses).length);
                            let next = l;
                            if (rank <= 2 && l.next && !(l.access === 'open' && s.careerOptions?.status !== 'legacy' && s.careerOptions?.status !== 'existing')) {
                                const target = findLeague(l.next, d.game, d.country);
                                if (target && !leagueConflict(s, target, d.id)) {
                                    if (target.access !== 'guest' || random(s) < .6) {
                                        next = target;
                                        news(s, 'Qualification / promotion : ' + l.name + ' → ' + next.name);
                                    } else news(s, 'Échec au tournoi de promotion de ' + target.name);
                                }
                            } else if (rank <= 2 && (l.event || l.game === '0' && l.tier === 1 && l.access === 'partner')) {
                                qualifyEvent(s, d, l.event ?? 'Worlds (simulation)');
                            } else if (rank >= d.opponents.length && (l.access === 'promotion' || l.access === 'guest')) {
                                const lower = options(d.game, d.country).find(x => x.next === l.id && x.countries.includes(d.country));
                                if (lower && !leagueConflict(s, lower, d.id)) {
                                    next = lower;
                                    news(s, 'Relégation : ' + lower.name);
                                }
                            }
                            for (const p of s.players.filter(p => belongs(s, p, d))) {
                                if (p.promise === 'title' && rank !== 1) p.morale = Math.max(0, p.morale - 15);
                                if (p.promiseUntil <= s.day) p.promise = 'none';
                                p.currentLeague = next.id;
                            }
                            s.season!.honours.push({ day: s.day, team: d.id, league: l.id, rank });
                            news(s, l.name + ' : fin de split, classement ' + rank + '/' + (d.opponents.length + 1));
                            configure(d, next, s.day);
                            d.lastRank = rank;
                            if (rank <= 2 && l.event) d.qualified = l.event;
                        }
                    }
                    tickTalent(s, () => random(s));
                    tickRecruitment(s, () => random(s));
                    tickManagement(s, () => random(s));
                    tickOptions(s);
                    tickWorld(s);
                    recordRelations(s);
                    tickTransferMarket(s);
                    tickClubLife(s);
                    tickSeason(s);
                    tickCustomCompetitions(s);
                    tickSport(s);
                    tickLoans(s);
                    tickLocker(s);
                    capture(s);
                    tickMerchandise(s, () => random(s));
                    tickTreasury(s);
                    tickFanExperience(s);
                    tickExperience(s);
                    tickGeneration(s);
                    tickFunding(s);
                    tickPay(s);
                    tickDirector(s);
                    capture(s);
                    if (s.director?.status === 'unemployed' && s.director.history.at(-1)?.end === s.day) break;
                    if (a.stopOnDecision === true && s.season!.inbox[0]?.id !== firstMessage && s.season!.inbox.filter(m => m.day === s.day).some(m => m.data && [
                        'funding-reply',
                        'finance-review',
                        'private-reply',
                        'private-confirmed',
                        'slot-result',
                        'auction',
                        'board-review',
                        'director-fired',
                        'director-contract',
                        'job-reply',
                        'treasury',
                        'tryout'
                    ].includes(m.data.kind) || /Vestiaire :.*(?:entretien|demande à quitter|non respecté)|Mercato :|contre.proposition|demande de départ|fin de contrat|démission|Prêt de joueur :.*(?:accepte|insuffisante|indisponible|conserver)|Académie :.*terminé son programme/i.test(m.text))) break;
                }
                break;
            }
        default:
            throw Error('Action inconnue');
    }
    if (['sign', 'renew', 'scout', 'slot', 'release'].includes(a.type)) chargeTeam();
    if (['expand', 'slot'].includes(a.type)) syncWorld(s);
    return s;
}
