import { closeTransferMarket } from './transfer-market';
import { settleTeamStreams } from './community';
import {
    setupWealth,
    initialSalary,
    archiveWealth,
    restoreWealth,
    settlePay,
    applyGrant,
    wealthAction,
    type PersonalWealth
} from './director-wealth';
import { baseDirectorSalary } from './director-wealth';
import { governanceAction, tickGovernance, type Governance } from './governance';
import { closeLoans } from './loans';
import { setupFunding, type Funding } from './funding';
import type { State, Division } from './engine';
import { isEnabledGame } from './engine';
import { leagueOf, findLeague, options, configure } from './ecosystem';
import { seedLeague, syncWorld, type Club } from './world';
import { newTeamId, setupManagement } from './management';
import { cancelTeamOptions } from './career-options';
import { queueMessage } from './messages';
export type Review = {
    day: number;
    club: string;
    wins: number;
    losses: number;
    target: number;
    cash: number;
    score: number;
    trust: number;
    note: string
};
export type Job = {
    id: string;
    clubId: string;
    club: string;
    league: string;
    day: number;
    ready: number;
    expires: number;
    score: number;
    threshold: number;
    status: 'pending' | 'offered' | 'refused' | 'accepted' | 'expired' | 'scheduled';
    reason: string;
    spontaneous?: boolean;
    interview?: string;
    terms?: EmploymentTerms;
    joinDay?: number
};
export type EmploymentTerms = {
    years: number;
    salary: number;
    bonus: number;
    objective: number;
    autoTitle: boolean;
    severance: number
};
export const directorContractPolicy = { seasonDays: 365, renewalNoticeDays: 30, minTrust: 55, minScore: 60 };
export type DirectorContract = {
    club: string;
    start: number;
    end: number;
    renewal: 'pending' | 'offered' | 'signed' | 'declined' | 'refused';
    decisionDay?: number;
    reason?: string;
    salary?: number;
    nextSalary?: number;
    nextEquity?: number;
    negotiated?: boolean;
    terms?: EmploymentTerms;
    nextTerms?: EmploymentTerms;
    lastBonusYear?: number;
    autoUsed?: boolean
};
export type ContractRecord = DirectorContract & {
    closed: number;
    outcome: 'renewed' | 'expired' | 'dismissed' | 'resigned' | 'control'
};
export type Director = {
    governance?: Governance;
    lastApproach?: number;
    wealth?: PersonalWealth;
    contract?: DirectorContract;
    contractHistory?: ContractRecord[];
    role: 'owner' | 'director';
    status: 'employed' | 'unemployed';
    reputation: number;
    trust: number;
    warnings: number;
    started: number;
    nextReview: number;
    baselineCash: number;
    baselineWins: number;
    baselineLosses: number;
    target: number;
    reviews: Review[];
    history: {
        club: string;
        start: number;
        end: number;
        reason: string;
        reputation: number
    }[];
    jobs: Job[];
    dismissals: number;
    experience: string[];
    formerClub?: string;
    archives: {
        treasury?: State['treasury'];
        funding?: Funding;
        club: string;
        day: number;
        cash: number;
        fans: number;
        ledger: State['ledger'];
        rooms: number[];
        products: State['products'];
        jersey: State['jersey'];
        staff: State['staff']
    }[]
};
const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));
const totals = (s: State) => s.divisions.reduce((r, d) => ({ wins: r.wins + d.wins, losses: r.losses + d.losses }), { wins: 0, losses: 0 });
function target(s: State) {
    return s.divisions.length ? Math.round(s.divisions.reduce((n, d) => n + (leagueOf(d).tier === 1 ? 60 : leagueOf(d).tier === 2 ? 50 : 40), 0) / s.divisions.length) : 40;
}
export function setupDirector(s: State, role?: 'owner' | 'director') {
    if (s.director) {
        ensureDirectorContract(s);
        return;
    }
    for (const m of s.season?.inbox ?? []) m.club ??= s.name;
    const t = totals(s);
    s.director = {
        role: role ?? (['real', 'existing'].includes(s.careerOptions?.status ?? '') ? 'director' : 'owner'),
        status: 'employed',
        reputation: 55,
        trust: 70,
        warnings: 0,
        started: s.day,
        nextReview: s.day + 42,
        baselineCash: s.cash,
        baselineWins: t.wins,
        baselineLosses: t.losses,
        target: target(s),
        reviews: [],
        history: [],
        jobs: [],
        dismissals: 0,
        experience: [...new Set(s.divisions.map(d => d.game))],
        archives: [],
        contractHistory: []
    };
    ensureDirectorContract(s);
}
// A season of employment is 365 simulated days, independent of competitive splits.
export function ensureDirectorContract(s: State) {
    const x = s.director!;
    x.contractHistory ??= [];
    if (x.role === 'director' && x.status === 'employed' && !x.contract) {
        const start = Math.max(x.started, s.day - directorContractPolicy.seasonDays + directorContractPolicy.renewalNoticeDays);
        x.contract = { club: s.name, start, end: start + directorContractPolicy.seasonDays, renewal: 'pending' };
    }
}
export function contractTerms(s: State, a: any, base: number, maxYears = 3): EmploymentTerms {
    const years = a.years ?? 1, salary = a.salary ?? base, bonus = a.bonus ?? 0, severance = a.severance ?? 0, objective = a.objective ?? s.director!.target;
    if (!Number.isInteger(years) || years < 1 || years > maxYears || !Number.isInteger(salary) || salary < 1 || salary > 100000 || !Number.isInteger(bonus) || bonus < 0 || bonus > salary * 3 || !Number.isInteger(severance) || severance < 0 || severance > 3 || !Number.isInteger(objective) || objective < 40 || objective > 90) throw Error('Conditions contractuelles invalides ou hors mandat');
    return { years, salary, bonus, objective, autoTitle: a.autoTitle === true, severance };
}
export function initialTerms(s: State, a: any) {
    const c = s.director?.contract;
    if (!c || !a) return;
    const t = contractTerms(s, { ...a, salary: c.salary }, c.salary ?? baseDirectorSalary(s.cash, s.country), 1);
    if (t.objective < s.director!.target || t.bonus > (c.salary ?? 0) || t.severance > 1 || t.autoTitle) throw Error('Conditions initiales hors enveloppe');
    c.terms = t;
    s.director!.target = t.objective;
}
function earnedTitle(s: State, c: DirectorContract) {
    const owns = (id: string) => s.divisions.some(d => d.id === id);
    return (s.season?.playoffs ?? []).some(h => h.status === 'complete' && h.start > c.start && owns(h.winner)) || (s.season?.events ?? []).some(h => h.status === 'complete' && h.start > c.start && owns(h.winner ?? '')) || (s.season?.honours ?? []).some(h => h.day > c.start && h.day <= s.day && h.rank === 1 && owns(h.team) && !(s.season?.playoffs ?? []).some(p => p.teamId === h.team && p.start >= h.day - 84 && p.start <= h.day));
}
function contractBonus(s: State, c: DirectorContract) {
    const t = c.terms;
    if (!t || !t.bonus) return;
    const year = Math.min(t.years, Math.floor((s.day - c.start) / 365));
    if (year < 1 || year <= (c.lastBonusYear ?? 0)) return;
    c.lastBonusYear = year;
    const from = c.start + (year - 1) * 365;
    const rs = s.director!.reviews.filter(r => r.club === c.club && r.day > from && r.day <= s.day);
    const w = rs.reduce((n, r) => n + r.wins, 0), l = rs.reduce((n, r) => n + r.losses, 0);
    if (w + l < 12 || w / (w + l) * 100 < t.objective) return;
    personalPayment(s, t.bonus, 'Prime de performance');
}
function personalPayment(s: State, amount: number, label: string) {
    if (!amount) return;
    setupWealth(s);
    const w = s.director!.wealth!;
    s.cash -= amount;
    s.ledger.unshift({ day: s.day, label, amount: -amount });
    w.cash += amount;
    w.earned += amount;
    w.transactions.unshift({ day: s.day, club: s.name, label, amount });
}
function contractMail(s: State, subject: string, reply: string) {
    queueMessage(s, subject + ' — ' + s.name, { kind: 'director-contract', club: s.name, league: subject, reply });
}
function closeContract(s: State, outcome: ContractRecord['outcome']) {
    const x = s.director!;
    if (x.contract) {
        settlePay(s);
        if (outcome === 'dismissed') personalPayment(s, (x.contract.terms?.severance ?? 0) * (x.contract.salary ?? 0), 'Indemnité de licenciement');
        (x.contractHistory ??= []).push({ ...x.contract, closed: s.day, outcome });
        delete x.contract;
    }
}
function startContract(s: State) {
    const x = s.director!;
    x.contract = { club: s.name, start: s.day, end: s.day + directorContractPolicy.seasonDays, renewal: 'pending' };
}
export function tickDirectorContract(s: State) {
    const x = s.director!;
    if (x.status !== 'employed' || x.role !== 'director') return;
    ensureDirectorContract(s);
    const c = x.contract!;
    contractBonus(s, c);
    if (s.day >= c.end - directorContractPolicy.renewalNoticeDays && c.terms?.autoTitle && !c.autoUsed && c.renewal !== 'signed' && earnedTitle(s, c) && !x.jobs.some(j => j.status === 'scheduled')) {
        c.renewal = 'signed';
        c.autoUsed = true;
        c.nextTerms = { ...c.terms, years: 1, autoTitle: false };
        c.nextSalary = c.salary;
        c.nextEquity = 0;
        contractMail(s, 'Clause de prolongation activée', 'Titre remporté : une saison supplémentaire est automatiquement signée.');
    }
    if (c.renewal === 'pending' && s.day >= c.end - directorContractPolicy.renewalNoticeDays) {
        const reviews = x.reviews.filter(r => r.club === c.club && r.day >= c.start && r.day <= s.day), avg = reviews.length ? reviews.reduce((n, r) => n + r.score, 0) / reviews.length : 65;
        const good = x.trust >= directorContractPolicy.minTrust && avg >= directorContractPolicy.minScore && x.warnings === 0 && s.cash >= 0;
        c.renewal = good ? 'offered' : 'refused';
        c.decisionDay = s.day;
        c.reason = `Confiance : ${x.trust}/100. Bilan moyen : ${Math.round(avg)}/100. ` + (good ? 'Le conseil souhaite poursuivre la collaboration pour une saison supplémentaire.' : 'Le conseil ne souhaite pas renouveler votre mandat. Vous restez en poste jusqu’à son échéance.');
        contractMail(s, good ? 'Proposition de prolongation' : 'Contrat non renouvelé', c.reason + ' Échéance : jour ' + c.end + '.');
    }
    if (s.day < c.end) return;
    if (c.renewal === 'signed') {
        const next = c.end;
        closeContract(s, 'renewed');
        applyGrant(s, c.nextEquity ?? 0);
        x.contract = {
            club: s.name,
            start: next,
            end: next + directorContractPolicy.seasonDays * (c.nextTerms?.years ?? 1),
            renewal: 'pending',
            salary: c.nextSalary ?? c.salary,
            terms: c.nextTerms
        };
        x.target = c.nextTerms?.objective ?? target(s);
        contractMail(s, 'Nouveau contrat en vigueur', 'Votre prolongation prend effet aujourd’hui. Vous restez à la tête de l’organisation pour un nouveau mandat.');
        return;
    }
    const reason = c.renewal === 'declined' ? 'Fin de contrat — prolongation refusée par le dirigeant' : c.renewal === 'offered' ? 'Fin de contrat — offre non signée' : 'Fin de contrat — non-renouvellement par la direction';
    closeContract(s, 'expired');
    x.history.push({ club: s.name, start: x.started, end: s.day, reason, reputation: x.reputation });
    x.formerClub = s.name;
    x.status = 'unemployed';
    detach(s);
    contractMail(s, 'Fin de contrat', reason + '. Votre mandat arrive à échéance sans licenciement. Les actifs restent au club ; vous pouvez rechercher un nouvel employeur.');
    joinScheduled(s);
}
function joinScheduled(s: State) {
    const x = s.director!, j = x.jobs.find(j => j.status === 'scheduled' && s.day >= (j.joinDay ?? s.day));
    if (!j) return;
    if (!s.world!.clubs.some(c => c.id === j.clubId && c.active)) {
        j.status = 'expired';
        notice(s, 'job-reply', j.club, 'Le projet a été annulé avant la prise de fonctions.');
        return;
    }
    hire(s, j);
    if (j.terms) {
        x.contract!.salary = j.terms.salary;
        x.contract!.terms = j.terms;
        x.contract!.end = s.day + 365 * j.terms.years;
        x.target = j.terms.objective;
    }
}
function notice(s: State, kind: 'board-review' | 'director-fired' | 'job-reply' | 'job-hired', club: string, reply: string) {
    queueMessage(s, ({
        'board-review': 'Évaluation de la direction',
        'director-fired': 'Fin de vos fonctions',
        'job-reply': 'Réponse à votre candidature',
        'job-hired': 'Bienvenue dans votre nouveau projet'
    }[kind]) + ' — ' + club, { kind, club, league: '', reply });
}
export function jobFit(s: State, c: Club) {
    const x = s.director!, l = findLeague(c.league, c.game, c.country);
    const tier = l?.tier ?? 3;
    const score = clamp(x.reputation + (x.experience.includes(c.game) ? 10 : -8) + (c.strategy === 'formation' ? 5 : 0) + (c.cash < 100000 ? 5 : 0));
    const threshold = tier === 1 ? Math.round(73 + Math.max(0, c.reputation - 75) * .35 - (c.strategy === 'formation' ? 4 : 0) - (c.cash < 100000 ? 5 : 0)) : tier === 2 ? 53 : tier === 3 ? 39 : 28;
    return {
        score,
        threshold,
        label: score >= threshold + 10 ? 'Très intéressé' : score >= threshold ? 'Intéressé' : score >= threshold - 8 ? 'Réservé' : 'Peu intéressé'
    };
}
export function jobClubs(s: State) {
    return s.world!.clubs.filter(c => c.active && isEnabledGame(c.game) && !s.director!.jobs.some(j => j.clubId === c.id && (['pending', 'offered', 'scheduled'].includes(j.status) || j.day + 42 > s.day && j.status === 'refused'))).map(c => ({ ...c, ...jobFit(s, c), tier: findLeague(c.league, c.game, c.country)?.tier ?? 3 })).sort((a, b) => b.score - b.threshold - (a.score - a.threshold) || a.name.localeCompare(b.name));
}
function detach(s: State) {
    settleTeamStreams(s);
    archiveWealth(s);
    closeTransferMarket(s);
    closeLoans(s);
    const x = s.director!, w = s.world!, teams = [...s.divisions];
    // The old employer retains its contracts, roster, history and finances. Pending director mandates are cancelled.
    for (const d of teams) cancelTeamOptions(s, d.id, 'Mandat terminé : dossier annulé');
    if (s.funding) for (const d of s.funding.deals) if (['pending', 'offered', 'counter'].includes(d.status)) d.status = 'cancelled';
    x.archives.push({
        treasury: s.treasury ? structuredClone(s.treasury) : undefined,
        funding: s.funding ? structuredClone(s.funding) : undefined,
        club: s.name,
        day: s.day,
        cash: s.cash,
        fans: s.fans,
        ledger: structuredClone(s.ledger),
        rooms: [...s.rooms],
        products: structuredClone(s.products),
        jersey: { ...s.jersey },
        staff: structuredClone(s.staff)
    });
    let remaining = s.cash;
    for (const [i, d] of teams.entries()) {
        const cash = i === teams.length - 1 ? remaining : Math.trunc(s.cash / Math.max(1, teams.length));
        remaining -= cash;
        const coach = w.coaches.find(c => c.club === 'SELF' && c.teamId === d.id);
        const c: Club = {
            id: d.id,
            name: teams.length === 1 ? s.name : d.name === 'Équipe principale' ? s.name : d.name,
            game: d.game,
            country: d.country,
            league: d.league,
            cash,
            reputation: clamp(leagueOf(d).strength - 5),
            strategy: 'performance',
            coachId: coach?.id ?? '',
            wins: d.splitWins,
            losses: d.splitLosses,
            income: 0,
            expenses: 0,
            active: true
        };
        w.clubs.push(c);
        if (coach) {
            coach.club = c.id;
            coach.teamId = '';
        }
        for (const p of s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id)) {
            p.club = c.id;
            p.divisionId = '';
            for (const h of s.season!.history[p.id] ?? []) if (h.club === 'SELF') h.club = c.id;
        }
    }
    for (const p of s.players.filter(p => p.club === 'SELF')) {
        p.club = teams[0]?.id ?? '';
        p.divisionId = '';
    }
    for (const c of w.coaches.filter(c => c.club === 'SELF')) {
        c.club = '';
        c.teamId = '';
        c.until = 0;
    }
    for (const b of w.bids) if ((b.seller === 'SELF' || b.clubId === 'SELF') && ['pending', 'accepted', 'counter'].includes(b.status)) b.status = 'refused';
    for (const n of w.slotNegotiations ?? []) if (['pending', 'counter', 'accepted', 'confirmed'].includes(n.status)) n.status = 'cancelled';
    for (const slot of w.slots) {
        if (!['open', 'pending-approval'].includes(slot.status)) continue;
        if (slot.seller === 'SELF' || slot.mode === 'private' || slot.winner === 'SELF') slot.status = 'rejected';
        else slot.bids = slot.bids.filter(b => b.clubId !== 'SELF');
    }
    for (const e of s.season!.events) if (teams.some(d => d.id === e.teamId) && ['qualified', 'final'].includes(e.status)) e.status = 'cancelled';
    for (const q of s.management!.scrims) if (['pending', 'accepted'].includes(q.status)) q.status = 'cancelled';
    for (const c of s.recruitment!.campaigns) {
        c.closed = true;
        c.poolClosed = true;
    }
    s.recruitment!.inboundEnabled = true;
    s.recruitment!.groupSelection = {};
    for (const t of s.recruitment!.trials) if (t.status === 'active') t.status = 'cancelled';
    for (const n of s.recruitment!.negotiations) if (['pending', 'counter', 'accepted'].includes(n.status)) n.status = 'expired';
    delete s.funding;
    delete s.treasury;
    s.divisions = [];
    s.cash = 0;
    s.fans = 0;
    s.ledger = [];
    s.staff = [];
    s.products = [];
    s.rooms = s.rooms.map(() => 0);
    s.sponsor = false;
    s.shortlist = [];
    s.scouting = [];
    s.jersey = { primary: '#161d35', secondary: '#7867ff', pattern: 'diagonal', sponsor: '' };
    s.delegation = { recruitment: 'manual', training: 'manual', commerce: 'manual' };
    // Open opportunities in elite and lower divisions of the director's former disciplines.
    for (const d of teams) {
        const ls = options(d.game, d.country);
        for (const l of ls.filter(l => l.tier >= 2 && l.access !== 'guest').slice(0, 5)) seedLeague(s, l, d.country, 4);
        for (const l of ls.filter(l => l.tier === 1 && l.access === 'partner')) seedLeague(s, l, d.country, 9);
    }
}
function dismiss(s: State, reason: string) {
    const x = s.director!;
    x.history.push({ club: s.name, start: x.started, end: s.day, reason, reputation: x.reputation });
    x.formerClub = s.name;
    x.dismissals++;
    closeContract(s, 'dismissed');
    x.status = 'unemployed';
    detach(s);
    notice(s, 'director-fired', x.formerClub, reason + ' Vos fonctions prennent fin aujourd’hui. Les actifs du club restent à son organisation. Vous pouvez désormais candidater ailleurs.');
}
function hire(s: State, j: Job) {
    const x = s.director!, c = s.world!.clubs.find(c => c.id === j.clubId && c.active);
    if (!c) throw Error('Le projet n’est plus disponible');
    const l = findLeague(c.league, c.game, c.country);
    if (!l) throw Error('Championnat indisponible');
    const d = { id: newTeamId(s), name: c.name, game: c.game, country: c.country, wins: c.wins, losses: c.losses, training: 50 } as Division;
    configure(d, l, Math.max(s.day, s.careerOptions?.firstSplitDay ?? 1));
    s.name = c.name;
    s.country = c.country;
    s.cash = c.cash;
    s.fans = Math.max(100, c.reputation * 100);
    s.divisions = [d];
    c.active = false;
    c.cash = 0;
    for (const p of s.players.filter(p => p.club === c.id)) {
        p.club = 'SELF';
        p.divisionId = d.id;
    }
    const coach = s.world!.coaches.find(x => x.id === c.coachId && x.club === c.id);
    if (coach) {
        coach.club = 'SELF';
        coach.teamId = d.id;
        s.staff.push({ role: 'Coach', salary: coach.salary, divisionId: d.id });
        s.recruitment!.coaches[d.id] = { name: coach.name, skill: coach.skill };
    }
    for (const b of s.world!.bids) if ((b.clubId === c.id || b.seller === c.id) && ['pending', 'accepted', 'counter'].includes(b.status)) b.status = 'refused';
    for (const slot of s.world!.slots) if (['open', 'pending-approval'].includes(slot.status)) {
        if (slot.seller === c.id || slot.winner === c.id) slot.status = 'rejected';
        else slot.bids = slot.bids.filter(b => b.clubId !== c.id);
    }
    for (const n of s.world!.slotNegotiations ?? []) if (n.seller === c.id && ['pending', 'accepted', 'counter', 'confirmed'].includes(n.status)) n.status = 'cancelled';
    setupManagement(s);
    syncWorld(s);
    x.status = 'employed';
    delete s.funding;
    setupFunding(s);
    restoreWealth(s, c.id);
    x.started = s.day;
    startContract(s);
    setupWealth(s);
    x.nextReview = s.day + 42;
    x.trust = 70;
    x.warnings = 0;
    x.baselineCash = s.cash;
    x.baselineWins = d.wins;
    x.baselineLosses = d.losses;
    x.target = target(s);
    x.experience = [...new Set([...x.experience, d.game])];
    j.status = 'accepted';
    for (const other of x.jobs) if (['offered', 'pending'].includes(other.status)) other.status = 'expired';
    notice(s, 'job-hired', s.name, 'Votre candidature est retenue. Vous reprenez les joueurs, le coach et la trésorerie existants de cette équipe. Objectif initial : ' + x.target + ' % de victoires. Contrat signé pour ' + (j.terms?.years ?? 1) + ' saison(s) (' + 365 * (j.terms?.years ?? 1) + ' jours).');
}
export function directorAction(s: State, a: any) {
    const x = s.director!;
    if (wealthAction(s, a)) return true;
    if (a.type === 'director-renew-accept' || a.type === 'director-renew-decline') {
        const c = x.contract;
        if (x.status !== 'employed' || x.role !== 'director' || !c || c.renewal !== 'offered' || s.day >= c.end) throw Error('Aucune proposition de prolongation disponible');
        if (a.confirm !== true) throw Error('Confirmation nécessaire');
        if (a.type === 'director-renew-accept' && x.jobs.some(j => j.status === 'scheduled')) throw Error('Un contrat futur est déjà signé');
        c.renewal = a.type === 'director-renew-accept' ? 'signed' : 'declined';
        contractMail(s, c.renewal === 'signed' ? 'Prolongation signée' : 'Prolongation refusée', c.renewal === 'signed' ? 'Votre nouveau contrat débutera à l’expiration du mandat actuel.' : 'Votre mandat actuel se poursuivra jusqu’à son échéance.');
        return true;
    }
    if (a.type === 'director-resign') {
        if (x.status !== 'employed' || x.role !== 'director') throw Error('Seul un dirigeant salarié en poste peut démissionner');
        if (a.confirm !== true) throw Error('Confirmation de démission nécessaire');
        x.history.push({ club: s.name, start: x.started, end: s.day, reason: 'Démission volontaire', reputation: x.reputation });
        x.formerClub = s.name;
        closeContract(s, 'resigned');
        x.status = 'unemployed';
        detach(s);
        queueMessage(s, 'Démission confirmée — ' + x.formerClub, {
            kind: 'board-review',
            club: x.formerClub,
            league: '',
            reply: 'Votre démission a été enregistrée. Les contrats et actifs restent à l’organisation. Vous pouvez candidater à un nouveau projet.'
        });
        return true;
    }
    if (a.type === 'job-apply') {
        if (x.jobs.some(j => j.status === 'scheduled')) throw Error('Un contrat futur est déjà signé');
        if (x.status !== 'unemployed' && (x.role !== 'director' || !x.contract || x.contract.end - s.day > 90 || x.contract.renewal === 'signed')) throw Error('Approches autorisées dans les 90 derniers jours sans prolongation signée');
        const c = jobClubs(s).find(c => c.id === a.id);
        if (!c) throw Error('Candidature indisponible');
        if (x.jobs.filter(j => j.status === 'pending').length >= 5) throw Error('Cinq candidatures simultanées maximum');
        x.jobs.push({
            id: 'job-' + x.jobs.length,
            clubId: c.id,
            club: c.name,
            league: c.league,
            day: s.day,
            ready: s.day + 3,
            expires: s.day + 17,
            score: c.score,
            threshold: c.threshold,
            status: 'pending',
            reason: 'Dossier transmis à la direction.'
        });
        return true;
    }
    if (a.type === 'job-interview') {
        const j = x.jobs.find(j => j.id === a.id && j.status === 'offered' && j.expires >= s.day);
        if (!j || j.interview) throw Error('Entretien indisponible');
        const c = s.world!.clubs.find(c => c.id === j.clubId && c.active);
        if (!c) throw Error('Projet indisponible');
        if (!['performance', 'formation', 'rentabilité'].includes(a.strategy)) throw Error('Projet invalide');
        const base = baseDirectorSalary(c.cash, c.country), fit = jobFit(s, c), tier = findLeague(c.league, c.game, c.country)?.tier ?? 3, minObjective = tier === 1 ? 60 : tier === 2 ? 50 : 40;
        const t = contractTerms(s, { ...a, objective: a.objective ?? minObjective }, base, fit.score >= fit.threshold + 12 ? 3 : 2);
        if (t.objective < minObjective || t.salary < base * .8 || t.salary > base * (fit.score >= fit.threshold + 12 ? 1.25 : 1.1) || t.bonus > base * 2 || t.severance > 2 || t.autoTitle && fit.score < fit.threshold + 12 || a.strategy !== c.strategy) {
            j.interview = 'Conditions refusées : stratégie ou rémunération hors mandat. Offre initiale maintenue.';
        } else {
            j.terms = t;
            j.interview = 'Accord après entretien : ' + t.years + ' saison(s), ' + t.salary + ' €/mois.';
        }
        notice(s, 'job-reply', j.club, j.interview);
        return true;
    }
    if (a.type === 'job-accept') {
        if (x.jobs.some(j => j.status === 'scheduled')) throw Error('Un contrat futur est déjà signé');
        const j = x.jobs.find(j => j.id === a.id && j.status === 'offered' && j.expires >= s.day);
        if (!j) throw Error('Offre indisponible');
        if (x.status === 'employed') {
            if (x.role !== 'director' || !x.contract || x.contract.renewal === 'signed' || x.contract.terms?.autoTitle || x.jobs.some(z => z.status === 'scheduled')) throw Error('Mandat ou engagement incompatible');
            if (!j.terms) {
                const target = s.world!.clubs.find(c => c.id === j.clubId && c.active);
                if (!target) throw Error('Projet indisponible');
                const base = baseDirectorSalary(target.cash, target.country);
                const salary = a.salary ?? base;
                if (!Number.isSafeInteger(salary) || salary < base * .8 || salary > base * 1.1) throw Error('Salaire hors enveloppe');
                j.terms = {
                    years: 1,
                    salary,
                    bonus: 0,
                    objective: (findLeague(target.league, target.game, target.country)?.tier === 1 ? 60 : findLeague(target.league, target.game, target.country)?.tier === 2 ? 50 : 40),
                    autoTitle: false,
                    severance: 0
                };
            }
            j.status = 'scheduled';
            j.joinDay = x.contract.end;
            x.contract.renewal = 'declined';
            notice(s, 'job-reply', j.club, 'Contrat signé pour une prise de fonctions au jour ' + j.joinDay + '.');
            return true;
        }
        hire(s, j);
        if (j.terms) {
            x.contract!.salary = j.terms.salary;
            x.contract!.terms = j.terms;
            x.contract!.end = s.day + 365 * j.terms.years;
            x.target = j.terms.objective;
        } else initialSalary(s, a.salary);
        return true;
    }
    if (governanceAction(s, a)) return true;
    if (x.status === 'unemployed' && !['advance', 'inbox-read'].includes(a.type)) throw Error('Vous êtes sans poste. Retrouvez un projet avant de gérer une organisation.');
    return false;
}
export function tickDirector(s: State) {
    const x = s.director!;
    tickGovernance(s);
    for (const j of x.jobs) {
        if (j.status === 'pending' && s.day >= j.ready) {
            const c = s.world!.clubs.find(c => c.id === j.clubId && c.active);
            const f = c ? jobFit(s, c) : null;
            j.status = f && f.score >= f.threshold ? 'offered' : 'refused';
            j.reason = j.status === 'offered' ? (c?.strategy === 'formation' ? 'Nous souhaitons bâtir un projet de développement. Votre parcours correspond à nos attentes : nous vous proposons de prendre la direction de cette équipe.' : c?.strategy === 'rentabilité' ? 'Votre profil nous paraît adapté à notre ambition de gestion durable. Nous souhaitons vous confier la direction de cette équipe.' : 'Votre expérience et votre parcours correspondent à notre projet compétitif. Nous vous proposons de prendre la direction de cette équipe.') : !c ? 'Le projet n’est plus disponible.' : 'Votre bilan récent ne répond pas à nos attentes pour ce niveau de compétition.';
            notice(s, 'job-reply', j.club, j.reason);
        }
        if (j.status === 'offered' && s.day > j.expires) j.status = 'expired';
    }
    if (x.status === 'unemployed') {
        joinScheduled(s);
        return;
    }
    if (x.role === 'director' && x.contract && x.reputation >= 80 && x.trust >= 75 && s.day >= (x.lastApproach ?? x.started) + 90 && !x.jobs.some(j => ['offered', 'scheduled'].includes(j.status))) {
        x.lastApproach = s.day;
        const c = jobClubs(s).find(c => c.score >= c.threshold + 8 && c.tier <= 2);
        if (c) {
            x.jobs.push({
                id: 'job-' + x.jobs.length,
                clubId: c.id,
                club: c.name,
                league: c.league,
                day: s.day,
                ready: s.day,
                expires: s.day + 21,
                score: c.score,
                threshold: c.threshold,
                status: 'offered',
                spontaneous: true,
                reason: 'Notre conseil souhaite discuter de votre prochain mandat.'
            });
            notice(s, 'job-reply', c.name, 'Offre spontanée : nous souhaitons discuter de votre avenir à l’issue du mandat actuel.');
        }
    }
    if (s.day < x.nextReview) {
        tickDirectorContract(s);
        return;
    }
    const t = totals(s), wins = Math.max(0, t.wins - x.baselineWins), losses = Math.max(0, t.losses - x.baselineLosses), games = wins + losses;
    const sport = games >= 3 ? clamp(65 + (wins / games * 100 - x.target) * 1.3) : 65;
    const change = (s.cash - x.baselineCash) / Math.max(25000, Math.abs(x.baselineCash));
    const financial = s.cash < 0 ? 0 : clamp(75 + change * 100);
    const score = clamp(sport * .7 + financial * .3);
    const bad = score < 48 || s.cash < 0;
    x.trust = clamp(x.trust + (bad ? -25 : score >= 65 ? 10 : 0));
    x.reputation = clamp(x.reputation + (bad ? -9 : score >= 65 ? 5 : 0));
    x.warnings = bad ? x.warnings + 1 : Math.max(0, x.warnings - 1);
    const note = `Bilan : ${wins} victoire(s), ${losses} défaite(s), objectif ${x.target} % de victoires. Trésorerie : ${s.cash.toLocaleString('fr-FR')} €. Confiance : ${x.trust}/100. ` + (bad ? 'Les résultats ou la gestion financière sont insuffisants. ' + (x.role === 'director' ? 'Votre poste est menacé.' : 'En tant que propriétaire, vous conservez le contrôle.') : 'La direction juge le projet ' + (score >= 65 ? 'satisfaisant.' : 'à surveiller.'));
    x.reviews.push({ day: s.day, club: s.name, wins, losses, target: x.target, cash: s.cash, score, trust: x.trust, note });
    x.nextReview = s.day + 42;
    x.baselineWins = t.wins;
    x.baselineLosses = t.losses;
    x.baselineCash = s.cash;
    x.target = x.contract?.terms?.objective ?? target(s);
    x.experience = [...new Set([...x.experience, ...s.divisions.map(d => d.game)])];
    notice(s, 'board-review', s.name, note);
    if (x.role === 'director' && x.warnings >= 2 && x.trust <= 35) dismiss(s, 'Après deux bilans défavorables, le conseil a décidé de mettre fin à votre mandat.');
    else tickDirectorContract(s);
}
