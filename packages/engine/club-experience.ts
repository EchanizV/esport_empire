import type { State, Division, Player } from './engine';
import { age, leagueOf } from './ecosystem';
import { belongs, talentProfile } from './talent';
import { coachFor } from './recruitment';
import { treasuryAction } from './treasury';
import { reservedPlayer } from './career-options';
import { relation } from './world';
import { gain } from './marketing';
export const widgets = ['metrics', 'matches', 'objectives', 'news', 'actions', 'media'] as const;
export type Widget = typeof widgets[number];
export const schedules = ['full', 'part', 'study'] as const;
export type Schedule = typeof schedules[number];
export type Story = {
    id: string;
    day: number;
    kind: 'news' | 'rumour' | 'interview';
    title: string;
    body: string;
    answered?: boolean;
    teamId?: string;
    club?: string;
    mandate?: number
};
export type Experience = {
    serial?: number;
    widgets?: Widget[];
    stories: Story[];
    lastWeekly?: number;
    lastInterview?: number;
    pairSessions: Record<string, {
        day: number;
        value: number
    }>;
};
export function experience(s: State) {
    return s.experience ??= { stories: [], pairSessions: {} };
}
export function visibleWidgets(s: State): readonly Widget[] {
    return s.experience?.widgets ?? widgets;
}
export function validateSchedule(v: unknown, d: Division): Schedule {
    if (v === undefined || v === 'full') return 'full';
    if (!schedules.includes(v as Schedule) || leagueOf(d).tier < 3) throw Error('Temps partiel réservé aux divisions amateurs et semi-professionnelles (tiers 3 et 4)');
    return v as Schedule;
}
export function scheduleInterest(p: Player, v?: Schedule) {
    return v === 'study' ? (p.age <= 23 ? 12 : 2) : v === 'part' ? (p.rookie ? 8 : 3) : 0;
}
export function trainingAvailability(p: Player) {
    return p.schedule === 'study' ? .65 : p.schedule === 'part' ? .8 : 1;
}
const pairKey = (a: string, b: string) => [a, b].sort().join('|');
export function synergyRows(s: State, d: Division) {
    const ps = s.players.filter(p => belongs(s, p, d) && p.until > s.day && !p.academySquad && !p.reserveSquad);
    return ps.flatMap((a, i) => ps.slice(i + 1).map(b => {
        const key = pairKey(a.id, b.id);
        const base = s.world?.relations[key]?.score ?? 50;
        const practice = s.experience?.pairSessions[key]?.value ?? 0;
        return { a, b, base, practice, score: Math.min(100, base + practice) };
    })).sort((a, b) => b.score - a.score);
}
export function synergyBonus(s: State, ps: Player[]) {
    let total = 0, n = 0;
    for (let i = 0; i < ps.length; i++)for (let j = i + 1; j < ps.length; j++) {
        total += s.experience?.pairSessions[pairKey(ps[i].id, ps[j].id)]?.value ?? 0;
        n++;
    }
    return n ? total / n * .15 : 0;
}
function notice(s: State, t: string) {
    s.news.unshift(t);
    s.news = s.news.slice(0, 100);
}
function story(s: State, item: Omit<Story, 'id' | 'day'>) {
    const x = experience(s);
    x.stories.unshift({
        ...item,
        club: s.name,
        mandate: s.director?.started ?? 1,
        day: s.day,
        id: `media-${s.day}-${x.serial = (x.serial ?? 0) + 1}-${item.kind}`
    });
    x.stories = x.stories.slice(0, 100);
}
function activeStaff(s: State, role: string, team?: string) {
    return s.staff.some(x => x.role === role && (!x.divisionId || x.divisionId === team) && (x.until === undefined || x.until > s.day));
}
export function tickExperience(s: State) {
    if (s.director?.status === 'unemployed' || !s.divisions.length || s.day % 7 !== 0) return;
    const x = experience(s);
    if (x.lastWeekly === s.day) return;
    x.lastWeekly = s.day;
    for (const d of s.divisions) {
        if (s.delegation.recruitment === 'auto' && activeStaff(s, 'Scout', d.id)) {
            const own = s.players.filter(p => belongs(s, p, d) && p.until > s.day);
            const missing = talentProfile(d.game).roles.filter(r => !own.some(p => p.role === r));
            const candidate = s.players.filter(p => !p.club && p.game === d.game && age(s, p) >= Math.max(16, leagueOf(d).age) && !reservedPlayer(s, p.id) && !s.shortlist.includes(p.id) && p.salary <= Math.max(500, s.cash / 12) && p.rating <= leagueOf(d).strength + 15).sort((a, b) => Number(missing.includes(b.role ?? '')) - Number(missing.includes(a.role ?? '')) || b.potential - a.potential || a.salary - b.salary)[0];
            if (candidate) {
                s.shortlist.push(candidate.id);
                notice(s, 'Délégation scouting : ' + candidate.name + ' retenu dans la shortlist de ' + d.name + ' (aucun engagement).');
            }
        }
    }
    if (s.delegation.commerce === 'auto' && activeStaff(s, 'Commercial') && s.day >= (s.treasury?.lastTender ?? -1000) + 30) {
        try {
            treasuryAction(s, { type: 'commercial-tender' });
        } catch (e) {
            if (!(e instanceof Error) || !e.message.includes('Aucune marque')) throw e;
        }
    }
    const d = s.divisions[0];
    story(s, {
        kind: 'news',
        title: `Le point sur ${s.name}`,
        body: `${d.name} : ${d.wins} victoire(s), ${d.losses} défaite(s). ${s.fans} supporters suivent le projet.`,
        teamId: d.id
    });
    const bid = s.world?.bids.find(b => b.seller === 'SELF' && b.status === 'pending' && b.expires >= s.day);
    const p = bid && s.players.find(p => p.id === bid.playerId && p.club === 'SELF');
    if (p) story(s, {
        kind: 'rumour',
        title: `Mercato : intérêt autour de ${p.name}`,
        body: 'Une approche est en cours dans la simulation. Aucun transfert n’est confirmé.',
        teamId: p.divisionId
    });
    if (!mediaStories(s).some(a => a.kind === 'interview' && !a.answered && a.day >= s.day - 7)) {
        story(s, {
            kind: 'interview',
            title: 'Entretien avec la presse esport',
            body: 'Quel message souhaitez-vous adresser aux supporters concernant votre projet sportif ?',
            teamId: d.id
        });
        notice(s, 'Presse : un journaliste attend votre réponse dans le centre médiatique.');
    }
}
export function experienceAction(s: State, a: any) {
    if (!['experience-widget', 'experience-interview', 'experience-pair', 'experience-mail'].includes(a.type)) return false;
    if (a.type === 'experience-mail') {
        const m = s.season?.inbox.find(m => m.id === a.id);
        if (!m || typeof a.archived !== 'boolean') throw Error('Message inconnu');
        m.archived = a.archived;
        if (a.archived) m.read = true;
        return true;
    }
    if (s.director?.status === 'unemployed') throw Error('Aucun club actif');
    const x = experience(s);
    if (a.type === 'experience-widget') {
        if (!widgets.includes(a.widget) || typeof a.visible !== 'boolean') throw Error('Widget invalide');
        const set = new Set(visibleWidgets(s));
        if (a.visible) set.add(a.widget);
        else set.delete(a.widget);
        x.widgets = widgets.filter(w => set.has(w));
        return true;
    }
    if (a.type === 'experience-interview') {
        const item = mediaStories(s).find(i => i.id === a.id && i.kind === 'interview' && !i.answered && i.day >= s.day - 7);
        if (!item || !['ambition', 'patience', 'collective'].includes(a.answer) || x.lastInterview === s.day) throw Error('Entretien indisponible');
        const d = s.divisions.find(d => d.id === item.teamId);
        if (!d) throw Error('Division inconnue');
        item.answered = true;
        x.lastInterview = s.day;
        const quote = a.answer === 'ambition' ? 'Nous visons la progression.' : a.answer === 'patience' ? 'Nous construisons sur le long terme.' : 'Nous faisons confiance au collectif.';
        gain(s, d.country, d.game, a.answer === 'ambition' ? 12 : 6);
        for (const p of s.players.filter(p => belongs(s, p, d))) if (a.answer === 'collective') p.morale = Math.min(100, p.morale + 1);
        story(s, { kind: 'news', title: 'La direction prend la parole', body: quote, teamId: d.id });
        return true;
    }
    const d = s.divisions.find(d => d.id === a.teamId);
    if (!d || !coachFor(s, d)) throw Error('Coach requis');
    const row = synergyRows(s, d).find(r => pairKey(r.a.id, r.b.id) === pairKey(String(a.id), String(a.otherId)));
    if (!row) throw Error('Duo indisponible');
    const key = pairKey(row.a.id, row.b.id), old = x.pairSessions[key];
    if (old && s.day - old.day < 7) throw Error('Un atelier par duo et par semaine');
    x.pairSessions[key] = { day: s.day, value: Math.min(20, (old?.value ?? 0) + 4) };
    const r = relation(s, d, row.a, row.b);
    r.score = Math.min(100, r.score + 2);
    notice(s, 'Atelier de cohésion : ' + row.a.name + ' et ' + row.b.name + ' ont travaillé ensemble.');
    return true;
}
export function mediaStories(s: State) {
    return (s.experience?.stories ?? []).filter(x => (x.club === undefined || x.club === s.name) && (x.mandate === undefined || x.mandate === (s.director?.started ?? 1)) && (!x.teamId || s.divisions.some(d => d.id === x.teamId)));
}
