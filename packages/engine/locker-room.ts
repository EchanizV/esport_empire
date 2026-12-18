import type { State, Division, Player } from './engine';
import { belongs } from './talent';
import { coachFor } from './recruitment';
import { staffSkill } from './staff';
import { languageFit, relation } from './world';
import { fatigue } from './community';
import { queueMessage } from './messages';

export const lockerPolicy = { reviewDays: 7, meetingCooldown: 14, requestWeeks: 3, friendship: 75, rivalry: 30 };
export type Traits = {
    ambition: number;
    ego: number;
    professionalism: number;
    leadership: number;
    adaptability: number;
    teamwork: number
};
export type LockerMember = {
    teamId: string;
    joined: number;
    lastReview: number;
    lastMeeting: number;
    coachTrust: number;
    integration: number;
    playingTime: number;
    dissatisfaction: number;
    games: number;
    appearances: number;
    concern: string;
    weeks: number;
    promiseUntil: number;
    promiseGames: number;
    promiseAppearances: number
};
export type LockerRoom = {
    members: Record<string, LockerMember>;
    meetings: {
        day: number;
        teamId: string;
        playerId: string;
        topic: string;
        outcome: string;
        delta: number
    }[];
    lastTeamMeeting: Record<string, number>
};
const clamp = (n: number) => Math.round(Math.max(0, Math.min(100, n)));
function hash(s: string) {
    let h = 2166136261;
    for (const c of s) {
        h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    }
    return h >>> 0;
}
export function personalityTraits(p: Player): Traits {
    const val = (k: string) => 30 + hash(p.id + ':' + k) % 51;
    return {
        ambition: clamp(val('ambition') + (p.personality === 'Ambitieux' ? 18 : 0)),
        ego: val('ego'),
        professionalism: clamp(val('professionalism') + (p.personality === 'Travailleur' ? 15 : 0)),
        leadership: val('leadership'),
        adaptability: val('adaptability'),
        teamwork: clamp(val('teamwork') + (p.personality === 'Collectif' ? 20 : 0))
    };
}
const fresh = (s: State, d: Division, p: Player): LockerMember => ({
    teamId: d.id,
    joined: s.day,
    lastReview: s.day,
    lastMeeting: -100,
    coachTrust: 65,
    integration: clamp(35 + languageFit(p, d) * .5),
    playingTime: 70,
    dissatisfaction: 20,
    games: 0,
    appearances: 0,
    concern: '',
    weeks: 0,
    promiseUntil: 0,
    promiseGames: 0,
    promiseAppearances: 0
});
export function setupLocker(s: State) {
    s.locker ??= { members: {}, meetings: [], lastTeamMeeting: {} };
    const active = new Set<string>();
    for (const d of s.divisions) {
        const roster = s.players.filter(p => belongs(s, p, d));
        for (const p of roster) {
            active.add(p.id);
            const m = s.locker.members[p.id];
            if (!m || m.teamId !== d.id) s.locker.members[p.id] = fresh(s, d, p);
        }
        if (s.world) for (let i = 0; i < roster.length; i++)for (let j = i + 1; j < roster.length; j++) {
            const r = relation(s, d, roster[i], roster[j]);
            r.teamId = d.id;
            r.kind = r.score >= 75 ? 'amitié' : r.score <= 30 ? 'rivalité' : 'neutre';
        }
        if (s.world?.leaders[d.id] && !roster.some(p => p.id === s.world!.leaders[d.id])) delete s.world.leaders[d.id];
    }
    for (const id of Object.keys(s.locker.members)) if (!active.has(id)) delete s.locker.members[id];
    for (const x of s.world?.requests ?? []) {
        if (['open', 'listed'].includes(x.status) && s.locker.members[x.playerId]?.teamId !== x.teamId) x.status = 'closed';
    }
}
export function lockerView(s: State, d: Division) {
    const roster = s.players.filter(p => belongs(s, p, d));
    const ids = new Set(roster.map(p => p.id));
    const relations = Object.values(s.world?.relations ?? {}).filter(x => x.teamId === d.id && ids.has(x.a) && ids.has(x.b));
    const members = roster.map(p => ({
        player: p,
        traits: personalityTraits(p),
        member: s.locker?.members[p.id] ?? fresh(s, d, p),
        captain: s.world?.leaders[d.id] === p.id,
        influence: clamp(personalityTraits(p).leadership * .65 + p.rating * .25 + (s.world?.leaders[d.id] === p.id ? 10 : 0))
    }));
    const seen = new Set<string>();
    const groups: string[][] = [];
    for (const p of roster) {
        if (seen.has(p.id)) continue;
        const group = [p.id];
        seen.add(p.id);
        for (let i = 0; i < group.length; i++)for (const r of relations.filter(r => r.score >= lockerPolicy.friendship && (r.a === group[i] || r.b === group[i]))) {
            const other = r.a === group[i] ? r.b : r.a;
            if (!seen.has(other)) {
                seen.add(other);
                group.push(other);
            }
        }
        if (group.length > 1) groups.push(group);
    }
    const average = (f: (m: typeof members[number]) => number) => members.length ? Math.round(members.reduce((n, m) => n + f(m), 0) / members.length) : null;
    return {
        members,
        relations,
        groups,
        morale: average(m => m.player.morale),
        integration: average(m => m.member.integration),
        coachTrust: coachFor(s, d) ? average(m => m.member.coachTrust) : null,
        cohesion: s.recruitment?.cohesion[d.id] ?? 0,
        meetings: (s.locker?.meetings ?? []).filter(m => m.teamId === d.id).slice(-12).reverse(),
        requests: (s.world?.requests ?? []).filter(x => x.teamId === d.id && ids.has(x.playerId) && x.status === 'open')
    };
}
function notify(s: State, d: Division, text: string) {
    queueMessage(s, 'Vestiaire : ' + text, { kind: 'locker', club: s.name, league: d.name, teamId: d.id, reply: text });
}
export function tickLocker(s: State) {
    setupLocker(s);
    for (const d of s.divisions) {
        const roster = s.players.filter(p => belongs(s, p, d)), coach = coachFor(s, d), manager = staffSkill(s, 'Team manager', d.id);
        for (const p of roster) {
            const m = s.locker!.members[p.id];
            if (s.day - m.lastReview < lockerPolicy.reviewDays) continue;
            const t = personalityTraits(p);
            const matches = (s.season?.matches ?? []).filter(x => x.day > m.lastReview && x.day >= m.joined && x.day <= s.day && x.status === 'played' && (x.home === d.id || x.away === d.id) && x.players.some(y => y.team === d.id));
            const apps = matches.filter(x => x.players.some(y => y.id === p.id && y.team === d.id)).length;
            const wins = matches.filter(x => x.home === d.id ? x.score[0] > x.score[1] : x.score[1] > x.score[0]).length;
            m.lastReview = s.day;
            m.games += matches.length;
            m.appearances += apps;
            const peers = roster.filter(x => x.id !== p.id);
            const similar = peers.some(x => x.nationality === p.nationality);
            m.integration = clamp(m.integration + 1 + (similar ? 1 : 0) + Math.floor(t.adaptability / 40) + Math.floor(manager / 40));
            if (coach) m.coachTrust = clamp(m.coachTrust + (coach.skill - 60) / 15 + (t.professionalism - 50) / 30 + (matches.length ? (wins / matches.length - .5) * 4 : 0));
            if (matches.length) {
                const target = p.promise === 'starter' ? 1 : t.ambition >= 65 ? .65 : .35;
                const share = apps / matches.length;
                m.playingTime = clamp(m.playingTime + (share >= target ? 7 : -12));
            }
            if (m.promiseUntil) {
                const promised = matches.filter(x => x.day > m.promiseUntil - 28 && x.day <= m.promiseUntil);
                m.promiseGames += promised.length;
                m.promiseAppearances += promised.filter(x => x.players.some(y => y.id === p.id && y.team === d.id)).length;
                if (s.day >= m.promiseUntil) {
                    if (m.promiseGames > 0) {
                        const met = m.promiseAppearances / m.promiseGames >= .6;
                        m.playingTime = clamp(m.playingTime + (met ? 15 : -20));
                        p.morale = clamp(p.morale + (met ? 5 : -9));
                        notify(s, d, `${p.name} : engagement de temps de jeu ${met ? 'respecté' : 'non respecté'}.`);
                    } else notify(s, d, `${p.name} : engagement non évalué (aucune rencontre avec statistiques individuelles).`);
                    m.promiseUntil = 0;
                    m.promiseGames = 0;
                    m.promiseAppearances = 0;
                }
            }
            for (const peer of peers.filter(q => q.id > p.id)) {
                const r = relation(s, d, p, peer), u = personalityTraits(peer);
                r.score = clamp(r.score + Math.round((t.teamwork + u.teamwork - 110) / 30 - (p.role === peer.role && t.ego + u.ego > 125 ? 2 : 0)));
                r.kind = r.score >= 75 ? 'amitié' : r.score <= 30 ? 'rivalité' : 'neutre';
            }
            const rivals = Object.values(s.world?.relations ?? {}).filter(x => x.teamId === d.id && x.score <= lockerPolicy.rivalry && ((x.a === p.id && peers.some(q => q.id === x.b)) || (x.b === p.id && peers.some(q => q.id === x.a)))).length;
            const reasons = [
                { text: 'Temps de jeu insuffisant', value: 100 - m.playingTime },
                { text: 'Difficultés d’intégration', value: 100 - m.integration },
                { text: 'Relation difficile avec le coach', value: coach ? 100 - m.coachTrust : 0 },
                { text: 'Tensions avec les coéquipiers', value: Math.min(90, rivals * 30) },
                { text: 'Fatigue excessive', value: fatigue(s, p) },
                {
                    text: 'Ambition sportive non satisfaite',
                    value: matches.length >= 2 && wins / matches.length < .35 && t.ambition >= 65 ? 65 : 0
                }
            ].sort((a, b) => b.value - a.value);
            const main = reasons[0];
            m.dissatisfaction = clamp(m.dissatisfaction + (main.value >= 60 ? 10 : main.value >= 45 ? 2 : -7));
            const previous = m.concern;
            m.concern = m.dissatisfaction >= 55 ? main.text : '';
            if (m.concern) {
                m.weeks++;
                p.morale = clamp(p.morale - (m.dissatisfaction >= 75 ? 3 : 1));
                if (!previous) notify(s, d, `${p.name} (${d.name}) : ${m.concern}. Un entretien est conseillé.`);
            } else m.weeks = 0;
            if (m.weeks >= lockerPolicy.requestWeeks && m.dissatisfaction >= 75 && !s.world!.requests.some(x => x.playerId === p.id && x.teamId === d.id && ['open', 'listed'].includes(x.status))) {
                const recent = s.world!.requests.some(x => x.playerId === p.id && x.teamId === d.id && s.day - x.day < 28);
                if (!recent) {
                    s.world!.requests.push({ playerId: p.id, teamId: d.id, day: s.day, status: 'open', reason: m.concern });
                    notify(s, d, `${p.name} (${d.name}) demande à quitter l'équipe : ${m.concern}.`);
                }
            }
        }
    }
}
export function lockerAction(s: State, a: any) {
    if (!['locker-talk', 'locker-meeting'].includes(a.type)) return false;
    const d = s.divisions.find(d => d.id === a.teamId);
    if (!d) throw Error('Équipe inconnue');
    setupLocker(s);
    const coach = coachFor(s, d);
    if (a.type === 'locker-meeting') {
        if (!coach) throw Error('Un coach est nécessaire');
        if (s.day - (s.locker!.lastTeamMeeting[d.id] ?? -100) < lockerPolicy.meetingCooldown) throw Error('Une réunion collective tous les 14 jours');
        const roster = s.players.filter(p => belongs(s, p, d));
        if (roster.length < 2) throw Error('Deux joueurs minimum');
        s.locker!.lastTeamMeeting[d.id] = s.day;
        const ids = new Set(roster.map(p => p.id));
        const delta = coach.skill >= 75 ? 5 : 3;
        for (const x of Object.values(s.world!.relations)) if (x.teamId === d.id && ids.has(x.a) && ids.has(x.b)) {
            x.score = clamp(x.score + delta);
            x.kind = x.score >= 75 ? 'amitié' : x.score <= 30 ? 'rivalité' : 'neutre';
        }
        for (const p of roster) {
            p.morale = clamp(p.morale + 2);
            s.locker!.members[p.id].coachTrust = clamp(s.locker!.members[p.id].coachTrust + delta);
        }
        s.recruitment!.cohesion[d.id] = Math.min(15, (s.recruitment!.cohesion[d.id] ?? 0) + 2);
        s.locker!.meetings.push({
            day: s.day,
            teamId: d.id,
            playerId: '',
            topic: 'Réunion collective',
            outcome: 'Objectifs communs et communication travaillés.',
            delta
        });
        notify(s, d, d.name + ' : réunion collective avec ' + coach.name);
        return true;
    }
    const p = s.players.find(p => p.id === a.id && belongs(s, p, d));
    if (!p) throw Error('Joueur hors effectif');
    const m = s.locker!.members[p.id], t = personalityTraits(p);
    if (s.day - m.lastMeeting < lockerPolicy.meetingCooldown) throw Error('Un entretien individuel tous les 14 jours');
    let outcome = '', delta = 0;
    switch (a.topic) {
        case 'support':
            delta = 5 + Math.floor(staffSkill(s, 'Préparateur mental', d.id) / 25);
            m.integration = clamp(m.integration + delta);
            outcome = 'Accompagnement et intégration renforcés.';
            break;
        case 'coach':
            if (!coach) throw Error('Un coach est nécessaire');
            delta = coach.skill >= 70 ? 7 : 3;
            m.coachTrust = clamp(m.coachTrust + delta);
            outcome = 'Objectifs de travail clarifiés avec le coach.';
            break;
        case 'challenge':
            delta = t.professionalism >= 65 ? 5 : -3;
            outcome = delta > 0 ? 'Le joueur accepte le défi.' : 'Le joueur ressent une pression supplémentaire.';
            break;
        case 'minutes':
            if (m.promiseUntil) throw Error('Un engagement est déjà en cours');
            m.promiseUntil = s.day + 28;
            m.promiseGames = 0;
            m.promiseAppearances = 0;
            delta = 3;
            outcome = 'Engagement : jouer au moins 60 % des rencontres enregistrées pendant 28 jours.';
            break;
        default:
            throw Error('Sujet invalide');
    }
    m.lastMeeting = s.day;
    p.morale = clamp(p.morale + delta);
    m.dissatisfaction = clamp(m.dissatisfaction - delta);
    s.locker!.meetings.push({ day: s.day, teamId: d.id, playerId: p.id, topic: a.topic, outcome, delta });
    notify(s, d, p.name + ' : ' + outcome);
    return true;
}
export function lockerMatchBonus(s: State, d: Division, players: Player[]) {
    const ms = players.map(p => s.locker?.members[p.id]).filter((m): m is LockerMember => !!m && m.teamId === d.id && m.lastReview > m.joined);
    if (!ms.length) return 0;
    return Math.max(-3, Math.min(2, ms.reduce((n, m) => n + (m.integration - 70) * .025 + (m.coachTrust - 65) * .02 - m.dissatisfaction * .025, 0) / ms.length));
}
