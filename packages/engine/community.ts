import { trainingAvailability } from './club-experience';
import type { State, Player, Division } from './engine';
import { age } from './ecosystem';
import { gain } from './marketing';
import { teamFor } from './talent';
import { isLoaned } from './loans';
export const platforms = ['Twitch', 'YouTube', 'X', 'TikTok', 'Instagram', 'Bilibili', 'Douyu', 'Huya', 'CHZZK', 'SOOP'] as const;
export const streamingPlatforms = ['Twitch', 'YouTube', 'Bilibili', 'Douyu', 'Huya', 'CHZZK', 'SOOP'] as const;
export type StreamingPlatform = typeof streamingPlatforms[number];
export type MediaTerms = {
    playerShare: number;
    platform: StreamingPlatform;
    minHours: number;
    maxHours: number
};
export type StreamContract = MediaTerms & {
    playerId: string;
    club: string;
    mandate: number;
    until: number;
    hours: number;
    last: number;
    totalNet: number;
    totalPlayer: number;
    totalClub: number;
    followers: number;
    accrued?: number;
    actualHours?: number;
};
export type Channel = {
    followers: number;
    posts: number;
    last: number;
    views: number
};
export type PerformancePlan = {
    load: 'rest' | 'normal' | 'intense';
    focus: 'individual' | 'team' | 'review'
};
export type Community = {
    lastTick?: number;
    socialAutomation?: Record<string, {
        enabled: boolean;
        strategy: 'regular' | 'growth'
    }>;
    contracts: Record<string, StreamContract>;
    channels: Record<string, Channel>;
    fitness: Record<string, number>;
    plans: Record<string, PerformancePlan>;
    sessions: {
        day: number;
        playerId: string;
        platform: string;
        hours: number;
        net: number;
        player: number;
        club: number
    }[];
};
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
function int(v: unknown, lo: number, hi: number) {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < lo || v > hi) throw Error('Valeur médiatique invalide');
    return v;
}
export function setupCommunity(s: State) {
    return s.community ??= { contracts: {}, channels: {}, fitness: {}, plans: {}, sessions: [] };
}
const mandate = (s: State) => s.director?.started ?? 1;
const channelKey = (s: State, platform: string) => s.name + ':' + mandate(s) + ':' + platform;
/** The official accounts belong to the organisation, not to an individual division. */
export function dailySocialPlatforms(s: State) {
    return platforms.filter(platform => (s.community?.channels[channelKey(s, platform)]?.last ?? -1) < s.day);
}
const socialKey = (s: State) => s.name + ':' + mandate(s);
export function communityManager(s: State) {
    return s.staff.find(x => x.role === 'Community Manager' && !x.divisionId && (x.until === undefined || x.until > s.day));
}
export function socialSettings(s: State) {
    const config = s.community?.socialAutomation?.[socialKey(s)];
    return { enabled: config?.enabled ?? true, strategy: config?.strategy ?? 'regular' };
}
export function socialAutomationActive(s: State) {
    return s.director?.status !== 'unemployed' && !!communityManager(s) && socialSettings(s).enabled;
}
function publishSocial(s: State, d: Division, requested: readonly string[], automatic = false) {
    const available = dailySocialPlatforms(s), pending = requested.filter(platform => available.some(p => p === platform));
    if (!pending.length) throw Error('Toutes les plateformes demandées ont déjà publié aujourd’hui');
    const x = setupCommunity(s), initialFollowers = Math.round(s.fans / 10);
    const manager = automatic ? communityManager(s) : undefined, multiplier = manager ? 1 + (manager.skill ?? 60) / 200 + (socialSettings(s).strategy === 'growth' ? .15 : 0) : 1;
    for (const platform of pending) {
        const key = channelKey(s, platform), c = x.channels[key] ??= { followers: initialFollowers, posts: 0, last: -7, views: 0 };
        c.last = s.day;
        c.posts++;
        const views = Math.round((100 + c.followers * .18 + d.training * 2) * multiplier), fans = Math.max(1, Math.round(views * .03));
        c.views += views;
        c.followers += fans;
        if (s.treasury?.marketing) {
            s.treasury.marketing.posts++;
            s.treasury.marketing.totalMedia++;
        }
        gain(s, d.country, d.game, fans);
    }
    return true;
}
export function activeStream(s: State, p: Player) {
    const c = s.community?.contracts[p.id];
    return c && p.club === 'SELF' && p.until > s.day && c.club === s.name && c.mandate === mandate(s) && c.until > s.day && !isLoaned(s, p.id) ? c : undefined;
}
export function mediaMinimum(p: Player) {
    return p.rating >= 90 ? 85 : p.rating >= 80 ? 75 : p.rating >= 65 ? 70 : 60;
}
export function validateMedia(p: Player, a: any): MediaTerms {
    const playerShare = int(a.playerShare, 0, 100), minHours = int(a.minHours, 0, 80), maxHours = int(a.maxHours, 0, 80);
    if (!streamingPlatforms.includes(a.platform) || minHours > maxHours) throw Error('Clause de streaming invalide');
    if (playerShare < mediaMinimum(p) || minHours > (p.rating >= 85 ? 32 : 48)) throw Error('Le joueur refuse ces droits médiatiques');
    return { playerShare, platform: a.platform, minHours, maxHours };
}
export function attachMedia(s: State, p: Player, a: any) {
    if (!a) return;
    if (age(s, p) < 16) throw Error('Âge minimum média : 16 ans (simulation)');
    const terms = validateMedia(p, a);
    const x = setupCommunity(s), old = activeStream(s, p);
    if (old) settleStream(s, p);
    x.contracts[p.id] = {
        ...terms,
        playerId: p.id,
        club: s.name,
        mandate: mandate(s),
        until: p.until,
        hours: old ? clamp(old.hours, terms.minHours, terms.maxHours) : terms.minHours,
        last: old?.last ?? s.day,
        accrued: old?.accrued ?? 0,
        actualHours: old?.actualHours ?? 0,
        totalNet: old?.totalNet ?? 0,
        totalPlayer: old?.totalPlayer ?? 0,
        totalClub: old?.totalClub ?? 0,
        followers: old?.followers ?? Math.round(p.rating * p.rating / 4)
    };
}
export function fatigue(s: State, p: Player) {
    return s.community?.fitness[p.id] ?? 0;
}
export function streamSplit(net: number, playerShare: number) {
    const player = Math.round(net * playerShare / 100);
    return { player, club: net - player };
}
export function communityAction(s: State, a: any) {
    if (!['media-contract', 'media-hours', 'social-post', 'social-post-all', 'social-automation', 'performance-plan'].includes(a.type)) return false;
    if (s.director?.status === 'unemployed') throw Error('Vous ne dirigez aucune organisation');
    const x = setupCommunity(s);
    if (a.type === 'social-automation') {
        if (!communityManager(s)) throw Error('Recrutez un Community Manager au siège');
        if (typeof a.enabled !== 'boolean' || !['regular', 'growth'].includes(a.strategy)) throw Error('Stratégie de communication invalide');
        (x.socialAutomation ??= {})[socialKey(s)] = { enabled: a.enabled, strategy: a.strategy };
        return true;
    }
    if (a.type === 'performance-plan') {
        const d = s.divisions.find(d => d.id === a.teamId);
        if (!d || !['rest', 'normal', 'intense'].includes(a.load) || !['individual', 'team', 'review'].includes(a.focus)) throw Error('Programme invalide');
        x.plans[s.name + ':' + mandate(s) + ':' + d.id] = { load: a.load, focus: a.focus };
        return true;
    }
    if (a.type === 'social-post' || a.type === 'social-post-all') {
        if (a.type === 'social-post' && !platforms.includes(a.platform)) throw Error('Plateforme inconnue');
        const d = s.divisions.find(d => d.id === a.teamId);
        if (!d) throw Error('Division inconnue');
        return publishSocial(s, d, a.type === 'social-post-all' ? platforms : [a.platform]);
    }
    const p = s.players.find(p => p.id === a.id && p.club === 'SELF' && p.until > s.day);
    if (!p || isLoaned(s, p.id) || age(s, p) < 16) throw Error('Joueur indisponible pour un contrat média');
    if (a.type === 'media-contract') {
        if (activeStream(s, p)) throw Error('Clause déjà signée : renégociez lors du renouvellement du contrat joueur');
        attachMedia(s, p, a);
        s.news.unshift(p.name + ' accepte les droits médiatiques : ' + a.playerShare + ' % joueur / ' + (100 - a.playerShare) + ' % club.');
        return true;
    }
    const c = activeStream(s, p);
    if (!c) throw Error('Aucun accord de streaming actif');
    c.hours = int(a.hours, c.minHours, c.maxHours);
    return true;
}
export function performancePlan(s: State, d: Division) {
    return s.community?.plans[s.name + ':' + mandate(s) + ':' + d.id];
}
export function tickCommunity(s: State) {
    const x = setupCommunity(s);
    if (x.lastTick === s.day) return;
    x.lastTick = s.day;
    const mediaDivision = s.divisions[0];
    if (mediaDivision && socialAutomationActive(s) && dailySocialPlatforms(s).length) publishSocial(s, mediaDivision, platforms, true);
    for (const p of s.players.filter(p => p.club === 'SELF')) {
        const d = teamFor(s, p);
        if (!d) continue;
        const plan = performancePlan(s, d), c = activeStream(s, p);
        if (!plan && !c && x.fitness[p.id] === undefined) continue;
        const old = fatigue(s, p);
        x.fitness[p.id] = clamp(old + (plan?.load === 'intense' ? 2 : plan?.load === 'rest' ? -4 : -1) + (c && c.hours > 32 ? 2 : 0), 0, 100);
        if (plan && s.day % 7 === 0) {
            if (plan.load === 'rest') p.morale = clamp(p.morale + 2, 0, 100);
            if (plan.load === 'intense' && old < 65 && plan.focus === 'individual' && (trainingAvailability(p) === 1 || Math.floor(s.day / 7) % (p.schedule === 'study' ? 3 : 5) !== 0)) p.rating = Math.min(p.potential, p.rating + 1);
            if (old >= 75) p.morale = clamp(p.morale - 2, 0, 100);
        }
    }
    for (const c of Object.values(x.contracts)) {
        const p = s.players.find(p => p.id === c.playerId);
        if (!p || p.club !== 'SELF' || c.club !== s.name || c.mandate !== mandate(s) || isLoaned(s, p.id) || p.until < s.day || c.until < s.day) continue;
        const d = teamFor(s, p);
        if (!d) continue;
        const hours = c.hours / 30;
        c.actualHours = (c.actualHours ?? 0) + hours;
        c.accrued = (c.accrued ?? 0) + hours * (1 + p.rating / 30 + c.followers / 1000);
        if (s.day - c.last < 30 && s.day < Math.min(p.until, c.until)) continue;
        settleStream(s, p);
    }
    if (x.sessions.length > 1000) x.sessions = x.sessions.slice(-1000);
}

