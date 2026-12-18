import { developmentRound } from './advanced';
import { disciplines, type State, type Player, type Division } from './engine';
import { belongs } from './talent';
import { age, leagueOf, lineup } from './ecosystem';
import { agencyTalents, transferAction, pendingSale } from './transfer-market';
import { reservedPlayer } from './career-options';
import { isLoaned } from './loans';
import { visaEligible } from './world';
export type SquadLevel = 'first' | 'reserve' | 'academy';
export type ChatMessage = {
    day: number;
    sender: 'manager' | 'agency';
    text: string;
    playerIds?: string[]
};
export type AgencyThread = {
    club: string;
    mandate: number;
    teamId: string;
    agencyId: string;
    messages: ChatMessage[];
    role?: string;
    maxSalary?: number;
    maxAge?: number
};
export type YouthMatch = {
    day: number;
    teamId: string;
    club: string;
    mandate: number;
    level: 'reserve' | 'academy';
    opponent: string;
    score: [number, number];
    players: string[]
};
export type ClubLife = {
    threads: AgencyThread[];
    youthMatches: YouthMatch[]
};
export function clubLife(s: State) {
    return s.clubLife ??= { threads: [], youthMatches: [] };
}
export function squadLevel(p: Player): SquadLevel {
    return p.academySquad ? 'academy' : p.reserveSquad ? 'reserve' : 'first';
}
export function squadRows(s: State, d: Division, level: SquadLevel) {
    return s.players.filter(p => belongs(s, p, d) && p.until > s.day && squadLevel(p) === level);
}
export function agencyThread(s: State, teamId: string, agencyId: string) {
    return s.clubLife?.threads.find(t => t.club === s.name && t.mandate === (s.director?.started ?? 1) && t.teamId === teamId && t.agencyId === agencyId);
}
export function clubLifeAction(s: State, a: any) {
    if (!['squad-move', 'agency-chat-send'].includes(a.type)) return false;
    if (s.director?.status === 'unemployed') throw Error('Aucun mandat actif');
    const d = s.divisions.find(d => d.id === a.teamId);
    if (!d) throw Error('Équipe indisponible');
    if (a.type === 'squad-move') {
        const p = s.players.find(p => p.id === a.id && belongs(s, p, d) && p.until > s.day);
        if (!p || reservedPlayer(s, p.id) || pendingSale(s, p.id) || isLoaned(s, p.id)) throw Error('Joueur indisponible');
        if (!['first', 'reserve', 'academy'].includes(a.level)) throw Error('Effectif invalide');
        if (a.level === 'first' && (age(s, p) < leagueOf(d).age || !visaEligible(s, p, d))) throw Error('Joueur non éligible à l’équipe première');
        const old = squadLevel(p);
        if (old === a.level) return true;
        p.academySquad = a.level === 'academy';
        p.reserveSquad = a.level === 'reserve';
        const tactic = s.world?.tactics[d.id];
        if (tactic?.lineup.includes(p.id)) tactic.lineup = [];
        p.morale = Math.max(0, Math.min(100, p.morale + (a.level === 'first' ? 4 : a.level === 'academy' ? -3 : -1)));
        return true;
    }
    const agency = s.world?.agents.find(x => x.id === a.agencyId);
    if (!agency) throw Error('Agence inconnue');
    if (typeof a.text !== 'string' || !a.text.trim() || a.text.length > 1000) throw Error('Message invalide');
    const t = agencyThread(s, d.id, agency.id) ?? { club: s.name, mandate: s.director?.started ?? 1, teamId: d.id, agencyId: agency.id, messages: [] };
    if (!agencyThread(s, d.id, agency.id)) clubLife(s).threads.push(t);
    const text = a.text.trim(), low = text.toLocaleLowerCase('fr');
    t.messages.push({ day: s.day, sender: 'manager', text });
    const roles = [...new Set(s.players.filter(p => p.game === d.game).map(p => p.role).filter((x): x is string => !!x))];
    const role = roles.find(r => new RegExp('(^|[^a-z])' + r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)', 'i').test(text));
    if (role) t.role = role;
    if (/tous les rôles|tous les postes|sans poste/.test(low)) t.role = '';
    const salary = low.match(/(?:budget|salaire)\s*(?:de|:|=)?\s*(\d[\d ]*)\s*(k|€|euros?)?/);
    if (salary) t.maxSalary = Math.min(10000000, Number(salary[1].replace(/ /g, '')) * (salary[2] === 'k' ? 1000 : 1));
    const years = low.match(/(?:moins de|âge max(?:imum)?)\s*(\d{2})/);
    if (years) t.maxAge = Math.max(leagueOf(d).age, Math.min(100, Number(years[1]) - (low.includes('moins de') ? 1 : 0)));
    let reply: string, ids: string[] | undefined;
    if (/commission|honoraires/.test(low)) reply = `Notre commission indicative est de ${agency.commission} %. Vous pouvez négocier les conditions du joueur depuis sa fiche.`;
    else if (/merci|au revoir/.test(low) && !role && !salary) reply = 'Avec plaisir. Nous restons disponibles pour votre recrutement.';
    else if (role || salary || years || /libre|talent|profil|joueur|recherch|recrut/.test(low)) {
        const players = agencyTalents(s, agency.id, d, t.role ?? '', t.maxAge ?? 0, t.maxSalary ?? 0).slice(0, 12);
        ids = players.map(p => p.id);
        reply = players.length ? `Voici ${players.length} profil(s) actuellement libre(s)${t.role ? ' au poste ' + t.role : ''}. Ouvrez leur fiche pour discuter des conditions.` : 'Aucun joueur libre correspondant à ces critères dans notre portefeuille. Vous pouvez élargir votre recherche.';
    }
    else reply = 'Bonjour. Nous pouvons rechercher des joueurs libres selon le poste, l’âge et le budget mensuel, ou préciser notre commission. Quels sont vos critères ?';
    t.messages.push({ day: s.day, sender: 'agency', text: reply, playerIds: ids });
    t.messages = t.messages.slice(-100);
    return true;
}
// Separate, non-official development fixtures. No first-team table or cash impact.
export function tickClubLife(s: State) {
    if (s.day % 7 !== 0 || s.day < (s.careerOptions?.firstSplitDay ?? 1)) return;
    const life = clubLife(s);
    for (const d of s.divisions) {
        const size = disciplines.find(g => g.id === d.game)?.size ?? 5;
        for (const level of ['reserve', 'academy'] as const) {
            const players = squadRows(s, d, level).sort((a, b) => b.rating - a.rating).slice(0, size);
            if (life.youthMatches.some(m => m.day === s.day && m.teamId === d.id && m.club === s.name && m.mandate === (s.director?.started ?? 1) && m.level === level)) continue;
            const result = developmentRound(s, d, level, players, size);
            if (!result) continue;
            const seed = s.day + players.length, win = result.score[0] > result.score[1];
            life.youthMatches.push({
                day: s.day,
                teamId: d.id,
                club: s.name,
                mandate: s.director?.started ?? 1,
                level,
                opponent: result.opponent,
                score: result.score,
                players: players.map(p => p.id)
            });
            if (players.length < size) continue;
            for (const p of players) {
                p.morale = Math.min(100, Math.max(0, p.morale + (win ? 2 : -1)));
                if (p.rating < p.potential && age(s, p) < 25 && (seed + p.id.length) % 4 === 0) p.rating++;
            }
        }
    }
    life.youthMatches = life.youthMatches.slice(-300);
}
