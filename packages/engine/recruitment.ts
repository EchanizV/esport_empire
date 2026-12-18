import { validateSchedule, type Schedule } from './club-experience';
import { planning, planningAction, tickPlanning, type Planning } from './recruitment-planning';
import { validateProject, projectCost, type ProjectTerms } from './project-terms';
import { groupAction, tickGroups, type GroupTrial } from './group-trials';
import { validateMedia, type MediaTerms } from './community';
import { competingOffer, transferApproval } from './world';
import type { State, Player, Division } from './engine';
import { age, leagueOf, isLocal, interest } from './ecosystem';
import { talentProfile, belongs } from './talent';
export type Campaign = {
    id: string;
    teamId: string;
    role: string;
    minAge: number;
    maxAge: number;
    localOnly: boolean;
    minScore: number;
    start: number;
    end: number;
    capacity: number;
    applications: Application[];
    closed: boolean;
    archived?: boolean;
    poolClosed?: boolean
};
export type Application = {
    playerId: string;
    day: number;
    status: 'new' | 'shortlisted' | 'rejected' | 'trial' | 'signed';
    motivation: string
};
export type Trial = {
    id: string;
    teamId: string;
    playerId: string;
    start: number;
    days: number;
    focus: string;
    status: 'active' | 'complete' | 'cancelled';
    coach: string;
    sessions: {
        day: number;
        mechanics: number;
        teamwork: number;
        adaptation: number;
        pressure: number
    }[];
    report?: {
        score: number;
        fit: number;
        recommendation: string;
        peers: string;
        coachNote: string
    }
};
export type Conversation = {
    teamId: string;
    playerId: string;
    trust: number;
    lastDay: number;
    messages: {
        day: number;
        from: string;
        text: string
    }[]
};
export type Offer = {
    schedule?: Schedule;
    project?: ProjectTerms;
    media?: MediaTerms;
    salary: number;
    months: number;
    buyout: number;
    signing: number;
    bonus: number;
    fee: number;
    promise: string
};
export type Negotiation = {
    id: string;
    teamId: string;
    playerId: string;
    offer: Offer;
    status: 'pending' | 'accepted' | 'counter' | 'refused' | 'signed' | 'expired';
    sent: number;
    expires: number;
    reply: string;
    counter?: Offer
};
export type Meeting = {
    teamId: string;
    day: number;
    first: string;
    second: string;
    topic: string;
    coach: string;
    outcome: string;
    delta: number
};
export type Recruitment = {
    planning?: Planning;
    groupSelection?: Record<string, string[]>;
    groups?: GroupTrial[];
    inboundEnabled?: boolean;
    inbound?: {
        teamId: string;
        playerId: string;
        day: number;
        status: 'new' | 'dismissed'
    }[];
    meetings: Meeting[];
    cohesion: Record<string, number>;
    campaigns: Campaign[];
    trials: Trial[];
    conversations: Conversation[];
    negotiations: Negotiation[];
    coaches: Record<string, {
        name: string;
        skill: number
    }>
};
export function setupRecruitment(s: State) {
    s.recruitment ??= { campaigns: [], trials: [], conversations: [], negotiations: [], coaches: {}, meetings: [], cohesion: {} };
    s.recruitment.groups ??= [];
    s.recruitment.groupSelection ??= {};
    s.recruitment.inbound ??= [];
    s.recruitment.inboundEnabled ??= true;
    for (const c of s.recruitment.campaigns) {
        if (c.closed && c.poolClosed === undefined || c.archived && !c.poolClosed) closeCampaignPool(s, c);
    }
    s.recruitment.meetings ??= [];
    s.recruitment.cohesion ??= {};
    planning(s);
}
/** Automatically completed detections remain available for review until explicitly closed. */
export function campaignPoolOpen(c: Campaign): boolean {
    return !c.archived && !c.poolClosed && (!c.closed || c.poolClosed === false);
}

