import { loanShare } from './transfer-market';
import { staffIndemnity } from './staff';
import { tacticalBonus, ensureScrimClub, liveOpponent, countryProfile } from './world';
import { disciplines, type State, type Division, type Player } from './engine';
import {
    age,
    country,
    countries,
    leagueOf,
    options,
    configure,
    splitWindow,
    isLocal,
    scrimLineup,
    scrimReadiness,
    opponentName,
    leagueSize,
    type League
} from './ecosystem';
import { belongs, talentProfile } from './talent';
import { coachFor } from './recruitment';
export type Budget = {
    monthly: number;
    market: number;
    spent: number;
    month: number;
    operating: number;
    lastOperating: number;
    revenue: number;
    lastRevenue: number
};
export type CoachPlan = {
    role: string;
    style: string;
    maxAge: number;
    local: boolean;
    priority: string;
    authority: 'advice' | 'approval';
    day: number;
    trust: number
};
export type Scrim = {
    playerIds?: string[];
    id: string;
    teamId: string;
    opponent: string;
    opponentId: string;
    league: string;
    day: number;
    format: number;
    strength: number;
    cost: number;
    status: 'pending' | 'accepted' | 'refused' | 'complete' | 'cancelled';
    reason: string;
    ours: number;
    theirs: number;
    focus: string;
    lessons: string[]
};
export type Management = {
    nextTeam: number;
    budgets: Record<string, Budget>;
    plans: Record<string, CoachPlan>;
    scrims: Scrim[];
    archive: {
        id: string;
        name: string;
        game: string;
        country: string;
        league: string;
        day: number;
        cost: number;
        reason: string
    }[];
    decisions: {
        day: number;
        teamId: string;
        playerId: string;
        score: number;
        note: string;
        override: boolean
    }[]
};
const month = (s: State) => Math.floor(s.day / 30);
const fresh = (s: State): Budget => ({ monthly: 0, market: 0, spent: 0, month: month(s), operating: 0, lastOperating: 0, revenue: 0, lastRevenue: 0 });
export function setupManagement(s: State) {
    s.management ??= { nextTeam: 1, budgets: {}, plans: {}, scrims: [], archive: [], decisions: [] };
    const m = s.management;
    for (const d of s.divisions) {
        m.nextTeam = Math.max(m.nextTeam, (Number(d.id.split('-').at(-1)) || 0) + 1);
        m.budgets[d.id] ??= fresh(s);
    }
}
export function newTeamId(s: State) {
    return 'team-' + s.management!.nextTeam++;
}
export function leagueConflict(s: State, l: League, ignore = '') {
    return s.divisions.some(d => d.id !== ignore && d.game === l.game && (d.league === l.id || ((l.game === '0' || l.game === '7') && l.tier === 1 && leagueOf(d).tier === 1)));
}
export function academy(l: League) {
    return l.game === '0' && ['lckcl', 'ldl'].includes(l.id);
}
export function accessCost(l: League) {
    return l.access === 'partner' ? (l.slotPrice || (academy(l) ? 250000 : 0)) : l.access === 'promotion' ? Math.max(15000, (5 - l.tier) * 25000) : 0;
}
export function canAcquire(l: League, acquisition: boolean) {
    return l.access === 'open' || (l.access === 'partner' && l.slotPrice > 0) || (acquisition && (l.access === 'promotion' || academy(l)));
}
export function teamPayroll(s: State, d: Division) {
    return loanShare(s, d.id) + s.players.filter(p => belongs(s, p, d)).reduce((t, p) => t + p.salary, 0) + s.staff.filter(p => p.divisionId === d.id).reduce((t, p) => t + p.salary, 0) + Math.round(leagueOf(d).fee * (country(d.country)?.cost ?? 1));
}
const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));
function proposePlan(s: State, d: Division): CoachPlan {
    const c = coachFor(s, d);
    const roles = talentProfile(d.game).roles;
    const roster = s.players.filter(p => belongs(s, p, d));
    const role = roles.find((r, i) => roles.slice(0, i + 1).filter(x => x === r).length > roster.filter(p => p.role === r).length) ?? roles.slice().sort((a, b) => (roster.filter(p => p.role === a).reduce((t, p) => t + p.rating, 0)) - (roster.filter(p => p.role === b).reduce((t, p) => t + p.rating, 0)))[0] ?? 'Tous';
    const hash = [...(c?.name ?? d.name)].reduce((t, x) => t + x.charCodeAt(0), 0);
    return {
        role,
        style: s.world?.coaches.find(x => x.teamId === d.id && x.club === 'SELF')?.style ?? ['collectif', 'mécanique', 'équilibré'][hash % 3],
        maxAge: leagueOf(d).tier === 1 ? 29 : 23,
        local: leagueOf(d).minLocal > 0,
        priority: leagueOf(d).tier === 1 ? 'immédiat' : 'potentiel',
        authority: 'advice',
        day: 0,
        trust: 70
    };
}
export function coachPlan(s: State, d: Division) {
    return s.management?.plans[d.id] ?? proposePlan(s, d);
}
export function coachOpinion(s: State, d: Division, p: Player) {
    if (!coachFor(s, d) || p.game !== d.game) return null;
    const plan = coachPlan(s, d);
    const report = s.recruitment?.trials.filter(t => t.teamId === d.id && t.playerId === p.id && t.status === 'complete').at(-1)?.report;
    const group = s.recruitment?.groups?.filter(g => g.teamId === d.id && g.status === 'complete').flatMap(g => g.reports).filter(x => x.playerId === p.id).at(-1);
    const scout = s.scouting.filter(x => x.playerId === p.id && x.status === 'complete' && (x.divisionId === d.id || !x.divisionId)).at(-1);
    const factors = [
        { label: 'Poste recherché', value: plan.role === 'Tous' || plan.role === p.role ? 18 : -22 },
        { label: 'Âge', value: age(s, p) <= plan.maxAge ? 10 : -12 },
        { label: 'Résidence', value: !plan.local || isLocal(p, leagueOf(d)) ? 8 : -18 },
        { label: 'Éligibilité', value: age(s, p) >= leagueOf(d).age ? 0 : -35 }
    ];
    if (report) factors.push({ label: 'Rapport de tryout', value: (report.fit - 50) * .5 + (report.score - 60) * .4 });
    else if (group) factors.push({ label: 'Rapport collectif', value: (group.fit - 50) * .5 + (group.score - 60) * .4 });
    else if (scout) factors.push({
        label: 'Rapport de scouting',
        value: ((plan.priority === 'potentiel' ? scout.potential : scout.rating) - leagueOf(d).strength) * .5
    });
    else factors.push({ label: 'Profil non observé', value: -8 });
    if (report) {
        const t = s.recruitment!.trials.filter(t => t.teamId === d.id && t.playerId === p.id && t.status === 'complete').at(-1)!;
        const key = plan.style === 'collectif' ? 'teamwork' : plan.style === 'mécanique' ? 'mechanics' : 'adaptation';
        factors.push({ label: 'Style demandé', value: (t.sessions.reduce((n, x) => n + x[key], 0) / Math.max(1, t.sessions.length) - 65) * .3 });
    }
    const score = clamp(50 + factors.reduce((a, f) => a + f.value, 0));
    return {
        score,
        factors,
        note: score >= 70 ? 'Recrutement recommandé' : score >= 48 ? 'Profil à approfondir' : 'Profil déconseillé',
        observed: !!(report || group || scout)
    };
}
export function budgetCharge(s: State, id: string, amount: number) {
    const b = s.management!.budgets[id];
    if (!b || amount <= 0) return;
    if (b.market && b.spent + amount > b.market) throw Error('Budget discrétionnaire de l’équipe dépassé');
    b.spent += amount;
}
export function salaryCheck(s: State, d: Division, delta: number) {
    const b = s.management!.budgets[d.id];
    if (b?.monthly && delta > 0 && teamPayroll(s, d) + Math.round((teamPayroll(s, d) - Math.round(leagueOf(d).fee * (country(d.country)?.cost ?? 1)) + delta) * countryProfile(d.country).employer) + delta > b.monthly) throw Error('Plafond mensuel de l’équipe dépassé');
}
function num(v: any, min: number, max: number) {
    if (!Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur invalide');
    return v as number;
}
function notify(s: State, t: string) {
    s.news.unshift(t);
    s.news = s.news.slice(0, 100);
}
function spend(s: State, label: string, n: number) {
    if (s.cash < n) throw Error('Trésorerie insuffisante');
    s.cash -= n;
    s.ledger.unshift({ day: s.day, label, amount: -n });
}
function team(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    if (!d) throw Error('Équipe inconnue');
    return d;
}
// Every club keeps its own ID. Current league first, then nearest tier.
function scrimCandidates(d: Division, s?: State) {
    const l = leagueOf(d);
    const levels = [
        ...new Map([l, ...countries.flatMap(c => options(d.game, c.id))].filter(x => x.region === l.region && Math.abs(x.tier - l.tier) <= 1).map(x => [x.id, x])).values()
    ].sort((a, b) => Math.abs(a.tier - l.tier) - Math.abs(b.tier - l.tier) || Number(b.id === l.id) - Number(a.id === l.id));
    return levels.flatMap(x => Array.from({ length: x.id === d.league ? d.opponents.length : leagueSize(x.id) }, (_, i) => {
        const id = x.id === d.league ? (d.opponentIds?.[i] ?? x.id + ':' + i) : x.id + ':' + i;
        const club = s?.world?.clubs.find(c => c.id === id);
        return {
            id,
            name: club?.name ?? (x.id === d.league ? (d.opponents[i]?.name ?? opponentName(x, i)) : opponentName(x, i)),
            league: x.name,
            strength: Math.max(20, Math.min(99, x.id === d.league ? (d.opponents[i]?.rating ?? x.strength - 5 + i) : x.strength - 5 + i)),
            region: x.region,
            active: club?.active !== false
        };
    }));
}
export function scrimOpponents(d: Division, s?: State) {
    const ids = new Set<string>();
    return scrimCandidates(d, s).filter(o => {
        if (!o.active || ids.has(o.id)) return false;
        ids.add(o.id);
        return true;
    });
}
function scrimOfficialDay(d: Division, day: number) {
    const elapsed = day - d.splitStart;
    return elapsed > 0 && elapsed % 7 === 0 && elapsed <= 63;
}
export function relocationCost(d: Division, l: League, cc: string) {
    return (d.country === cc ? 5000 : Math.round(20000 * (country(cc)?.cost ?? 1))) + (d.league === l.id ? 0 : accessCost(l));
}
export function closureCost(s: State, d: Division) {
    return s.players.filter(p => belongs(s, p, d)).reduce((n, p) => n + Math.ceil(p.salary * Math.max(0, p.until - s.day) / 30), 0) + s.staff.filter(x => x.divisionId === d.id).reduce((n, x) => n + staffIndemnity(s, x), 0);
}
function cancelWork(s: State, id: string) {
    for (const g of s.recruitment!.groups ?? []) if (g.teamId === id && g.status === 'active') {
        g.status = 'cancelled';
        g.reason = 'Projet de l’équipe modifié.';
    }
    if (s.recruitment!.groupSelection) delete s.recruitment!.groupSelection[id];
    for (const c of s.recruitment!.campaigns) if (c.teamId === id) c.closed = true;
    for (const t of s.recruitment!.trials) if (t.teamId === id && t.status === 'active') t.status = 'cancelled';
    for (const n of s.recruitment!.negotiations) if (n.teamId === id && ['pending', 'counter', 'accepted'].includes(n.status)) {
        n.status = 'expired';
        n.reply = 'Projet de l’équipe modifié.';
    }
    for (const x of s.management!.scrims) if (x.teamId === id && ['pending', 'accepted'].includes(x.status)) {
        x.status = 'cancelled';
        x.reason = 'Projet de l’équipe modifié.';
    }
    s.scouting = s.scouting.filter(x => x.divisionId !== id || x.status !== 'active');
}
export function managementAction(s: State, a: any) {
    const m = s.management!;
    if (!['team-budget', 'coach-plan', 'scrim-request', 'scrim-cancel', 'team-move', 'team-close'].includes(a.type)) return false;
    const d = team(s, a.teamId);
    switch (a.type) {
        case 'team-budget':
            {
                const b = m.budgets[d.id];
                b.monthly = num(a.monthly, 0, 100000000);
                b.market = num(a.market, 0, 100000000);
                break;
            }
        case 'coach-plan':
            {
                if (!coachFor(s, d)) throw Error('Recrutez un coach');
                const p = coachPlan(s, d);
                if (!['advice', 'approval'].includes(a.authority)) throw Error('Autorité invalide');
                const next = proposePlan(s, d);
                m.plans[d.id] = { ...next, trust: p.trust, authority: a.authority, day: s.day };
                notify(s, `${d.name} : réunion de recrutement avec le coach. Priorité ${next.role}, ${next.style}, ${next.priority}.`);
                break;
            }
        case 'scrim-request':
            {
                if (!coachFor(s, d)) throw Error('Coach requis');
                const o = scrimCandidates(d, s).find(x => x.id === a.opponentId && x.active);
                if (!o) throw Error('Adversaire hors région ou niveau indisponible');
                const day = num(a.day, s.day + 2, s.day + 28), format = num(a.format, 1, 5);
                if (![1, 3, 5].includes(format) || !['collectif', 'mécanique', 'tactique'].includes(a.focus)) throw Error('Format invalide');
                const general = !s.recruitment!.coaches[d.id];
                if (scrimOfficialDay(d, day) || m.scrims.some(x => x.day === day && ['pending', 'accepted'].includes(x.status) && (x.teamId === d.id || x.opponentId === o.id || (general && !s.recruitment!.coaches[x.teamId]))) || s.recruitment!.trials.some(t => t.status === 'active' && t.start + t.days >= day && (t.teamId === d.id || (general && !s.recruitment!.coaches[t.teamId])))) throw Error('Créneau déjà occupé (match officiel ou scrim)');
                const readiness = scrimReadiness(s, d, disciplines.find(g => g.id === d.game)!.size);
                if (!readiness.ready) throw Error(`Scrim : ${readiness.count}/${readiness.required} joueurs sous contrat en équipe première (16 ans minimum). Réserve/Académie : ${readiness.reserve}.`);
                ensureScrimClub(s, d, o.id);
                m.scrims.push({
                    id: 'scrim-' + (m.scrims.length + 1),
                    teamId: d.id,
                    opponent: o.name,
                    opponentId: o.id,
                    league: o.league,
                    day,
                    format,
                    strength: o.strength,
                    cost: format * 100,
                    status: 'pending',
                    reason: 'En attente de réponse',
                    ours: 0,
                    theirs: 0,
                    focus: a.focus,
                    lessons: []
                });
                break;
            }
        case 'scrim-cancel':
            {
                const x = m.scrims.find(x => x.id === a.id && x.teamId === d.id && ['pending', 'accepted'].includes(x.status));
                if (!x) throw Error('Scrim indisponible');
                x.status = 'cancelled';
                x.reason = 'Annulé par la direction';
                break;
            }
        case 'team-move':
            {
                const cc = String(a.country), l = options(d.game, cc).find(x => x.id === a.league);
                if (!country(cc) || !l || !splitWindow(s, d)) throw Error('Déménagement uniquement en intersplit vers une ligue compatible');
                if (d.country === cc && d.league === l.id) throw Error('Destination identique');
                if (leagueConflict(s, l, d.id)) throw Error('Conflit de propriété : une seule équipe élite par discipline réglementée et une par ligue');
                if (d.league !== l.id && !canAcquire(l, a.acquisition === true)) throw Error('Accès à cette ligue par qualification ou affiliation uniquement');
                if (l.access === 'partner' && d.league !== l.id && s.fans < 5000) throw Error('Dossier partenaire refusé : visibilité insuffisante');
                const b = m.budgets[d.id];
                const projected = teamPayroll(s, d) - Math.round(leagueOf(d).fee * (country(d.country)?.cost ?? 1)) + Math.round(l.fee * (country(cc)?.cost ?? 1));
                if (b.monthly && projected > b.monthly) throw Error('Charges de destination supérieures au plafond mensuel');
                const cost = relocationCost(d, l, cc);
                budgetCharge(s, d.id, cost);
                spend(s, 'Déménagement ' + d.name + ' → ' + l.name, cost);
                m.archive.push({ id: d.id, name: d.name, game: d.game, country: d.country, league: d.league, day: s.day, cost, reason: 'Déménagement' });
                cancelWork(s, d.id);
                d.country = cc;
                configure(d, l, s.day);
                for (const p of s.players.filter(p => belongs(s, p, d))) {
                    p.currentLeague = l.id;
                    if (!isLocal(p, l)) p.morale = Math.max(0, p.morale - 8);
                }
                delete m.plans[d.id];
                notify(s, d.name + ' déménage vers ' + l.name + ' ; résidence des joueurs inchangée.');
                break;
            }
        case 'team-close':
            {
                if (a.confirm !== true) throw Error('Confirmation de fermeture requise');
                const cost = closureCost(s, d);
                spend(s, 'Fermeture ' + d.name, cost);
                m.archive.push({ id: d.id, name: d.name, game: d.game, country: d.country, league: d.league, day: s.day, cost, reason: 'Fermeture' });
                cancelWork(s, d.id);
                for (const p of s.players.filter(p => belongs(s, p, d))) {
                    p.club = '';
                    p.divisionId = '';
                    p.currentLeague = '';
                    p.until = 0;
                    p.buyout = 0;
                    p.promise = 'none';
                }
                s.staff = s.staff.filter(x => x.divisionId !== d.id);
                delete s.recruitment!.coaches[d.id];
                delete m.plans[d.id];
                s.divisions = s.divisions.filter(x => x.id !== d.id);
                notify(s, d.name + ' a fermé ses portes. Slot abandonné, contrats indemnisés.');
                break;
            }
    }
    return true;
}
export function tickManagement(s: State, rng: () => number) {
    const m = s.management!;
    for (const d of s.divisions) {
        const b = m.budgets[d.id];
        if (b.month !== month(s)) {
            b.month = month(s);
            b.spent = 0;
            b.lastOperating = b.operating;
            b.operating = 0;
            b.lastRevenue = b.revenue;
            b.revenue = 0;
        }
    }
    for (const x of m.scrims) {
        if (!['pending', 'accepted'].includes(x.status)) continue;
        const d = s.divisions.find(d => d.id === x.teamId);
        if (!d) {
            x.status = 'cancelled';
            continue;
        }
        const size = disciplines.find(g => g.id === d.game)!.size, roster = scrimLineup(s, d, size);
        const live = liveOpponent(s, x.opponentId);
        if (live && !live.active) {
            x.status = 'cancelled';
            x.reason = 'Adversaire a cessé son activité';
            continue;
        }
        if (live && s.day >= 7) x.strength = live.strength;
        const strength = roster.length ? roster.reduce((n, p) => n + p.rating, 0) / roster.length : 0;
        if (x.status === 'pending') {
            const gap = x.strength - strength;
            if (gap > 25 && rng() < .9) {
                x.status = 'refused';
                x.reason = 'Écart de niveau trop important';
            } else if (rng() < .13) {
                x.status = 'refused';
                x.reason = 'Planning adverse complet';
            } else {
                x.status = 'accepted';
                x.reason = 'Créneau confirmé';
            }
            notify(s, 'Scrim ' + x.opponent + ' : ' + x.reason);
        }
        if (x.status === 'accepted' && s.day >= x.day) {
            if ((s.day - d.splitStart) > 0 && (s.day - d.splitStart) % 7 === 0 && (s.day - d.splitStart) <= 63) {
                x.status = 'cancelled';
                x.reason = 'Conflit avec un match officiel';
                continue;
            }
            const b = m.budgets[d.id];
            const general = !s.recruitment!.coaches[d.id];
            if (!coachFor(s, d) || !scrimCandidates(d, s).some(o => o.id === x.opponentId && o.active) || s.recruitment!.trials.some(t => t.status === 'active' && (t.teamId === d.id || (general && !s.recruitment!.coaches[t.teamId]))) || roster.length !== size || s.cash < x.cost || (b.market > 0 && b.spent + x.cost > b.market)) {
                x.status = 'cancelled';
                x.reason = 'Effectif, coach ou budget indisponible';
                continue;
            }
            budgetCharge(s, d.id, x.cost);
            spend(s, 'Scrim ' + d.name + ' vs ' + x.opponent, x.cost);
            for (let i = 0; i < x.format; i++) {
                if (rng() < Math.max(.05, Math.min(.95, .5 + (strength + tacticalBonus(s, d) - x.strength) / 65))) x.ours++;
                else x.theirs++;
            }
            x.playerIds = roster.map(p => p.id);
            x.status = 'complete';
            x.reason = 'Terminé';
            x.lessons = [
                x.focus === 'collectif' ? 'Coordination et communication travaillées' : x.focus === 'mécanique' ? 'Exécution individuelle travaillée' : 'Plans de jeu et adaptations travaillés',
                x.ours > x.theirs ? 'Bonne exécution face à cet adversaire' : 'Axes de progression identifiés'
            ];
            d.training = Math.min(100, d.training + 4 + x.format);
            s.recruitment!.cohesion[d.id] = Math.max(-30, Math.min(30, (s.recruitment!.cohesion[d.id] ?? 0) + 2));
            notify(s, `Scrim privé ${d.name} : ${x.ours}-${x.theirs} contre ${x.opponent}`);
        }
    }
}
