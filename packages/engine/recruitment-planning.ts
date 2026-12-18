import type { State, Player, Division } from './engine';
import { age, interest, leagueOf, isLocal } from './ecosystem';
import { belongs } from './talent';
import { coachFor } from './recruitment';
import { queueMessage } from './messages';
export type Invitation = {
    id: string;
    teamId: string;
    playerId: string;
    sent: number;
    date: number;
    days: number;
    focus: string;
    permission: boolean;
    status: 'pending' | 'accepted' | 'counter' | 'refused' | 'cancelled' | 'started';
    reply: string
};
export type Recommendation = {
    id: string;
    teamId: string;
    playerId: string;
    day: number;
    sender: string;
    reason: string;
    status: 'new' | 'retained' | 'dismissed'
};
export type Planning = {
    enabled?: boolean;
    invitations: Invitation[];
    recommendations: Recommendation[]
};
export function planning(s: State): Planning {
    return s.recruitment!.planning ??= { invitations: [], recommendations: [] };
}
const live = (i: Invitation) => ['pending', 'accepted', 'counter'].includes(i.status);
const int = (x: unknown, min: number, max: number) => {
    if (typeof x !== 'number' || !Number.isInteger(x) || x < min || x > max) throw Error('Valeur invalide');
    return x;
};
const mail = (s: State, teamId: string, sender: string, subject: string, reply: string) => queueMessage(s, subject, { kind: 'tryout', teamId, club: sender, league: subject, reply });
export function planningAction(s: State, a: any): boolean {
    if (!['invite-trial', 'invite-confirm', 'invite-cancel', 'recommendation-review'].includes(a.type)) return false;
    const x = planning(s), d = s.divisions.find(d => d.id === a.teamId);
    if (!d || s.director?.status === 'unemployed') throw Error('Équipe indisponible');
    if (a.type === 'recommendation-review') {
        const r = x.recommendations.find(r => r.id === a.recommendationId && r.teamId === d.id && r.status === 'new');
        if (!r || !['retained', 'dismissed'].includes(a.status)) throw Error('Recommandation indisponible');
        if (a.status === 'retained') {
            const p = s.players.find(p => p.id === r.playerId && !p.club && p.game === d.game);
            if (!p) throw Error('Joueur indisponible');
            if (!s.shortlist.includes(p.id)) s.shortlist.push(p.id);
        }
        r.status = a.status;
        return true;
    }
    if (a.type === 'invite-confirm' || a.type === 'invite-cancel') {
        const i = x.invitations.find(i => i.id === a.invitationId && i.teamId === d.id && live(i));
        if (!i) throw Error('Invitation indisponible');
        if (a.type === 'invite-cancel') {
            i.status = 'cancelled';
            i.reply = 'Invitation annulée';
            return true;
        }
        if (i.status !== 'counter' || i.date <= s.day) throw Error('Contre-date indisponible');
        i.status = 'accepted';
        i.reply = 'Nouvelle date confirmée';
        return true;
    }
    const p = s.players.find(p => p.id === a.id && p.game === d.game);
    if (!p || p.club === 'SELF' || age(s, p) < Math.max(16, leagueOf(d).age) || !coachFor(s, d)) throw Error('Joueur ou coach indisponible');
    if (p.club && a.permission !== true) throw Error('Autorisation du club nécessaire');
    if (x.invitations.some(i => i.playerId === p.id && live(i)) || s.recruitment!.trials.some(t => t.playerId === p.id && t.status === 'active') || s.recruitment!.groups?.some(g => g.lineup.includes(p.id) && g.status === 'active')) throw Error('Un rendez-vous existe déjà pour ce joueur');
    const date = s.day + int(a.delay, 2, 30), days = int(a.days, 2, 7);
    if (!['balanced', 'mechanics', 'teamwork', 'pressure'].includes(a.focus)) throw Error('Priorité invalide');
    x.invitations.push({
        id: 'invitation-' + (x.invitations.length + 1),
        teamId: d.id,
        playerId: p.id,
        sent: s.day,
        date,
        days,
        focus: a.focus,
        permission: a.permission === true,
        status: 'pending',
        reply: 'En attente de réponse'
    });
    return true;
}
export function tickPlanning(s: State, rng: () => number, start: (a: any) => void) {
    const x = planning(s);
    for (const i of x.invitations.filter(live)) {
        const p = s.players.find(p => p.id === i.playerId), d = s.divisions.find(d => d.id === i.teamId);
        if (!p || !d || p.club === 'SELF' || age(s, p) < Math.max(16, leagueOf(d).age) || s.director?.status === 'unemployed') {
            i.status = 'cancelled';
            i.reply = 'Joueur ou équipe indisponible';
            continue;
        }
        if (i.status === 'pending' && s.day > i.sent) {
            const score = interest(s, p, d, { salary: p.salary * 1.25, signing: 0, promise: 'starter' }).score;
            const r = rng();
            if (score < 25 || (p.club && score < 55) || r < .12) {
                i.status = 'refused';
                i.reply = 'Je ne souhaite pas participer à cet essai actuellement.';
            } else if (r < .38) {
                i.status = 'counter';
                i.date += 2;
                i.reply = 'Je suis disponible deux jours plus tard. Pouvez-vous confirmer ?';
            } else {
                i.status = 'accepted';
                i.reply = 'Je confirme ma présence au tryout.';
            }
            mail(s, d.id, p.name, 'Réponse à votre invitation — ' + p.name, i.reply);
        }
        if (i.status === 'counter' && s.day >= i.date) {
            i.status = 'cancelled';
            i.reply = 'Contre-date expirée';
            mail(s, d.id, p.name, 'Invitation expirée — ' + p.name, i.reply);
        }
        if (i.status === 'accepted' && s.day >= i.date) {
            try {
                i.status = 'started';
                start({ type: 'trial-start', teamId: d.id, id: p.id, days: i.days, focus: i.focus, permission: i.permission });
                i.status = 'started';
                i.reply = 'Essai démarré';
            } catch (e) {
                i.status = 'cancelled';
                i.reply = e instanceof Error ? e.message : 'Essai indisponible';
                mail(s, d.id, p.name, 'Essai non démarré — ' + p.name, i.reply);
            }
        }
    }
    if (s.day % 7 !== 0 || s.director?.status === 'unemployed') return;
    for (const d of s.divisions) {
        const coach = coachFor(s, d), peer = s.players.find(p => belongs(s, p, d));
        if (!coach && !peer) continue;
        const senders = [...(coach ? [{ name: coach.name, role: 'coach' }] : []), ...(peer ? [{ name: peer.name, role: 'player' }] : [])];
        for (const sender of senders) {
            const pool = s.players.filter(p => p.game === d.game && !p.club && age(s, p) >= Math.max(16, leagueOf(d).age) && isLocal(p, leagueOf(d)) && p.rating >= leagueOf(d).strength - 15 && p.rating <= leagueOf(d).strength + 15 && !x.recommendations.some(r => r.teamId === d.id && r.playerId === p.id) && !s.recruitment!.trials.some(t => t.teamId === d.id && t.playerId === p.id) && !x.invitations.some(i => i.teamId === d.id && i.playerId === p.id && live(i)) && !s.recruitment!.groups?.some(g => g.teamId === d.id && g.candidates.includes(p.id)));
            if (!pool.length) continue;
            const p = pool[Math.floor(rng() * pool.length)];
            const reason = sender.role === 'coach' ? 'Profil intéressant pour le niveau de notre ligue ; je recommande de le tester.' : 'Je pense que ce profil pourrait bien s’intégrer à notre projet ; organisons un essai.';
            x.recommendations.push({
                id: 'recommendation-' + (x.recommendations.length + 1),
                teamId: d.id,
                playerId: p.id,
                day: s.day,
                sender: sender.name,
                reason,
                status: 'new'
            });
            mail(s, d.id, sender.name, 'Recommandation de recrutement — ' + p.name, reason);
        }
    }
}
export function recruitmentCalendar(s: State, teamId: string) {
    const r = s.recruitment;
    if (!r) return [];
    const rows: {
        day: number;
        title: string;
        status: string
    }[] = [];
    const name = (id: string) => s.players.find(p => p.id === id)?.name ?? id;
    for (const i of r.planning?.invitations ?? []) if (i.teamId === teamId && live(i)) rows.push({ day: i.date, title: 'Invitation — ' + name(i.playerId), status: i.status });
    for (const t of r.trials) if (t.teamId === teamId && t.status === 'active') rows.push({ day: t.start + t.days, title: 'Fin du tryout — ' + name(t.playerId), status: t.status });
    for (const g of r.groups ?? []) if (g.teamId === teamId && g.status === 'active') rows.push({ day: g.start + g.days, title: 'Fin du collectif — ' + g.opponentName, status: g.status });
    for (const c of r.campaigns) if (c.teamId === teamId && !c.closed) rows.push({ day: c.end, title: 'Clôture de la détection', status: 'open' });
    for (const n of r.negotiations) if (n.teamId === teamId && n.status === 'pending') rows.push({ day: n.sent + 2, title: 'Réponse contractuelle — ' + name(n.playerId), status: n.status });
    return rows.sort((a, b) => a.day - b.day);
}
