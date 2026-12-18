import type { State } from './engine';
import { subregionFor, subregions } from './geography';
import { validMarket, marketName } from './commercial-data';
import { queueMessage } from './messages';
export const marketingPolicy = { campaignDays: 14, creatorMonths: 6, incidentChancePerMonth: 0.025 };
export type Campaign = {
    id: string;
    market: string;
    country: string;
    game: string;
    budget: number;
    end: number;
    gained: number;
    status: 'active' | 'completed'
};
export type Creator = {
    id: string;
    name: string;
    game: string;
    market: string;
    country: string;
    followers: number;
    salary: number;
    end: number;
    nextDue: number;
    paid: number;
    status: 'active' | 'expired'
};
export type Marketing = {
    audience: Record<string, number>;
    lastFans: number;
    campaigns: Campaign[];
    creators: Creator[];
    posts: number;
    streams: number;
    totalMedia: number;
    lastPost: number;
    lastStream: number;
    monthlyRevenue: number;
    incidents: {
        day: number;
        reason: string
    }[];
    lastIncident: number;
    logos: Record<string, string>
};
export function setupMarketing(s: State) {
    if (!s.treasury) return;
    const t = s.treasury;
    if (!t.marketing) {
        const d = s.divisions[0];
        t.marketing = {
            audience: { [`${d?.country ?? s.country}:${d?.game ?? 'all'}`]: s.fans },
            lastFans: s.fans,
            campaigns: [],
            creators: [],
            posts: 0,
            streams: 0,
            totalMedia: 0,
            lastPost: -100,
            lastStream: -100,
            monthlyRevenue: 0,
            incidents: [],
            lastIncident: -1000,
            logos: {}
        };
    }
    t.marketing.totalMedia ??= 0;
}
export function audienceFor(s: State, market = 'GLOBAL', game = 'all') {
    const m = s.treasury?.marketing;
    if (!m) return s.fans;
    let n = 0;
    for (const [k, v] of Object.entries(m.audience)) {
        const [r, g] = k.split(':');
        if ((market === 'GLOBAL' || r === market || subregionFor(r)?.id === market) && (game === 'all' || g === game)) n += v;
    }
    return n;
}
export function syncAudience(s: State) {
    setupMarketing(s);
    const m = s.treasury!.marketing!;
    const delta = s.fans - m.lastFans;
    if (delta > 0) {
        const d = s.divisions[(s.day) % Math.max(1, s.divisions.length)];
        const key = `${d?.country ?? s.country}:${d?.game ?? 'all'}`;
        m.audience[key] = (m.audience[key] ?? 0) + delta;
    } else if (delta < 0) {
        let remove = -delta;
        for (const key of Object.keys(m.audience).sort((a, b) => m.audience[b] - m.audience[a])) {
            const x = Math.min(remove, m.audience[key]);
            m.audience[key] -= x;
            remove -= x;
            if (!remove) break;
        }
    }
    m.lastFans = s.fans;
}
export function gain(s: State, cc: string, game: string, n: number) {
    syncAudience(s);
    const m = s.treasury!.marketing!, key = `${cc}:${game}`;
    m.audience[key] = (m.audience[key] ?? 0) + n;
    s.fans += n;
    m.lastFans = s.fans;
}
const entry = (s: State, label: string, amount: number) => {
    s.cash += amount;
    s.ledger.unshift({ day: s.day, label, amount });
};
const msg = (s: State, subject: string, reply: string) => queueMessage(s, subject, { kind: 'treasury', club: s.name, league: subject, reply });
const int = (v: any, min: number, max: number) => {
    if (!Number.isSafeInteger(v) || v < min || v > max) throw Error('Montant invalide');
    return v as number;
};
function target(s: State, a: any) {
    const market = a.market, game = a.game;
    if (!validMarket(market) || market === 'GLOBAL' || !s.divisions.some(d => d.game === game)) throw Error('Marché ou discipline invalide');
    const cc = a.country ?? subregions.find(r => r.id === market)?.countries[0];
    if (subregionFor(cc)?.id !== market) throw Error('Pays hors marché');
    return { market: market as string, country: cc as string, game: game as string };
}
export function creatorCosts(s: State) {
    return (s.treasury?.marketing?.creators ?? []).filter(c => c.status === 'active').reduce((n, c) => n + c.salary, 0);
}
export function marketingAction(s: State, a: any) {
    if (!String(a.type).startsWith('marketing-')) return false;
    syncAudience(s);
    const m = s.treasury!.marketing!;
    if (a.type === 'marketing-logo') {
        const id = a.brandId;
        if (!s.treasury!.sponsors.some(x => x.brandId === id && x.status === 'active')) throw Error('Partenaire actif requis');
        if (a.logo === '') {
            delete m.logos[id];
            return true;
        }
        if (typeof a.logo !== 'string' || a.logo.length > 180000 || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(a.logo)) throw Error('Logo PNG, JPEG ou WebP de 130 Ko maximum');
        m.logos[id] = a.logo;
        return true;
    }
    if (a.type === 'marketing-campaign') {
        const { market, country, game } = target(s, a), budget = int(a.budget, 100, 1000000);
        if (m.campaigns.filter(c => c.status === 'active').length >= 3) throw Error('Trois campagnes simultanées maximum');
        if (s.cash < budget) throw Error('Trésorerie insuffisante');
        entry(s, 'Campagne marketing — ' + marketName(market), -budget);
        m.campaigns.push({
            id: 'campaign-' + m.campaigns.length,
            market,
            country,
            game,
            budget,
            end: s.day + marketingPolicy.campaignDays,
            gained: 0,
            status: 'active'
        });
        return true;
    }
    if (a.type === 'marketing-post' || a.type === 'marketing-stream') {
        const { market, country, game } = target(s, a), stream = a.type === 'marketing-stream';
        if (s.day - (stream ? m.lastStream : m.lastPost) < (stream ? 3 : 1)) throw Error('Délai avant prochaine publication');
        if (stream) {
            m.streams++;
            m.lastStream = s.day;
        } else {
            m.posts++;
            m.lastPost = s.day;
        }
        m.totalMedia++;
        gain(s, country, game, Math.max(1, Math.floor(Math.sqrt(s.fans + 100) * (stream ? .7 : .25))));
        return true;
    }
    if (a.type === 'marketing-creator') {
        const { market, country, game } = target(s, a);
        const i = int(a.profile, 0, 2), followers = [500, 5000, 50000][i], salary = [150, 1200, 9000][i];
        if (m.creators.filter(c => c.status === 'active').length >= 5 || m.creators.some(c => c.status === 'active' && c.game === game && c.market === market && c.followers === followers)) throw Error('Profil déjà recruté ou limite atteinte');
        if (s.cash < salary) throw Error('Trésorerie insuffisante');
        m.creators.push({
            id: 'creator-' + m.creators.length,
            name: ['Pixel', 'Nexus', 'Orbit'][i] + ' ' + market,
            market,
            country,
            game,
            followers,
            salary,
            end: s.day + marketingPolicy.creatorMonths * 30,
            nextDue: s.day + 30,
            paid: 0,
            status: 'active'
        });
        return true;
    }
    if (a.type === 'marketing-crisis') {
        if (!m.incidents.length || s.day - m.lastIncident > 30) throw Error('Aucun incident récent');
        if (m.incidents.at(-1)!.reason.endsWith(' — réponse publiée')) throw Error('Réponse déjà publiée');
        m.incidents.at(-1)!.reason += ' — réponse publiée';
        return true;
    }
    throw Error('Action marketing inconnue');
}
export function tickMarketing(s: State) {
    syncAudience(s);
    const m = s.treasury!.marketing!;
    for (const c of m.campaigns) if (c.status === 'active' && s.day >= c.end) {
        c.gained = Math.max(1, Math.round(c.budget * .35 * (s.divisions.some(d => d.game === c.game && subregionFor(d.country)?.id === c.market) ? 1.5 : 1)));
        gain(s, c.country, c.game, c.gained);
        c.status = 'completed';
        msg(s, 'Bilan de campagne marketing', `${marketName(c.market)} : ${c.gained} nouveaux supporters.`);
    }
    for (const c of m.creators) if (c.status === 'active' && s.day >= c.nextDue) {
        entry(s, 'Créateur de contenu ' + c.name, -c.salary);
        c.paid += c.salary;
        c.nextDue += 30;
        gain(s, c.country, c.game, Math.round(c.followers * .025));
        if (s.day >= c.end) c.status = 'expired';
    }
    if (s.day % 30 === 0) {
        const views = Math.round(s.fans * (m.posts * 1.5 + m.streams * 4) + m.creators.filter(c => c.status === 'active').reduce((n, c) => n + c.followers * 4, 0));
        m.monthlyRevenue = Math.round(views * .003);
        if (m.monthlyRevenue) entry(s, 'Revenus médias et streaming', m.monthlyRevenue);
        m.posts = 0;
        m.streams = 0;
        const hash = (Math.imul(s.seed ^ s.day, 2654435761) >>> 0) / 4294967296;
        if (hash < marketingPolicy.incidentChancePerMonth && s.day - m.lastIncident > 90 && s.fans >= 1000) {
            m.lastIncident = s.day;
            s.fans = Math.max(0, s.fans - Math.ceil(s.fans * .03));
            syncAudience(s);
            m.incidents.push({ day: s.day, reason: 'Polémique publique concernant l’organisation (événement fictif)' });
            msg(s, 'Incident de réputation', 'Une polémique publique fragilise votre image. Publiez une réponse depuis le centre marketing.');
        }
    }
}
