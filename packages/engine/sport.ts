import type { PlayerLoan } from './loans';
import { gain as gainAudience } from './marketing';
import { belongs } from './talent';
import { disciplines, type State, type Division, type Player } from './engine';
import { age, leagueOf, region } from './ecosystem';
import { talentProfile, enrich } from './talent';
import { budgetCharge, salaryCheck } from './management';
import { staffSkill } from './staff';
import { pool, attributes } from './season';
export const sportStyles = ['équilibré', 'agressif', 'contrôle', 'adaptation'] as const;
export type SportStyle = typeof sportStyles[number];
export type SportPlan = {
    style: SportStyle;
    ban: string;
    prefer: string;
    automatic: boolean
};
export type Prospect = {
    id: string;
    teamId: string;
    club: string;
    mandate: number;
    player: Player;
    ready: number;
    last: number;
    status: 'training' | 'ready' | 'promoted' | 'released' | 'archived';
    cost: number
};
export type Press = {
    matchId: string;
    day: number;
    teamId: string;
    stance: string;
    quote: string;
    reaction: string;
    fans: number
};
export const pressChoices = [
    {
        id: 'protect',
        label: 'Protéger mes joueurs',
        quote: 'Nous assumons collectivement ce résultat. Je fais confiance à mes joueurs.'
    },
    {
        id: 'honest',
        label: 'Analyser avec lucidité',
        quote: 'Nous devons retenir les enseignements de cette rencontre et poursuivre le travail.'
    },
    {
        id: 'ambitious',
        label: 'Afficher notre ambition',
        quote: 'Notre objectif reste de viser les meilleurs résultats. Nous voulons aller plus haut.'
    }
] as const;
export type Sport = {
    loans?: PlayerLoan[];
    press?: Press[];
    plans: Record<string, SportPlan>;
    academy: Prospect[];
    serial: number
};
export type MatchEvent = {
    positions?: {
        id: string;
        x: number;
        y: number
    }[];
    phase?: string;
    kind?: string;
    economy?: [number, number];
    control?: number;
    at: string;
    team: string;
    text: string;
    actorId?: string;
    zone?: string;
    score?: [number, number];
    momentum?: number
};
export type Draft = {
    homeBan: string[];
    awayBan: string[];
    maps: string[];
    homeStyle: SportStyle;
    awayStyle: SportStyle
};
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
function hash(s: string) {
    let n = 2166136261;
    for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
}
export function setupSport(s: State) {
    s.season!.sport ??= { plans: {}, academy: [], serial: 0 };
    s.season!.sport.press ??= [];
    return s.season!.sport;
}
export const mapPools: Record<string, string[]> = {
    '6': ['Mirage', 'Inferno', 'Nuke', 'Ancient', 'Dust II', 'Anubis', 'Train'],
    '7': ['Ascent', 'Haven', 'Bind', 'Lotus', 'Sunset', 'Split', 'Icebox']
};
export function draftPool(game: string) {
    return mapPools[game] ?? (game === '0' || game === '51' ? pool(game) : []);
}
export function recommendation(s: State, d: Division): SportPlan {
    const c = s.world?.coaches.find(x => x.club === 'SELF' && x.teamId === d.id);
    const ps = s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id);
    const choices = draftPool(d.game);
    const score = (pick: string) => ps.length ? ps.reduce((n, p) => n + (attributes(s, p).specialties[pick] ?? p.rating), 0) / ps.length : 50;
    const ranked = [...choices].sort((a, b) => score(b) - score(a));
    return {
        style: c?.style === 'agressif' ? 'agressif' : c?.style === 'collectif' ? 'contrôle' : c?.style === 'contrôle' ? 'contrôle' : 'équilibré',
        ban: ranked.at(-1) ?? '',
        prefer: ranked[0] ?? '',
        automatic: true
    };
}
export function sportPlan(s: State, d: Division) {
    const p = s.season?.sport?.plans[d.id];
    return p && !p.automatic ? p : recommendation(s, d);
}
export function matchPlan(s: State, id: string, game: string): SportPlan {
    const d = s.divisions.find(d => d.id === id);
    if (d) return sportPlan(s, d);
    const c = s.world?.clubs.find(c => c.id === id);
    const style: SportStyle = c?.strategy === 'performance' ? 'agressif' : c?.strategy === 'formation' ? 'adaptation' : 'équilibré';
    const choices = draftPool(game);
    return {
        style,
        ban: choices[hash(id + ':ban') % choices.length] ?? '',
        prefer: choices[hash(id + ':pick') % choices.length] ?? '',
        automatic: true
    };
}
export function makeDraft(game: string, a: SportPlan, b: SportPlan): Draft {
    const available = [...draftPool(game)], homeBan: string[] = [], awayBan: string[] = [], maps: string[] = [];
    function take(preferred: string) {
        const i = available.indexOf(preferred);
        return available.splice(i < 0 ? 0 : i, 1)[0];
    }
    if (available.length) {
        homeBan.push(take(a.ban));
        awayBan.push(take(b.ban));
        if (mapPools[game]) {
            maps.push(take(a.prefer), take(b.prefer));
            homeBan.push(take(a.ban));
            awayBan.push(take(b.ban));
            maps.push(take(''));
        }
    }
    return { homeBan, awayBan, maps, homeStyle: a.style, awayStyle: b.style };
}
export function styleEdge(a: SportStyle, b: SportStyle) {
    const wins: Record<string, string> = { agressif: 'adaptation', adaptation: 'contrôle', contrôle: 'agressif' };
    return wins[a] === b ? 3 : wins[b] === a ? -3 : 0;
}
export function matchFormat(game: string, family: string, league: string) {
    if (game === '22' || game === '25') return 1;
    if (game === '21') return 5;
    if (family === 'FIGHT') return 5;
    if (game === '0' && league.startsWith('event:')) return 5;
    return 3;
}
export function academyRows(s: State, d: Division) {
    return (s.season?.sport?.academy ?? []).filter(p => p.teamId === d.id && p.club === s.name && p.mandate === (s.director?.started ?? 1));
}
export const academyPolicy = { cost: 2500, days: 28, limit: 5 };
export function pressMatches(s: State, d: Division) {
    return s.season!.matches.filter(m => (m.home === d.id || m.away === d.id) && m.status === 'played' && m.day <= s.day && m.day >= s.day - 7 && m.day >= (s.director?.started ?? 1) && !s.season!.sport?.press?.some(p => p.matchId === m.id && p.teamId === d.id)).slice().reverse();
}
export function sportAction(s: State, a: any) {
    if (!['press-conference', 'sport-plan', 'academy-intake', 'academy-promote', 'academy-release'].includes(a.type)) return false;
    const x = setupSport(s), d = s.divisions.find(d => d.id === a.teamId);
    if (!d) throw Error('Équipe inconnue');
    if (a.type === 'press-conference') {
        const m = pressMatches(s, d).find(m => m.id === a.matchId), choice = pressChoices.find(c => c.id === a.stance);
        if (!m || !choice) throw Error('Conférence indisponible');
        const won = (m.home === d.id) === (m.score[0] > m.score[1]), fans = choice.id === 'ambitious' ? (won ? 80 : -35) : choice.id === 'honest' ? 25 : won ? 30 : 10;
        const actual = Math.max(-Math.min(s.fans, s.treasury!.marketing!.audience[d.country + ':' + d.game] ?? 0), fans);
        gainAudience(s, d.country, d.game, actual);
        for (const p of s.players.filter(p => belongs(s, p, d))) p.morale = clamp(p.morale + (choice.id === 'protect' ? 2 : choice.id === 'ambitious' && !won ? -2 : 1), 0, 100);
        const reaction = actual < 0 ? 'Les supporters jugent la déclaration trop ambitieuse après cette défaite.' : choice.id === 'protect' ? 'Le vestiaire apprécie le soutien public de la direction.' : 'Les supporters saluent votre déclaration.';
        x.press!.push({ matchId: m.id, day: s.day, teamId: d.id, stance: choice.id, quote: choice.quote, reaction, fans: actual });
        s.news.unshift('Conférence d’après-match : ' + reaction);
        return true;
    }
    if (a.type === 'sport-plan') {
        const choices = draftPool(d.game);
        if (!sportStyles.includes(a.style) || typeof a.automatic !== 'boolean' || (a.ban !== '' && !choices.includes(a.ban)) || (a.prefer !== '' && !choices.includes(a.prefer)) || (!a.automatic && a.ban && a.ban === a.prefer)) throw Error('Plan de match invalide');
        x.plans[d.id] = { style: a.style, ban: a.ban, prefer: a.prefer, automatic: a.automatic };
        return true;
    }
    const rows = academyRows(s, d);
    if (a.type === 'academy-intake') {
        if (rows.filter(p => p.status === 'training' || p.status === 'ready').length >= academyPolicy.limit) throw Error('Académie complète');
        if (!talentProfile(d.game).roles.includes(a.role)) throw Error('Rôle invalide');
        const coach = s.world!.coaches.find(c => c.club === 'SELF' && c.teamId === d.id);
        if (!coach && !s.recruitment?.coaches[d.id]) throw Error('Un coach dédié est requis');
        if (s.cash < academyPolicy.cost) throw Error('Trésorerie insuffisante');
        budgetCharge(s, d.id, academyPolicy.cost);
        s.cash -= academyPolicy.cost;
        s.ledger.unshift({ day: s.day, label: 'Formation académie ' + d.name, amount: -academyPolicy.cost });
        const id = 'academy-' + (++x.serial) + '-' + s.day, h = hash(id + ':' + s.seed), rating = 35 + h % 22;
        const p: Player = {
            id,
            name: '',
            game: d.game,
            role: a.role,
            rating,
            potential: Math.min(95, rating + 12 + (h >>> 8) % 30),
            club: '',
            salary: 500,
            buyout: 0,
            until: 0,
            morale: 75,
            bonus: 0,
            signing: 0,
            nationality: d.country,
            residence: region(d.game, d.country),
            residenceSince: s.day,
            history: {},
            legalRegions: [region(d.game, d.country)],
            currentLeague: '',
            age: 16 + (h >>> 16) % 4 - Math.floor((s.day - 1) / 365),
            loyalty: 65,
            promise: 'none',
            promiseUntil: 0
        };
        enrich(p, new Set([...s.players, ...x.academy.map(q => q.player)].filter(q => q.game === d.game).map(q => q.name.toLowerCase())));
        x.academy.push({
            id,
            teamId: d.id,
            club: s.name,
            mandate: s.director?.started ?? 1,
            player: p,
            ready: s.day + academyPolicy.days,
            last: s.day,
            status: 'training',
            cost: academyPolicy.cost
        });
        s.news.unshift('Académie : ' + p.name + ' intègre le programme de formation.');
        return true;
    }
    const q = rows.find(p => p.id === a.id);
    if (!q || !['ready', 'training'].includes(q.status)) throw Error('Talent indisponible');
    if (a.type === 'academy-release') {
        q.status = 'released';
        return true;
    }
    if (q.status !== 'ready') throw Error('Formation non terminée');
    if (age(s, q.player) < leagueOf(d).age) throw Error('Âge minimum de la ligue non atteint');
    salaryCheck(s, d, q.player.salary);
    if (s.cash < 0) throw Error('Trésorerie insuffisante');
    s.players.push({
        ...structuredClone(q.player),
        club: 'SELF',
        divisionId: d.id,
        currentLeague: d.league,
        until: s.day + 360,
        buyout: q.player.rating * 500
    });
    q.status = 'promoted';
    s.news.unshift('Académie : ' + q.player.name + ' signe son premier contrat professionnel.');
    return true;
}
export function tickSport(s: State) {
    const x = setupSport(s);
    for (const q of x.academy) {
        if (!['training', 'ready'].includes(q.status)) continue;
        const d = s.divisions.find(d => d.id === q.teamId);
        if (!d || q.club !== s.name || q.mandate !== (s.director?.started ?? 1)) {
            q.status = 'archived';
            continue;
        }
        if (q.status !== 'training') continue;
        if (s.day - q.last >= 7) {
            const c = s.world!.coaches.find(c => c.club === 'SELF' && c.teamId === d.id), skill = c?.development ?? (s.recruitment?.coaches[d.id] ? 50 : 0);
            if (skill) {
                q.player.rating = clamp(q.player.rating + 1 + (skill >= 75 ? 1 : 0) + (staffSkill(s, 'Assistant coach', d.id) >= 70 ? 1 : 0), q.player.rating, q.player.potential);
            }
            q.last = s.day;
        }
        if (s.day >= q.ready) {
            q.status = 'ready';
            s.news.unshift('Académie : ' + q.player.name + ' a terminé son programme.');
        }
    }
}
