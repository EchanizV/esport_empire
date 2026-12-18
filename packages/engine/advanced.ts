import { disciplines, type State, type Player, type Division } from './engine';
import { squadRows, type SquadLevel } from './club-life';
import { belongs } from './talent';
import { budgetCharge, salaryCheck } from './management';
import { reservedPlayer } from './career-options';
import { isLoaned } from './loans';
import { pendingSale } from './transfer-market';
import { roundPairs } from './season';
export type Scope = {
    club: string;
    mandate: number
};
export type Dialogue = Scope & {
    kind: 'player' | 'staff';
    id: string;
    messages: {
        day: number;
        sender: 'manager' | 'contact';
        text: string
    }[];
    lastEffect?: number
};
export type YouthLeague = Scope & {
    teamId: string;
    level: 'academy' | 'reserve';
    season: number;
    start: number;
    round: number;
    teams: {
        id: string;
        name: string;
        strength: number
    }[];
    games: {
        day: number;
        home: string;
        away: string;
        score: [number, number]
    }[]
};
export type Terms = {
    salary: number;
    months: number;
    buyout: number;
    signing: number;
    bonus: number;
    extension: number;
    appearances: number
};
export type ContractOffer = Scope & {
    id: string;
    playerId: string;
    teamId: string;
    day: number;
    expires: number;
    originalUntil: number;
    terms: Terms;
    status: 'counter' | 'accepted' | 'signed' | 'cancelled' | 'expired';
    reason: string
};
export type Clause = Scope & {
    playerId: string;
    teamId: string;
    start: number;
    until: number;
    extension: number;
    appearances: number
};
export type ClubRelation = Scope & {
    clubId: string;
    score: number;
    deals: number;
    failed: number;
    day: number
};
export type Advanced = {
    dialogues: Dialogue[];
    leagues: YouthLeague[];
    offers: ContractOffer[];
    clauses: Clause[];
    relations: ClubRelation[];
    settled: string[]
};
const scope = (s: State): Scope => ({ club: s.name, mandate: s.director?.started ?? 1 });
const scoped = (s: State, x: Scope) => x.club === s.name && x.mandate === (s.director?.started ?? 1);
const data = (s: State): Advanced => s.advanced ??= { dialogues: [], leagues: [], offers: [], clauses: [], relations: [], settled: [] };
const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));
function hash(v: string) {
    let n = 2166136261;
    for (const c of v) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
}
function num(v: unknown, min: number, max: number) {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur contractuelle invalide');
    return v;
}
function notice(s: State, text: string) {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
}
export function dialogue(s: State, kind: string, id: string) {
    return s.advanced?.dialogues.find(x => scoped(s, x) && x.kind === kind && x.id === id);
}
export function contractOffer(s: State, id: string) {
    return s.advanced?.offers.slice().reverse().find(x => scoped(s, x) && x.playerId === id && ['counter', 'accepted'].includes(x.status) && x.expires >= s.day);
}
export function clauseFor(s: State, id: string) {
    return s.advanced?.clauses.find(x => scoped(s, x) && x.playerId === id);
}
export function relationScore(s: State, id: string) {
    return s.advanced?.relations.find(x => scoped(s, x) && x.clubId === id)?.score ?? 50;
}
export function relationsView(s: State) {
    return (s.advanced?.relations ?? []).filter(x => scoped(s, x)).slice().sort((a, b) => b.score - a.score);
}
export function reputation(s: State) {
    const rows = relationsView(s);
    return rows.length ? Math.round(rows.reduce((n, x) => n + x.score, 0) / rows.length) : 50;
}
function owned(s: State, id: string) {
    const p = s.players.find(x => x.id === id && x.club === 'SELF' && x.until > s.day), d = s.divisions.find(x => x.id === p?.divisionId);
    if (!p || !d || reservedPlayer(s, id) || isLoaned(s, id) || pendingSale(s, id)) throw Error('Joueur indisponible');
    return { p, d };
}
export function advancedAction(s: State, a: any) {
    if (!['person-chat', 'contract-propose', 'contract-confirm', 'contract-cancel'].includes(a.type)) return false;
    if (s.director?.status === 'unemployed') throw Error('Aucun mandat actif');
    const x = data(s);
    if (a.type === 'person-chat') {
        if (!['player', 'staff'].includes(a.kind) || typeof a.text !== 'string' || !a.text.trim() || a.text.length > 1000) throw Error('Message invalide');
        const p = a.kind === 'player' ? s.players.find(p => p.id === a.id && p.club === 'SELF' && p.until > s.day) : undefined, staff = a.kind === 'staff' ? s.staff.find(p => p.id === a.id) : undefined;
        if (!p && !staff) throw Error('Interlocuteur indisponible');
        const t = dialogue(s, a.kind, a.id) ?? { ...scope(s), kind: a.kind, id: a.id, messages: [] } as Dialogue;
        if (!dialogue(s, a.kind, a.id)) x.dialogues.push(t);
        const text = a.text.trim(), low = text.toLowerCase();
        let reply = 'Je suis disponible pour discuter du projet, de la préparation ou de mon avenir.';
        if (p) {
            if (/contrat|salaire|prolong/.test(low)) reply = `Mon contrat se termine au jour ${p.until}. Je suis ouvert à une proposition concrète dans la fiche contrat.`;
            else if (/temps de jeu|titulaire|banc|réserve|académie/.test(low)) reply = p.academySquad || p.reserveSquad ? 'Je veux progresser et avoir une chance en équipe première.' : 'Je souhaite conserver ma place dans le groupe et jouer régulièrement.';
            else if (/moral|encourag|bravo|confiance|félicit/.test(low)) {
                reply = p.morale < 50 ? 'Merci. J’espère retrouver de bonnes sensations.' : 'Merci pour votre soutien, je vais continuer à travailler.';
                if (s.day - (t.lastEffect ?? -100) >= 7) {
                    p.morale = clamp(p.morale + 3);
                    t.lastEffect = s.day;
                }
            } else if (/transfert|départ|avenir/.test(low)) reply = p.transferListed ? 'Je suis au courant de ma mise sur la liste des transferts.' : 'Je suis sous contrat et je veux connaître votre projet pour moi.';
        }
        else {
            const d = s.divisions.find(d => d.id === staff?.divisionId);
            if (/contrat|salaire/.test(low)) reply = `Mon salaire est de ${staff!.salary} € mensuels. Toute modification doit passer par Personnel.`;
            else if (/entraîn|prépar|performance|rapport/.test(low)) reply = d ? `Préparation actuelle : ${d.training}/100. ${squadRows(s, d, 'first').length} joueurs dans le groupe principal. ${d.training < 60 ? 'Je recommande davantage de préparation.' : 'Continuons à travailler la régularité.'}` : 'Je recommande de vérifier les budgets et les besoins des divisions avant le prochain recrutement.';
            else if (/recrut|talent/.test(low)) reply = 'Je recommande de comparer les besoins de poste et les rapports de détection avant toute signature.';
        }
        t.messages.push({ day: s.day, sender: 'manager', text }, { day: s.day, sender: 'contact', text: reply });
        t.messages = t.messages.slice(-100);
        return true;
    }
    if (a.type === 'contract-propose') {
        const { p, d } = owned(s, a.id);
        if (contractOffer(s, p.id)) throw Error('Une proposition existe déjà');
        const terms: Terms = {
            salary: num(a.salary, 500, 100000),
            months: num(a.months, 1, 48),
            buyout: num(a.buyout, 0, 10000000),
            signing: num(a.signing, 0, 1000000),
            bonus: num(a.bonus, 0, 100000),
            extension: num(a.extension, 0, 12),
            appearances: num(a.appearances, 0, 60)
        };
        if (terms.extension && (!terms.appearances || terms.months + terms.extension > 48) || !terms.extension && terms.appearances) throw Error('Clause de prolongation invalide');
        if (s.day + terms.months * 30 <= p.until) throw Error('Le nouveau contrat doit prolonger le contrat actuel');
        const floor = Math.min(100000, Math.max(p.salary, Math.ceil(p.salary * (p.morale < 50 ? 1.12 : 1))));
        const counter = terms.salary < floor;
        if (counter) terms.salary = floor;
        x.offers.push({
            ...scope(s),
            id: `contract:${s.day}:${x.offers.length}:${p.id}`,
            playerId: p.id,
            teamId: d.id,
            day: s.day,
            expires: s.day + 7,
            originalUntil: p.until,
            terms,
            status: counter ? 'counter' : 'accepted',
            reason: counter ? 'Le joueur demande un salaire supérieur.' : 'Le joueur accepte ces conditions.'
        });
        return true;
    }
    const o = x.offers.find(x => scoped(s, x) && x.id === a.id && ['accepted', 'counter'].includes(x.status) && x.expires >= s.day);
    if (!o) throw Error('Proposition indisponible');
    if (a.type === 'contract-cancel') {
        o.status = 'cancelled';
        return true;
    }
    const { p, d } = owned(s, o.playerId), t = o.terms;
    if (p.until !== o.originalUntil || d.id !== o.teamId) throw Error('Contrat ou affectation modifié');
    if (s.cash < t.signing) throw Error('Trésorerie insuffisante');
    salaryCheck(s, d, t.salary - p.salary);
    budgetCharge(s, d.id, t.signing);
    s.cash -= t.signing;
    if (t.signing) s.ledger.unshift({ day: s.day, label: 'Prime de prolongation ' + p.name, amount: -t.signing });
    Object.assign(p, { salary: t.salary, until: s.day + t.months * 30, buyout: t.buyout, bonus: t.bonus, signing: t.signing });
    if (s.community?.contracts[p.id]) s.community.contracts[p.id].until = p.until;
    x.clauses = x.clauses.filter(c => !(scoped(s, c) && c.playerId === p.id));
    if (t.extension) x.clauses.push({
        ...scope(s),
        playerId: p.id,
        teamId: d.id,
        start: s.day,
        until: p.until,
        extension: t.extension,
        appearances: t.appearances
    });
    o.status = 'signed';
    notice(s, p.name + ' : prolongation négociée signée.');
    return true;
}
export function tickClauses(s: State) {
    if (!s.advanced) return;
    const x = s.advanced;
    for (const o of x.offers) if (scoped(s, o) && ['accepted', 'counter'].includes(o.status) && o.expires < s.day) o.status = 'expired';
    x.clauses = x.clauses.filter(c => {
        if (!scoped(s, c)) return false;
        const p = s.players.find(p => p.id === c.playerId && p.club === 'SELF' && p.divisionId === c.teamId && p.until === c.until);
        if (!p) return false;
        if (s.day < c.until) return true;
        const n = s.season?.matches.filter(m => m.day >= c.start && m.day < c.until && !m.league.startsWith('custom:') && m.status === 'played' && m.players.some(p => p.id === c.playerId && p.team === c.teamId)).length ?? 0;
        if (n >= c.appearances) {
            p.until += c.extension * 30;
            if (s.community?.contracts[p.id]) s.community.contracts[p.id].until = p.until;
            notice(s, p.name + ' : clause de prolongation automatique activée.');
        }
        return false;
    });
}
// Start separate six-team leagues when a full development squad exists. Five weekly rounds; no senior league or finance effects.
export function youthLeague(s: State, teamId: string, level: string) {
    return s.advanced?.leagues.filter(l => scoped(s, l) && l.teamId === teamId && l.level === level).at(-1);
}
export function youthTable(l: YouthLeague) {
    return l.teams.map(t => {
        let wins = 0, losses = 0, diff = 0;
        for (const m of l.games) {
            if (m.home !== t.id && m.away !== t.id) continue;
            const h = m.home === t.id, a = m.score[h ? 0 : 1], b = m.score[h ? 1 : 0];
            if (a > b) wins++;
            else losses++;
            diff += a - b;
        }
        return { ...t, wins, losses, played: wins + losses, points: wins * 3, diff };
    }).sort((a, b) => b.points - a.points || b.diff - a.diff || a.id.localeCompare(b.id));
}
export function developmentRound(s: State, d: Division, level: 'reserve' | 'academy', players: Player[], size: number): {
    opponent: string;
    score: [number, number]
} | undefined {
    let l = youthLeague(s, d.id, level);
    if (!l || l.round >= 5) {
        if (players.length < size) return;
        const base = players.reduce((n, p) => n + p.rating, 0) / size;
        const names = ['Horizon', 'Vertex', 'Atlas', 'Pulse', 'Phoenix'];
        l = {
            ...scope(s),
            teamId: d.id,
            level,
            season: (l?.season ?? 0) + 1,
            start: s.day,
            round: 0,
            teams: [
                { id: 'SELF', name: s.name, strength: base },
                ...names.map((name, i) => ({
                    id: 'dev-' + i,
                    name: name + ' ' + (level === 'reserve' ? 'Réserve' : 'Académie'),
                    strength: clamp(base + (hash(d.id + level + i) % 25) - 12, 20, 95)
                }))
            ],
            games: []
        };
        data(s).leagues.push(l);
    }
    if (l.games.some(m => m.day === s.day)) return;
    let result: {
        opponent: string;
        score: [number, number]
    } | undefined;
    for (const [a, b] of roundPairs(l.teams.map(t => t.id), l.round)) {
        const strength = (id: string) => id === 'SELF' ? players.reduce((n, p) => n + p.rating, 0) / size : l!.teams.find(t => t.id === id)!.strength;
        const seed = hash(`${s.seed}:${d.id}:${level}:${l.season}:${l.round}:${a}:${b}`);
        const win = a === 'SELF' && players.length < size ? false : b === 'SELF' && players.length < size ? true : seed % 100 < clamp(50 + (strength(a) - strength(b)) * 2, 10, 90);
        const short = (a === 'SELF' || b === 'SELF') && players.length < size;
        const score: [number, number] = win ? [2, short ? 0 : seed % 2] : [short ? 0 : seed % 2, 2];
        l.games.push({ day: s.day, home: a, away: b, score });
        if (a === 'SELF' || b === 'SELF') {
            const opp = l.teams.find(t => t.id === (a === 'SELF' ? b : a))!;
            result = { opponent: opp.name, score: a === 'SELF' ? score : [score[1], score[0]] };
        }
    }
    l.round++;
    if (l.round === 5) {
        const rank = youthTable(l).findIndex(t => t.id === 'SELF') + 1;
        notice(s, `${d.name} : fin de saison ${level === 'academy' ? 'académie' : 'réserve'}, classement ${rank}/6.`);
    }
    return result;
}
export function recordRelations(s: State) {
    const bids = s.world?.bids.filter(b => (b.clubId === 'SELF' || b.seller === 'SELF') && ['signed', 'refused'].includes(b.status)) ?? [];
    if (!bids.length) return;
    const x = data(s);
    for (const b of bids) {
        const id = b.clubId === 'SELF' ? b.seller : b.clubId, key = `${b.id}:${b.playerId}:${b.seller}:${b.clubId}`;
        if (x.settled.includes(key)) continue;
        x.settled.push(key);
        if (!s.world?.clubs.some(c => c.id === id)) continue;
        let r = x.relations.find(r => scoped(s, r) && r.clubId === id);
        if (!r) {
            r = { ...scope(s), clubId: id, score: 50, deals: 0, failed: 0, day: s.day };
            x.relations.push(r);
        }
        if (b.status === 'signed') {
            r.deals++;
            r.score = clamp(r.score + 6);
        } else {
            r.failed++;
            r.score = clamp(r.score - 2);
        }
        r.day = s.day;
    }
}