/** Close the current earning period before terms or employer change. No new earnings are generated here. */
export function settleStream(s: State, p: Player) {
    const x = s.community, c = x?.contracts[p.id], d = teamFor(s, p);
    if (!x || !c || !d || p.club !== 'SELF' || c.club !== s.name || c.mandate !== mandate(s)) return;
    const actual = Math.round((c.actualHours ?? 0) * 10) / 10, net = Math.round(c.accrued ?? 0);
    if (!(c.actualHours || c.accrued)) return;
    c.last = s.day;
    c.accrued = 0;
    c.actualHours = 0;
    const split = streamSplit(net, c.playerShare);
    c.totalNet += net;
    c.totalPlayer += split.player;
    c.totalClub += split.club;
    c.followers += Math.round(actual * p.rating / 100);
    x.sessions.push({ day: s.day, playerId: p.id, platform: c.platform, hours: actual, net, ...split });
    if (split.club) {
        s.cash += split.club;
        s.ledger.unshift({ day: s.day, label: 'Streaming ' + c.platform + ' · ' + p.name, amount: split.club });
    }
    gain(s, d.country, d.game, Math.round(actual / 2));
    s.news.unshift('Streaming ' + p.name + ' : ' + net + ' € nets · ' + c.playerShare + ' % joueur / ' + (100 - c.playerShare) + ' % club.');
    if (x.sessions.length > 1000) x.sessions = x.sessions.slice(-1000);
}
export function settleTeamStreams(s: State, teamId?: string) {
    for (const p of s.players.filter(p => p.club === 'SELF' && (!teamId || teamFor(s, p)?.id === teamId))) settleStream(s, p);
}
