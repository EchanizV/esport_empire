import { disciplines, type State, type Division, type Player } from './engine';
import { age, leagueOf, interest } from './ecosystem';
import { belongs, talentProfile } from './talent';
import { coachFor } from './recruitment';
import { queueMessage } from './messages';
export type GroupReport = {
    playerId: string;
    score: number;
    fit: number;
    mechanics: number;
    adaptation: number;
    recommendation: string;
    peers: {
        id: string;
        name: string;
        note: string
    }[]
};
export type GroupTrial = {
    id: string;
    teamId: string;
    lineup: string[];
    candidates: string[];
    opponentId: string;
    opponentName: string;
    coach: string;
    start: number;
    days: number;
    status: 'active' | 'complete' | 'cancelled';
    sessions: {
        day: number;
        home: number;
        away: number;
        ratings: {
            playerId: string;
            mechanics: number;
            fit: number;
            adaptation: number
        }[]
    }[];
    reports: GroupReport[];
    reason?: string
};
const clamp = (v: number) => Math.round(Math.max(0, Math.min(100, v)));
export function groupEligible(s: State, d: Division, p: Player) {
    return p.game === d.game && age(s, p) >= Math.max(16, leagueOf(d).age) && (p.club === '' || belongs(s, p, d) && p.until > s.day);
}
export function groupOpponents(s: State, d: Division) {
    const size = disciplines.find(g => g.id === d.game)?.size ?? 1;
    const byClub = new Map<string, Player[]>();
    for (const p of s.players) if (p.club && p.game === d.game && p.until > s.day) {
        const list = byClub.get(p.club) ?? [];
        list.push(p);
        byClub.set(p.club, list);
    }
    return (s.world?.clubs ?? []).filter(c => c.active && c.game === d.game && c.id !== 'SELF').map(c => ({
        id: c.id,
        name: c.name,
        league: c.league,
        roster: (byClub.get(c.id) ?? []).sort((a, b) => b.rating - a.rating).slice(0, size)
    })).filter(c => c.roster.length === size).sort((a, b) => Math.abs(a.roster.reduce((n, p) => n + p.rating, 0) / size - leagueOf(d).strength) - Math.abs(b.roster.reduce((n, p) => n + p.rating, 0) / size - leagueOf(d).strength)).map(({ roster, ...c }) => ({ ...c, rating: Math.round(roster.reduce((n, p) => n + p.rating, 0) / size) }));
}
function apps(s: State, t: GroupTrial, status: 'trial' | 'shortlisted') {
    for (const c of s.recruitment!.campaigns.filter(c => c.teamId === t.teamId)) for (const a of c.applications) if (t.candidates.includes(a.playerId) && a.status !== 'signed' && a.status !== 'rejected') a.status = status;
}
export function groupAction(s: State, a: any) {
    if (!['group-select', 'group-start', 'group-cancel'].includes(a.type)) return false;
    const r = s.recruitment!, d = s.divisions.find(d => d.id === a.teamId);
    if (!d || s.director?.status === 'unemployed') throw Error('Équipe indisponible');
    const selected = r.groupSelection![d.id] ??= [];
    const size = disciplines.find(g => g.id === d.game)?.size ?? 1;
    if (a.type === 'group-select') {
        const p = s.players.find(p => p.id === a.id);
        if (!p) throw Error('Joueur inconnu');
        if (selected.includes(p.id)) {
            r.groupSelection![d.id] = selected.filter(x => x !== p.id);
            return true;
        }
        if (!groupEligible(s, d, p)) throw Error('Joueur indisponible pour le tryout');
        if (selected.length >= size) throw Error('Composition complète : retirez un joueur');
        selected.push(p.id);
        r.groupSelection![d.id] = selected;
        for (const c of r.campaigns.filter(c => c.teamId === d.id)) for (const app of c.applications) if (app.playerId === p.id && app.status === 'new') app.status = 'shortlisted';
        return true;
    }
    if (a.type === 'group-cancel') {
        const t = r.groups!.find(t => t.id === a.groupId && t.teamId === d.id && t.status === 'active');
        if (!t) throw Error('Essai introuvable');
        t.status = 'cancelled';
        t.reason = 'Annulé par la direction';
        apps(s, t, 'shortlisted');
        return true;
    }
    const coach = coachFor(s, d);
    if (!coach) throw Error('Un coach est nécessaire');
    if (r.groups!.some(t => t.status === 'active' && (t.teamId === d.id || t.lineup.some(id => selected.includes(id)) || (!r.coaches[d.id] && !r.coaches[t.teamId]))) || r.trials.some(t => t.status === 'active' && (t.teamId === d.id || selected.includes(t.playerId) || (!r.coaches[d.id] && !r.coaches[t.teamId])))) throw Error('Un essai mobilise déjà le coach ou un joueur');
    if (selected.length !== size || new Set(selected).size !== size) throw Error('Sélectionnez une composition complète');
    const ps = selected.map(id => s.players.find(p => p.id === id));
    if (ps.some(p => !p || !groupEligible(s, d, p))) throw Error('Composition devenue indisponible');
    const players = ps as Player[];
    const roles = talentProfile(d.game).roles;
    if (d.game === '0' && roles.some(role => !players.some(p => p.role === role))) throw Error('League of Legends : un joueur par poste est requis');
    const candidates = players.filter(p => !p.club);
    if (r.planning?.invitations.some(i => selected.includes(i.playerId) && ['pending', 'accepted', 'counter'].includes(i.status))) throw Error('Une invitation individuelle est déjà en cours pour un candidat');
    if (!candidates.length) throw Error('Sélectionnez au moins un candidat libre');
    if (candidates.some(p => interest(s, p, d, { salary: p.salary * 1.25, signing: 0, promise: 'starter' }).score < 25)) throw Error('Un candidat refuse le projet');
    const opponent = groupOpponents(s, d).find(c => c.id === a.opponentId);
    if (!opponent) throw Error('Adversaire indisponible');
    if (!Number.isInteger(a.days) || a.days < 1 || a.days > 3) throw Error('Durée de 1 à 3 jours');
    const cost = 100 * a.days;
    if (s.cash < cost) throw Error('Trésorerie insuffisante');
    s.cash -= cost;
    s.ledger.unshift({ day: s.day, label: 'Tryout collectif ' + d.name, amount: -cost });
    const t: GroupTrial = {
        id: 'group-' + (r.groups!.length + 1),
        teamId: d.id,
        lineup: [...selected],
        candidates: candidates.map(p => p.id),
        opponentId: opponent.id,
        opponentName: opponent.name,
        coach: coach.name,
        start: s.day,
        days: a.days,
        status: 'active',
        sessions: [],
        reports: []
    };
    r.groups!.push(t);
    apps(s, t, 'trial');
    return true;
}
export function tickGroups(s: State, rng: () => number) {
    for (const t of s.recruitment!.groups ?? []) {
        if (t.status !== 'active' || s.day <= t.start) continue;
        const d = s.divisions.find(d => d.id === t.teamId);
        const ps = t.lineup.map(id => s.players.find(p => p.id === id));
        const opponent = d && groupOpponents(s, d).find(c => c.id === t.opponentId);
        if (!d || !opponent || !coachFor(s, d) || ps.some(p => !p || !groupEligible(s, d, p))) {
            t.status = 'cancelled';
            t.reason = 'Composition, coach ou adversaire devenu indisponible';
            apps(s, t, 'shortlisted');
            queueMessage(s, 'Tryout annulé : ' + t.id, { kind: 'tryout', teamId: t.teamId, club: t.coach, league: 'Essai collectif annulé', reply: t.reason });
            continue;
        }
        const players = ps as Player[], avg = players.reduce((n, p) => n + p.rating, 0) / players.length;
        const ratings = players.map(p => ({
            playerId: p.id,
            mechanics: clamp(p.rating + (rng() - .5) * 24),
            fit: clamp(72 - Math.abs(avg - p.rating) * .45 + (p.personality === 'Collectif' ? 8 : 0) + (p.nationality === d.country ? 5 : -5) + (rng() - .5) * 24),
            adaptation: clamp((p.potential + p.rating) / 2 + (rng() - .5) * 20)
        }));
        let home = 0, away = 0;
        const strength = ratings.reduce((n, p) => n + p.mechanics * .75 + p.fit * .25, 0) / ratings.length;
        while (home < 2 && away < 2) {
            if (rng() < Math.max(.15, Math.min(.85, .5 + (strength - opponent.rating) / 130))) home++;
            else away++;
        }
        t.sessions.push({ day: s.day, home, away, ratings });
        if (t.sessions.length < t.days) continue;
        t.status = 'complete';
        apps(s, t, 'shortlisted');
        const peers = players.filter(p => belongs(s, p, d) && !t.candidates.includes(p.id));
        for (const p of players.filter(p => t.candidates.includes(p.id))) {
            const rows = t.sessions.flatMap(x => x.ratings.filter(x => x.playerId === p.id));
            const mean = (key: 'mechanics' | 'fit' | 'adaptation') => clamp(rows.reduce((n, x) => n + x[key], 0) / rows.length);
            const fit = mean('fit'), mechanics = mean('mechanics'), adaptation = mean('adaptation'), score = clamp((fit + mechanics + adaptation) / 3);
            t.reports.push({
                playerId: p.id,
                score,
                fit,
                mechanics,
                adaptation,
                recommendation: score >= leagueOf(d).strength && fit >= 65 ? 'Recrutement recommandé' : score >= leagueOf(d).strength - 12 ? 'À approfondir' : 'Recrutement déconseillé',
                peers: peers.map(q => ({
                    id: q.id,
                    name: q.name,
                    note: fit + (q.personality === 'Collectif' ? 5 : 0) >= 65 ? 'Bonne coordination, je souhaite poursuivre les essais.' : 'Nous devons encore travailler notre communication.'
                }))
            });
        }
        const results = t.sessions.map(x => `${x.home}-${x.away}`).join(' / ');
        queueMessage(s, 'Rapport collectif ' + t.id + ' : ' + t.opponentName, {
            kind: 'tryout',
            teamId: t.teamId,
            club: t.coach,
            league: 'Rapport de tryout collectif',
            reply: `Adversaire : ${t.opponentName}\nRésultats : ${results}\n\n` + t.reports.map(r => `${s.players.find(p => p.id === r.playerId)?.name} : ${r.score}/100, cohésion ${r.fit}/100 — ${r.recommendation}`).join('\n') + '\n\nOuvrez Détections & essais pour proposer un contrat.'
        });
        for (const peer of peers) queueMessage(s, 'Retour de ' + peer.name + ' : ' + t.id, {
            kind: 'tryout',
            teamId: t.teamId,
            club: peer.name,
            league: 'Avis sur les candidats',
            reply: t.reports.map(r => `${s.players.find(p => p.id === r.playerId)?.name} : ${r.peers.find(x => x.id === peer.id)?.note}`).join('\n')
        });
    }
}