function closeCampaignPool(s: State, c: Campaign) {
    const r = s.recruitment!;
    c.closed = true;
    c.poolClosed = true;
    const candidates = new Set(c.applications.map(a => a.playerId));
    // Preserve independent applications, recommendations and all actual invitations / reports.
    const independent = new Set([
        ...r.campaigns.filter(other => other.teamId === c.teamId && campaignPoolOpen(other)).flatMap(other => other.applications.filter(a => a.status !== 'rejected' && a.status !== 'signed').map(a => a.playerId)),
        ...(r.inbound ?? []).filter(a => a.teamId === c.teamId && a.status === 'new' && s.day - a.day <= 90).map(a => a.playerId),
        ...(r.planning?.recommendations ?? []).filter(a => a.teamId === c.teamId && a.status === 'retained').map(a => a.playerId)
    ]);
    r.groupSelection![c.teamId] = (r.groupSelection![c.teamId] ?? []).filter(id => !candidates.has(id) || independent.has(id));
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
function num(v: unknown, min: number, max: number) {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur invalide');
    return v;
}
function one<T extends string>(v: any, values: readonly T[]): T {
    if (!values.includes(v)) throw Error('Choix invalide');
    return v;
}
function team(s: State, id: string) {
    const d = s.divisions.find(d => d.id === id);
    if (!d) throw Error('Équipe inconnue');
    return d;
}
function player(s: State, id: string, d: Division) {
    const p = s.players.find(p => p.id === id && p.game === d.game);
    if (!p) throw Error('Joueur incompatible');
    return p;
}
function pay(s: State, label: string, amount: number) {
    if (s.cash < amount) throw Error('Trésorerie insuffisante');
    s.cash -= amount;
    s.ledger.unshift({ day: s.day, label, amount: -amount });
}
function notify(s: State, text: string) {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
}
export function coachFor(s: State, d: Division) {
    return s.recruitment?.coaches[d.id] ?? (s.staff.some(x => x.role === 'Coach' && !x.divisionId) ? { name: 'Coach général', skill: 65 } : undefined);
}
function conversation(s: State, d: Division, p: Player) {
    let c = s.recruitment!.conversations.find(c => c.teamId === d.id && c.playerId === p.id);
    if (!c) {
        c = { teamId: d.id, playerId: p.id, trust: 0, lastDay: 0, messages: [] };
        s.recruitment!.conversations.push(c);
    }
    return c;
}
export function relationBonus(s: State, p: Player, d: Division) {
    const c = s.recruitment?.conversations.find(c => c.teamId === d.id && c.playerId === p.id);
    const t = s.recruitment?.trials.filter(t => t.teamId === d.id && t.playerId === p.id && t.status === 'complete').at(-1);
    return Math.max(-12, Math.min(15, (c?.trust ?? 0) * .5 + (t?.report ? (t.report.fit - 50) * .12 : 0) + (s.recruitment?.groups?.filter(g => g.teamId === d.id && g.status === 'complete').flatMap(g => g.reports).filter(r => r.playerId === p.id).at(-1)?.fit ?? 50) * .12 - 6));
}
export function recruitmentAction(s: State, a: any, rng: () => number): boolean {
    const r = s.recruitment!;
    if (planningAction(s, a) || groupAction(s, a)) return true;
    switch (a.type) {
        case 'inbound-settings':
            {
                if (s.director?.status === 'unemployed' || typeof a.enabled !== 'boolean') throw Error('Paramètre de candidature invalide');
                r.inboundEnabled = a.enabled;
                break;
            }
        case 'inbound-dismiss':
            {
                const x = r.inbound!.find(x => x.teamId === a.teamId && x.playerId === a.id && x.status === 'new');
                if (!x) throw Error('Candidature indisponible');
                x.status = 'dismissed';
                break;
            }
        case 'hire-team-coach':
            {
                const d = team(s, a.teamId);
                if (r.coaches[d.id]) throw Error('Un coach est déjà affecté');
                const name = typeof a.name === 'string' ? a.name.trim().slice(0, 40) : '';
                if (!name) throw Error('Nom requis');
                const salary = num(a.salary, 1500, 20000);
                pay(s, 'Recrutement coach ' + name, 500);
                r.coaches[d.id] = { name, skill: Math.min(92, 55 + Math.round(salary / 500)) };
                s.staff.push({ role: 'Coach', salary, divisionId: d.id });
                break;
            }
        case 'campaign-open':
            {
                const d = team(s, a.teamId);
                if (r.campaigns.some(c => c.teamId === d.id && !c.closed)) throw Error('Une campagne est déjà ouverte pour cette équipe');
                const role = one(a.role, ['Tous', ...talentProfile(d.game).roles]);
                const minAge = num(a.minAge, leagueOf(d).age, 60), maxAge = num(a.maxAge, minAge, 60), days = num(a.days, 3, 30), capacity = num(a.capacity, 3, 40), minScore = num(a.minScore, 0, 500000);
                pay(s, 'Campagne de détection ' + d.name, 250 + days * 25);
                r.campaigns.push({
                    id: 'campaign-' + (r.campaigns.length + 1),
                    teamId: d.id,
                    role,
                    minAge,
                    maxAge,
                    localOnly: a.localOnly === true,
                    minScore,
                    start: s.day,
                    end: s.day + days,
                    capacity,
                    applications: [],
                    closed: false
                });
                break;
            }
        case 'campaign-close':
            {
                const c = r.campaigns.find(c => c.id === a.campaignId && (!a.teamId || c.teamId === a.teamId));
                if (!c || !campaignPoolOpen(c)) throw Error('Campagne fermée');
                closeCampaignPool(s, c);
                break;
            }
        case 'campaign-archive':
            {
                const d = team(s, a.teamId);
                if (s.director?.status === 'unemployed') throw Error('Aucun club actif');
                const c = r.campaigns.find(c => c.id === a.campaignId && c.teamId === d.id);
                if (!c || !c.closed) throw Error('Seule une détection clôturée peut être archivée');
                closeCampaignPool(s, c);
                c.archived = true;
                break;
            }
        case 'application':
            {
                const c = r.campaigns.find(c => c.id === a.campaignId), app = c?.applications.find(x => x.playerId === a.id);
                if (!c || !campaignPoolOpen(c) || !app || !['new', 'shortlisted', 'rejected'].includes(app.status)) throw Error('Candidature indisponible');
                app.status = one(a.status, ['shortlisted', 'rejected']);
                if (app.status === 'shortlisted' && !s.shortlist.includes(app.playerId)) s.shortlist.push(app.playerId);
                break;
            }
        case 'trial-start':
            {
                const d = team(s, a.teamId), p = player(s, a.id, d), coach = coachFor(s, d);
                if (!coach) throw Error('Recrutez un coach pour encadrer le tryout');
                if (r.planning?.invitations.some(i => i.playerId === p.id && ['pending', 'accepted', 'counter'].includes(i.status))) throw Error('Une invitation est déjà en cours pour ce joueur');
                if (p.club === 'SELF' || age(s, p) < leagueOf(d).age) throw Error('Joueur indisponible ou trop jeune pour cette ligue');
                if (r.groups?.some(t => t.status === 'active' && (t.teamId === d.id || t.lineup.includes(p.id) || (!r.coaches[d.id] && !r.coaches[t.teamId])))) throw Error('Essai collectif déjà prévu');
                if (r.trials.some(t => t.playerId === p.id && t.status === 'active')) throw Error('Joueur déjà en essai');
                if (r.trials.some(t => t.teamId === d.id && t.status === 'active') || (!r.coaches[d.id] && r.trials.some(t => t.status === 'active' && !r.coaches[t.teamId]))) throw Error('Coach déjà occupé');
                const days = num(a.days, 2, 7), focus = one(a.focus, ['balanced', 'mechanics', 'teamwork', 'pressure']);
                const willingness = interest(s, p, d, { salary: p.salary * 1.25, signing: 0, promise: 'starter' }).score;
                if (willingness < 25) throw Error('Le joueur refuse de participer à un essai pour ce projet');
                if (p.club && a.permission !== true) throw Error('Demandez l’autorisation du club actuel avant un essai');
                if (p.club && willingness < 55) throw Error('Le club actuel refuse de libérer le joueur pour cet essai (simulation)');
                pay(s, 'Tryout ' + p.name, days * 100);
                r.trials.push({
                    id: 'trial-' + (r.trials.length + 1),
                    teamId: d.id,
                    playerId: p.id,
                    start: s.day,
                    days,
                    focus,
                    status: 'active',
                    coach: coach.name,
                    sessions: []
                });
                for (const c of r.campaigns.filter(c => c.teamId === d.id)) for (const app of c.applications.filter(x => x.playerId === p.id)) app.status = 'trial';
                notify(s, p.name + ' commence son tryout avec ' + coach.name);
                break;
            }
        case 'trial-cancel':
            {
                const t = r.trials.find(t => t.id === a.trialId && t.status === 'active');
                if (!t) throw Error('Essai introuvable');
                t.status = 'cancelled';
                for (const c of r.campaigns.filter(c => c.teamId === t.teamId)) for (const app of c.applications.filter(x => x.playerId === t.playerId && x.status === 'trial')) app.status = 'shortlisted';
                break;
            }
        case 'talk':
            {
                const d = team(s, a.teamId), p = player(s, a.id, d), c = conversation(s, d, p);
                if (c.lastDay === s.day) throw Error('Un échange significatif par joueur et équipe par jour');
                const topic = one(a.topic, [
                    'project',
                    'role',
                    'salary',
                    'coach',
                    'feedback',
                    'conflict',
                    'support',
                    'ambition',
                    'development',
                    'availability',
                    'language',
                    'conditions'
                ]);
                const internal = belongs(s, p, d);
                if (['feedback', 'conflict', 'support'].includes(topic) && !internal) throw Error('Discussion réservée aux membres de cette équipe');
                const coach = coachFor(s, d);
                if (topic === 'coach' && !coach) throw Error('Aucun coach disponible');
                const t = r.trials.filter(t => t.playerId === p.id && t.teamId === d.id && t.status === 'complete').at(-1);
                let response = '', delta = 0;
                const mood = p.morale;
                switch (topic) {
                    case 'project':
                        response = leagueOf(d).tier === 1 ? 'Le niveau de compétition m’intéresse. Je veux connaître vos objectifs.' : 'Je veux savoir comment le club compte progresser.';
                        if (p.personality === 'Ambitieux' || p.personality === 'Compétiteur') {
                            response += ' Mon objectif est de jouer au plus haut niveau.';
                            delta = leagueOf(d).tier === 1 ? 4 : 1;
                        } else delta = 3;
                        break;
                    case 'role':
                        response = 'Je joue principalement ' + p.role + '. ' + (p.rating >= 80 ? 'Je souhaite une place importante.' : 'Je suis prêt à gagner ma place.');
                        delta = p.personality === 'Collectif' ? 4 : 3;
                        break;
                    case 'ambition':
                        response = p.personality === 'Ambitieux' || p.rating >= 75 ? 'Je veux atteindre une ligue supérieure et jouer des compétitions relevées.' : 'Je cherche surtout un projet stable où je peux progresser.';
                        delta = 3;
                        break;
                    case 'development':
                        response = p.potential - p.rating >= 10 ? 'Je souhaite un accompagnement régulier du coach et du temps de jeu.' : 'Je souhaite un programme de travail précis et des objectifs mesurables.';
                        delta = 3;
                        break;
                    case 'availability':
                        response = p.age <= 20 ? 'Je souhaite un planning compatible avec ma formation et mes obligations personnelles.' : 'Je préfère un calendrier annoncé à l’avance et des temps de repos réguliers.';
                        delta = 2;
                        break;
                    case 'language':
                        response = p.nationality === d.country ? 'Je suis à l’aise dans la région ; la communication collective reste importante.' : 'Un accompagnement linguistique et une aide à l’intégration seraient précieux.';
                        delta = 3;
                        break;
                    case 'conditions':
                        response = p.personality === 'Collectif' ? 'La cohésion et un rôle clair sont mes priorités.' : 'Je veux des conditions de travail fiables, du matériel adapté et une perspective d’évolution.';
                        delta = 3;
                        break;
                    case 'salary':
                        response = 'Ma rémunération de référence est de ' + p.salary + ' € par mois. Le projet compte aussi.';
                        delta = 1;
                        break;
                    case 'coach':
                        response = t?.report ? t.report.coachNote : 'Je recommande de vérifier sa communication et son adaptation lors d’un essai.';
                        delta = 0;
                        break;
                    case 'feedback':
                        response = mood < 55 ? 'Je manque de confiance en ce moment.' : 'Je suis prêt à travailler les points faibles.';
                        delta = 2;
                        p.morale = clamp(mood + 3);
                        break;
                    case 'conflict':
                        response = mood < 55 ? 'Merci de prendre la situation au sérieux.' : 'Je n’ai pas de conflit majeur à signaler.';
                        delta = 2;
                        p.morale = clamp(mood + 2);
                        break;
                    case 'support':
                        response = 'Merci de prendre en compte mes conditions de travail.';
                        delta = 3;
                        p.morale = clamp(mood + 4);
                        break;
                }
                c.lastDay = s.day;
                c.trust = Math.max(-20, Math.min(20, c.trust + delta));
                c.messages.push({
                    day: s.day,
                    from: 'Direction',
                    text: {
                        ambition: 'Ambitions de carrière',
                        development: 'Plan de progression',
                        availability: 'Disponibilités et études',
                        language: 'Langue et intégration',
                        conditions: 'Conditions de travail',
                        project: 'Présenter le projet sportif',
                        role: 'Discuter du rôle',
                        salary: 'Discuter des attentes salariales',
                        coach: 'Demander l’avis du coach',
                        feedback: 'Faire un bilan individuel',
                        conflict: 'Aborder les tensions',
                        support: 'Proposer un accompagnement'
                    }[topic]
                }, { day: s.day, from: topic === 'coach' ? coach!.name : p.name, text: response });
                c.messages = c.messages.slice(-80);
                break;
            }
        case 'team-meeting':
            {
                const d = team(s, a.teamId), coach = coachFor(s, d), p = player(s, a.id, d), q = player(s, a.otherId, d);
                if (!coach || p === q || !belongs(s, p, d) || !belongs(s, q, d)) throw Error('Deux joueurs de cette équipe et un coach sont nécessaires');
                if (r.meetings.some(m => m.teamId === d.id && m.day === s.day)) throw Error('Une réunion par équipe et par jour');
                const topic = one(a.topic, ['communication', 'roles', 'mediation']);
                const compatibility = 50 + (p.residence === q.residence ? 12 : -5) + (p.morale + q.morale - 120) * .25 + coach.skill * .2 + (rng() - .5) * 35;
                const delta = compatibility >= 65 ? 3 : compatibility >= 45 ? 1 : -2;
                r.cohesion[d.id] = Math.max(-15, Math.min(15, (r.cohesion[d.id] ?? 0) + delta));
                p.morale = clamp(p.morale + delta);
                q.morale = clamp(q.morale + delta);
                r.meetings.push({
                    teamId: d.id,
                    day: s.day,
                    first: p.id,
                    second: q.id,
                    topic,
                    coach: coach.name,
                    outcome: p.name + ' : ' + (delta > 0 ? 'Je comprends mieux ses attentes.' : 'Nous devons encore trouver un accord.') + ' ' + q.name + ' : ' + (delta > 0 ? 'On va travailler ensemble.' : 'Je préfère poursuivre la discussion plus tard.') + ' ' + coach.name + ' : ' + (delta > 0 ? 'Objectifs de travail communs définis.' : 'Je propose une nouvelle médiation.'),
                    delta
                });
                break;
            }
        case 'negotiate':
            {
                const d = team(s, a.teamId), p = player(s, a.id, d);
                if (p.club === 'SELF' || age(s, p) < leagueOf(d).age) throw Error('Joueur non éligible');
                if (r.negotiations.some(n => n.teamId === d.id && n.playerId === p.id && ['pending', 'accepted'].includes(n.status))) throw Error('Une offre est déjà en cours');
                const o: Offer = {
                    salary: num(a.salary, 500, 100000),
                    months: num(a.months, 1, 48),
                    buyout: num(a.buyout, 0, 10000000),
                    signing: num(a.signing, 0, 1000000),
                    bonus: num(a.bonus, 0, 100000),
                    fee: num(a.fee, 0, 10000000),
                    promise: one(a.promise, ['none', 'starter', 'title'])
                };
                o.project = validateProject(a.project);
                o.schedule = validateSchedule(a.schedule, d);
                if (a.media) {
                    if (age(s, p) < 16) throw Error('Âge minimum média : 16 ans (simulation)');
                    o.media = validateMedia(p, a.media);
                }
                if ((p.club ? o.fee : 0) + o.signing + projectCost(o.project) > s.cash) throw Error('Budget immédiat insuffisant');
                r.negotiations.push({
                    id: 'offer-' + (r.negotiations.length + 1),
                    teamId: d.id,
                    playerId: p.id,
                    offer: o,
                    status: 'pending',
                    sent: s.day,
                    expires: s.day + 7,
                    reply: 'En attente de réponse'
                });
                break;
            }
        case 'offer-withdraw':
            {
                const n = r.negotiations.find(n => n.id === a.offerId && ['pending', 'accepted', 'counter'].includes(n.status));
                if (!n) throw Error('Offre indisponible');
                n.status = 'expired';
                n.reply = 'Offre retirée';
                break;
            }
        default:
            return false;
    }
    return true;
}
export function tickRecruitment(s: State, rng: () => number) {
    const r = s.recruitment!;
    tickGroups(s, rng);
    if (s.director?.status !== 'unemployed' && s.day % 7 === 0) {
        for (const d of r.inboundEnabled === false ? [] : s.divisions) {
            const candidates = s.players.filter(p => p.game === d.game && !p.club && age(s, p) >= Math.max(16, leagueOf(d).age) && isLocal(p, leagueOf(d)) && p.rating >= leagueOf(d).strength - 20 && p.rating <= leagueOf(d).strength + 15 && !r.inbound!.some(x => x.playerId === p.id && x.teamId === d.id));
            if (candidates.length) {
                const p = candidates[(s.day + d.id.length) % candidates.length];
                r.inbound!.push({ teamId: d.id, playerId: p.id, day: s.day, status: 'new' });
                notify(s, 'Candidature spontanée : ' + p.name + ' souhaite rejoindre ' + d.name);
            }
        }
        r.inbound = r.inbound!.filter(x => s.day - x.day <= 90 && s.players.some(p => p.id === x.playerId && !p.club) && s.divisions.some(d => d.id === x.teamId));
    }
    for (const c of r.campaigns) {
        if (c.closed) continue;
        const d = team(s, c.teamId);
        const known = new Set(c.applications.map(a => a.playerId));
        const candidates = s.players.filter(p => p.game === d.game && !p.club && !known.has(p.id) && age(s, p) >= Math.max(c.minAge, leagueOf(d).age) && age(s, p) <= c.maxAge && (c.role === 'Tous' || p.role === c.role) && (!c.localOnly || isLocal(p, leagueOf(d))) && (p.ladder?.score ?? 0) >= c.minScore);
        for (let i = 0; i < Math.min(3, c.capacity - c.applications.length) && candidates.length; i++) {
            const p = candidates.splice(Math.floor(rng() * candidates.length), 1)[0];
            if (interest(s, p, d, { salary: p.salary, signing: 0, promise: 'starter' }).score < 30) continue;
            c.applications.push({
                playerId: p.id,
                day: s.day,
                status: 'new',
                motivation: p.rating >= 75 ? 'Cherche un projet compétitif ambitieux' : 'Souhaite obtenir une première opportunité compétitive'
            });
        }
        if (s.day >= c.end || c.applications.length >= c.capacity) {
            c.closed = true;
            c.poolClosed = false;
            notify(s, 'Détection terminée : ' + d.name + ' · ' + c.applications.length + ' candidatures');
        }
    }
    for (const t of r.trials) {
        if (t.status !== 'active') continue;
        const d = team(s, t.teamId), p = player(s, t.playerId, d);
        if (p.club === 'SELF') {
            t.status = 'cancelled';
            continue;
        }
        const noise = () => Math.round((rng() - .5) * 24);
        const coach = coachFor(s, d);
        const peers = s.players.filter(x => belongs(s, x, d));
        const avg = peers.length ? peers.reduce((sum, x) => sum + x.rating, 0) / peers.length : leagueOf(d).strength;
        const mechanics = clamp(p.rating + noise() + (t.focus === 'mechanics' ? 4 : 0)), teamwork = clamp(74 - Math.abs(avg - p.rating) * .45 + (p.residence === leagueOf(d).region ? 5 : -5) + (p.personality === 'Collectif' ? 6 : p.personality === 'Réservé' ? -4 : 0) + noise() + (t.focus === 'teamwork' ? 4 : 0)), adaptation = clamp((p.potential + p.rating) / 2 + noise() + (coach?.skill ?? 60) * .08 - 5), pressure = clamp(p.rating * .65 + p.morale * .35 + noise() + (t.focus === 'pressure' ? 4 : 0));
        t.sessions.push({ day: s.day, mechanics, teamwork, adaptation, pressure });
        if (t.sessions.length >= t.days) {
            const mean = (k: 'mechanics' | 'teamwork' | 'adaptation' | 'pressure') => t.sessions.reduce((a, x) => a + x[k], 0) / t.sessions.length;
            const score = clamp((mean('mechanics') + mean('teamwork') + mean('adaptation') + mean('pressure')) / 4), fit = clamp(mean('teamwork') * .7 + mean('adaptation') * .3);
            const recommendation = score >= leagueOf(d).strength && fit >= 65 ? 'Recrutement recommandé' : score >= leagueOf(d).strength - 12 ? 'À approfondir' : 'Recrutement déconseillé';
            t.report = {
                score,
                fit,
                recommendation,
                peers: peers.length ? fit >= 65 ? 'Les titulaires apprécient son intégration.' : 'Les titulaires signalent des difficultés de coordination.' : 'Aucun titulaire : cohésion évaluée en simulation, sans avis de coéquipiers.',
                coachNote: t.coach + ' : ' + recommendation + '. ' + (mean('pressure') < 65 ? 'Travailler la gestion de la pression.' : 'Bonne tenue sous pression.')
            };
            t.status = 'complete';
            notify(s, 'Rapport de tryout disponible : ' + p.name);
        }
    }
    for (const n of r.negotiations) {
        if (['accepted', 'counter', 'pending'].includes(n.status) && s.day > n.expires) {
            n.status = 'expired';
            n.reply = 'Offre expirée';
            continue;
        }
        if (n.status !== 'pending' || s.day < n.sent + 2) continue;
        const d = team(s, n.teamId), p = player(s, n.playerId, d);
        if (p.club === 'SELF' || age(s, p) < leagueOf(d).age) {
            n.status = 'refused';
            n.reply = 'Le joueur n’est plus disponible';
            continue;
        }
        const report = interest(s, p, d, n.offer);
        const rival = competingOffer(s, p);
        const minFee = p.club && !transferApproval(s, p, n.offer.fee) ? Math.ceil(p.buyout * .85) : 0;
        if (report.accepted && n.offer.fee >= minFee && (!rival || n.offer.salary >= rival.salary * .85)) {
            n.status = 'accepted';
            n.reply = 'Accord de principe du joueur et du club. Signature à confirmer.';
        } else if (report.score >= 25) {
            n.status = 'counter';
            n.counter = {
                ...n.offer,
                salary: Math.min(100000, Math.max(p.salary, rival?.salary ?? 0, Math.ceil(n.offer.salary * (report.accepted ? 1 : 1.25) / 100) * 100)),
                fee: Math.max(n.offer.fee, minFee)
            };
            n.reply = n.offer.fee < minFee ? 'Le club demande une indemnité supérieure.' : 'Le joueur demande de meilleures conditions.';
        } else {
            n.status = 'refused';
            n.reply = 'Le joueur refuse le projet sportif.';
        }
        notify(s, 'Négociation ' + p.name + ' : ' + n.reply);
    }
    if (r.planning && (r.planning.enabled || r.planning.invitations.length || s.careerOptions?.preseasonStart)) tickPlanning(s, rng, a => {
        recruitmentAction(s, a, rng);
    });
}
